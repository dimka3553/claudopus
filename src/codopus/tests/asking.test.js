// The asking card: an ask, its Copy, buttons and reply box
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
var __asyncValues = (this && this.__asyncValues) || function (o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i);
    function verb(n) { i[n] = o[n] && function (v) { return new Promise(function (resolve, reject) { v = o[n](v), settle(resolve, reject, v.done, v.value); }); }; }
    function settle(resolve, reject, d, v) { Promise.resolve(v).then(function(v) { resolve({ value: v, done: d }); }, reject); }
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
// What a key's block and a password's block ask, and where each says it goes
var GITHUB_ASKED = "GITHUB_TOKEN is needed to run this task's command.";
var KEY_GOES = "It goes only into this Mac's keychain.";
var ADMIN_ASKED = "This Mac's password is needed to run this as admin.";
var ADMIN_GOES = 'It goes only to this command and is never saved.';
var AMBER = '#E5A50A';
var PURPLE = '#8A63F0';
// The one box above the chat as the bar draws it: its heading line, its one field by what it asks for, what Enter does, and
// its buttons
var oneBox = function (bar) { return __awaiter(_this, void 0, void 0, function () {
    var texts;
    var _a;
    var _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0: return [4 /*yield*/, bar.findAll({ type: 'Text' })];
            case 1:
                texts = (_d.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); });
                _a = {
                    head: (_b = texts.find(function (text) { return text.startsWith('↳'); })) !== null && _b !== void 0 ? _b : ''
                };
                return [4 /*yield*/, bar.findAll({ type: 'Input' })];
            case 2:
                _a.fields = (_d.sent()).map(function (one) { return one.props.placeholder; }),
                    _a.enter = (_c = texts.find(function (text) { return /^Enter sends|carries the task on|Goes only to/.test(text); })) !== null && _c !== void 0 ? _c : '';
                return [4 /*yield*/, bar.findAll({ type: 'Button' })];
            case 3: return [2 /*return*/, (_a.buttons = (_d.sent()).map(function (one) { return String(one.props.label); }).filter(function (label) { return ['Send', 'Close', 'Cancel'].includes(label); }),
                    _a)];
        }
    });
}); };
// (no line under the box says what Enter does)
var SENDS = '';
var SENDS_KEY = '';
// The empty space a drawing of the list holds: any part held taller than the two rows of a card's line, and the list held taller
// than the view (`rows`). None, at any moment after an answer (19 Nov, Dima's screenshot: "There is still a gap")
var emptySpace = function (pane, rows) { return __awaiter(_this, void 0, void 0, function () {
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _a = [[]];
                return [4 /*yield*/, pane.findAll({ type: 'Box' })];
            case 1:
                _b = [__spreadArray.apply(void 0, _a.concat([(_c.sent()).filter(function (one) { var _a; return Number((_a = one.props.height) !== null && _a !== void 0 ? _a : 0) > 2; }).map(function (one) { var _a; return "".concat((_a = one.key) !== null && _a !== void 0 ? _a : 'a part', " held ").concat(String(one.props.height), " rows"); }), true]))];
                return [4 /*yield*/, pane.findAll({ type: 'Box' })];
            case 2: return [2 /*return*/, __spreadArray.apply(void 0, _b.concat([(_c.sent()).filter(function (one) { var _a; return Number((_a = one.props.minHeight) !== null && _a !== void 0 ? _a : 0) > rows; }).map(function (one) { return "the list held at ".concat(String(one.props.minHeight), " rows"); }), true]))];
        }
    });
}); };
// An answer in words on the desktop: Answer in words on the card's block opens the one box above the chat, and what is sent
// from it is the answer. Gives the box it was typed in
var inWords = function (pane, bar, card, text) { return __awaiter(_this, void 0, void 0, function () {
    var open, box;
    var _this = this;
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return new RegExp("^ask-".concat(card, "-inbar-\\d+$")).test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); })];
            case 1:
                open = _c.sent();
                return [4 /*yield*/, pane.press({ key: (_a = open === null || open === void 0 ? void 0 : open.key) !== null && _a !== void 0 ? _a : '' })];
            case 2:
                _c.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith("band-".concat(card, "-reply-answer-")); })];
                        }
                    }); }); })];
            case 3:
                box = _c.sent();
                return [4 /*yield*/, bar.input({ key: (_b = box === null || box === void 0 ? void 0 : box.key) !== null && _b !== void 0 ? _b : '', text: text })];
            case 4:
                _c.sent();
                return [2 /*return*/, box];
        }
    });
}); };
// The buttons of a card's question, in the order drawn
var askButtons = function (pane, card) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
    switch (_a.label) {
        case 0: return [4 /*yield*/, pane.findAll({ type: 'Button' })];
        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith("ask-".concat(card, "-")); }).map(function (one) { return String(one.props.label); })];
    }
}); }); };
test('work that needs the person\'s hands asks: its card stands out first with the question in its block, the text to paste with its Copy, and only the answers the task gave and Set aside, with Answer in words after them; what is typed goes in the one box above the chat, and each answer goes back to the work', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var ended, _a, played, notified, appended, terminals, submitted, resumed, shown, files, clip, filled, list, bar, asked, titles, _b, question, ASKED, _c, _d, _e, _f, _g, ears, _h, _j, _k, _l, _m, pastes, values, _o, _p, _q, _r, _s, goAhead, _t, CHAT, inChat, _u, _v, approve, _w, _x, _y, LONG, emails, _z, cutShort, onCard, _0, _1, _2, box, _3, askFields, _i, _4, pane, _5, toWork, waiting, _loop_1, _6, _7, pane, _8, _9, _10, _11, _, e_1_1, _12, _13, _14, _15, _16, again, done, _17, _18, _19, _20, _21, _22, box3, _23, _24, _25, _26, _27, picBox, barButtons, barLabels, _28, pressBar, nothing, _29, tiles, _30, _31, _32, names, _33, _34, _35, _36, withPictures, _37, _38, hrefs, _39, _40, _41, told, _42, openedBefore, openIn, opened, home, _43, before2, _44, _45, second, _46, _47, _48;
    var _49, _50, _51, _52, _53, _54;
    var _this = this;
    var _55, e_1, _56, _57;
    var _58, _59, _60, _61, _62, _63, _64, _65, _66, _67, _68, _69, _70, _71, _72, _73, _74, _75, _76, _77, _78, _79, _80, _81, _82, _83, _84, _85, _86, _87, _88, _89, _90, _91, _92;
    return __generator(this, function (_93) {
        switch (_93.label) {
            case 0:
                ended = new Set();
                _a = world(on, { ended: ended, sips: function (argv) { return (argv.includes('-g') ? 'pixelWidth: 160\npixelHeight: 120\n' : ''); }, bytes: function (path) { return (path.includes('/thumbs/tile-') && path.includes('pasted') ? 'AAAA' : undefined); } }), played = _a.played, notified = _a.notified, appended = _a.appended, terminals = _a.terminals, submitted = _a.submitted, resumed = _a.resumed, shown = _a.shown, files = _a.files;
                clip = [];
                on('ui.copy', function (_, e) { return (clip.push(e.text), { value: { isCopied: true } }); });
                filled = [];
                on('prompt.fill', function (_, e) { return (filled.push(e.text), { isFilled: true }); });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _93.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'make the repo private', wait: false, origin: composer })];
            case 2:
                _93.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Hide the repo', prompt: 'make the repo private' }))];
            case 3:
                _93.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _93.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 5:
                bar = _93.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'check the ears' }))];
            case 6:
                _93.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a2', text: 'Paste this code on the GitHub page that opened.', copy: 'ABCD-1234' })];
            case 7:
                asked = _93.sent();
                expect(asked.result).toContain('Shown on your card with a Copy button for the text and Answer in words');
                // No button is added to a question: the work is told it has none
                expect(asked.result).toContain('It has no buttons');
                expect(played.length).toBeGreaterThan(0);
                expect(notified).toContain('Check the ears has a question for you | Paste this code on the GitHub page that opened.');
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 8:
                titles = (_93.sent()).filter(function (one) { return one.props.bold; }).map(function (one) { return one.text; });
                expect(titles.indexOf('Check the ears')).toBeGreaterThan(-1);
                expect(titles.indexOf('Check the ears')).toBeLessThan(titles.indexOf('Hide the repo'));
                // Its block: a dim label of its kind, then the question in amber, bold
                _b = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Question' })];
            case 9:
                // Its block: a dim label of its kind, then the question in amber, bold
                _b.apply(void 0, [(_58 = (_93.sent())) === null || _58 === void 0 ? void 0 : _58.props.dimColor]).toBe(true);
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Paste this code on the GitHub page that opened.' })];
            case 10:
                question = _93.sent();
                expect([question === null || question === void 0 ? void 0 : question.props.color, question === null || question === void 0 ? void 0 : question.props.bold]).toEqual([AMBER, true]);
                ASKED = 'You asked: “make the repo private”';
                _c = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: ASKED })];
            case 11:
                _c.apply(void 0, [(_59 = (_93.sent())) === null || _59 === void 0 ? void 0 : _59.props.dimColor]).toBe(true);
                // Nothing to press but its Copy and Answer in words, and nothing is typed inside the panel
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, askButtons(list, 'a2')];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Answer in words') ? askButtons(list, 'a2') : undefined)];
                        }
                    }); }); })];
            case 12:
                // Nothing to press but its Copy and Answer in words, and nothing is typed inside the panel
                _d.apply(void 0, [_93.sent()]).toEqual(['Copy', 'Answer in words']);
                _e = expect;
                return [4 /*yield*/, list.findAll({ type: 'Input' })];
            case 13:
                _e.apply(void 0, [_93.sent()]).toEqual([]);
                // The code is shown with one Copy button, which puts it on the clipboard and says so
                _f = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'ABCD-1234' })];
            case 14:
                // The code is shown with one Copy button, which puts it on the clipboard and says so
                _f.apply(void 0, [(_60 = (_93.sent())) === null || _60 === void 0 ? void 0 : _60.props.mono]).toBe(true);
                return [4 /*yield*/, pressed(list, 'ask-a2-copy')];
            case 15:
                _93.sent();
                expect(clip).toEqual(['ABCD-1234']);
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (b) { return b.props.label === '✓ Copied'; })];
                        }
                    }); }); })];
            case 16:
                _g.apply(void 0, [(_93.sent())]).toBeDefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a2', surface: 'desktop' }))];
            case 17:
                ears = _93.sent();
                _h = expect;
                return [4 /*yield*/, ears.find({ type: 'Text', text: 'Paste this code on the GitHub page that opened.' })];
            case 18:
                _h.apply(void 0, [(_61 = (_93.sent())) === null || _61 === void 0 ? void 0 : _61.props.color]).toBe(AMBER);
                _j = expect;
                return [4 /*yield*/, ears.find({ type: 'Text', text: 'Question' })];
            case 19:
                _j.apply(void 0, [_93.sent()]).toBeDefined();
                _k = expect;
                return [4 /*yield*/, ears.find({ type: 'Text', text: ASKED })];
            case 20:
                _k.apply(void 0, [_93.sent()]).toBeDefined();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a2', text: '' })];
            case 21:
                _93.sent();
                _l = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'ABCD-1234' })];
            case 22:
                _l.apply(void 0, [_93.sent()]).toBeUndefined();
                _m = expect;
                return [4 /*yield*/, ears.find({ type: 'Text', text: 'Question' })];
            case 23:
                _m.apply(void 0, [_93.sent()]).toBeUndefined();
                // Each value in a question to paste elsewhere has a button of its own that copies it, on the card and in Details; a version,
                // a date or a word is none
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1b', agentId: 'a2', text: 'Is `ops-admin` the account for the console?', details: 'Reply on case 179575516500233 at https://console.aws.amazon.com, account 504727883079, as dima@faceiqlabs.com, with v0.2.307 of 2026-11-27.' })];
            case 24:
                // Each value in a question to paste elsewhere has a button of its own that copies it, on the card and in Details; a version,
                // a date or a word is none
                _93.sent();
                pastes = function (pane) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith('paste-ask-a2-'); })];
                    }
                }); }); };
                values = ['⧉ ops-admin', '⧉ 179575516500233', '⧉ https://console.aws.amazon.com', '⧉ 504727883079', '⧉ dima@faceiqlabs.com'];
                _o = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, pastes(list)];
                            case 1:
                                if (!(_b.sent()).length) return [3 /*break*/, 3];
                                return [4 /*yield*/, pastes(list)];
                            case 2:
                                _a = (_b.sent()).map(function (one) { return one.props.label; });
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 25:
                _o.apply(void 0, [_93.sent()]).toEqual(values);
                _p = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, pastes(ears)];
                            case 1:
                                if (!(_b.sent()).length) return [3 /*break*/, 3];
                                return [4 /*yield*/, pastes(ears)];
                            case 2:
                                _a = (_b.sent()).map(function (one) { return one.props.label; });
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 26:
                _p.apply(void 0, [_93.sent()]).toEqual(values);
                _r = (_q = ears).press;
                _49 = {};
                return [4 /*yield*/, pastes(ears)];
            case 27: return [4 /*yield*/, _r.apply(_q, [(_49.key = (_63 = (_62 = (_93.sent())[3]) === null || _62 === void 0 ? void 0 : _62.key) !== null && _63 !== void 0 ? _63 : '', _49)])];
            case 28:
                _93.sent();
                expect(clip.at(-1)).toBe('504727883079');
                _s = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, pastes(ears)];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())[3]) === null || _a === void 0 ? void 0 : _a.props.label) === '✓ Copied' ? true : undefined)];
                        }
                    }); }); })];
            case 29:
                _s.apply(void 0, [_93.sent()]).toBe(true);
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1c', agentId: 'a2', text: '' })
                    // An ask for a go-ahead carries the work's own buttons, each an answer. A choice that would only leave it open is left out,
                    // and the work is told so; the one pressed goes back to the work and the block goes, one grey line saying what was pressed
                ];
            case 30:
                _93.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k3', agentId: 'a2', text: 'May I delete the old repo?', choices: ['Approve', 'Not now', 'Keep it'] })];
            case 31:
                goAhead = _93.sent();
                expect(goAhead.result).toContain('the buttons Approve, Keep it and Answer in words');
                expect(goAhead.result).toContain('A choice that only leaves the question open (Not now, Later, Skip, Cancel) was left out');
                _t = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, askButtons(ears, 'a2')];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? askButtons(ears, 'a2') : undefined)];
                        }
                    }); }); })];
            case 32:
                _t.apply(void 0, [_93.sent()]).toEqual(['Approve', 'Keep it', 'Answer in words']);
                CHAT = { plugin: 'codopus', component: 'AssistantMessage', surface: 'desktop' };
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, CHAT), { requestId: 'asked-in-chat', props: { text: '“Check the ears” is waiting for you.', isFirstOfReply: true } }))];
            case 33:
                inChat = _93.sent();
                _u = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, inChat.find({ type: 'Text', text: 'May I delete the old repo?' })];
                    }); }); })];
            case 34:
                _u.apply(void 0, [_93.sent()]).toBeDefined();
                _v = expect;
                return [4 /*yield*/, inChat.find({ type: 'Text', text: ASKED })];
            case 35:
                _v.apply(void 0, [(_64 = (_93.sent())) === null || _64 === void 0 ? void 0 : _64.props.dimColor]).toBe(true);
                return [4 /*yield*/, inChat.unmount()];
            case 36:
                _93.sent();
                return [4 /*yield*/, ears.findAll({ type: 'Button' })];
            case 37:
                approve = (_93.sent()).find(function (b) { return b.props.label === 'Approve'; });
                return [4 /*yield*/, ears.press({ key: (_65 = approve === null || approve === void 0 ? void 0 : approve.key) !== null && _65 !== void 0 ? _65 : '' })];
            case 38:
                _93.sent();
                _w = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a2: ') && line.includes('"Approve"'); })];
                    }); }); })];
            case 39:
                _w.apply(void 0, [_93.sent()]).toContain('May I delete the old repo?');
                _x = expect;
                return [4 /*yield*/, askButtons(list, 'a2')];
            case 40:
                _x.apply(void 0, [_93.sent()]).toEqual([]);
                _y = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You answered “Approve”' })];
                    }); }); })];
            case 41:
                _y.apply(void 0, [(_66 = (_93.sent())) === null || _66 === void 0 ? void 0 : _66.props.dimColor]).toBe(true);
                LONG = 'The sign-up email still goes out with the old logo and a broken link to the help page. Fix both and push it once the preview looks right. Also check the welcome email while you are there, and the reset one.';
                return [4 /*yield*/, $.prompt.submit({ text: LONG, wait: false, origin: composer })];
            case 42:
                _93.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Fix the sign-up email', prompt: 'fix the email' }))];
            case 43:
                _93.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k4', agentId: 'a3', text: 'Push the email fix?', choices: ['Push it'] })];
            case 44:
                _93.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, CHAT), { requestId: 'asked-cut', props: { text: '“Fix the sign-up email” is waiting for you.', isFirstOfReply: true } }))];
            case 45:
                emails = _93.sent();
                _z = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, emails.find({ type: 'Text', text: 'Push the email fix?' })];
                    }); }); })];
            case 46:
                _z.apply(void 0, [_93.sent()]).toBeDefined();
                return [4 /*yield*/, emails.findAll({ type: 'Text' })];
            case 47:
                cutShort = (_93.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); }).filter(function (text) { return text.startsWith('You asked: '); });
                expect(cutShort).toEqual(['You asked: “The sign-up email still goes out with the old logo and a broken link to the help page. …”']);
                return [4 /*yield*/, emails.unmount()
                    // (on the card, to the two rows its room holds)
                ];
            case 48:
                _93.sent();
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 49:
                onCard = (_93.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); }).find(function (text) { return text.startsWith('You asked: “The sign-up'); });
                expect([onCard === null || onCard === void 0 ? void 0 : onCard.endsWith(' …”'), ((_67 = onCard === null || onCard === void 0 ? void 0 : onCard.length) !== null && _67 !== void 0 ? _67 : 0) < 120]).toEqual([true, true]);
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k4b', agentId: 'a3', text: '' })
                    // Or an answer in the person's own words: Answer in words opens the one box above the chat, never one in the panel or Details.
                    // One that is none of the ask's buttons, such as a question back, does not settle it: the ask stays with the reply under it
                ];
            case 50:
                _93.sent();
                // Or an answer in the person's own words: Answer in words opens the one box above the chat, never one in the panel or Details.
                // One that is none of the ask's buttons, such as a question back, does not settle it: the ask stays with the reply under it
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k5', agentId: 'a2', text: 'Submit it to the plugin directory.', choices: ['Submitted'] })];
            case 51:
                // Or an answer in the person's own words: Answer in words opens the one box above the chat, never one in the panel or Details.
                // One that is none of the ask's buttons, such as a question back, does not settle it: the ask stays with the reply under it
                _93.sent();
                _0 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, askButtons(list, 'a2')];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? askButtons(list, 'a2') : undefined)];
                        }
                    }); }); })];
            case 52:
                _0.apply(void 0, [_93.sent()]).toEqual(['Submitted', 'Answer in words']);
                _2 = (_1 = list).press;
                _50 = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 53: return [4 /*yield*/, _2.apply(_1, [(_50.key = (_69 = (_68 = (_93.sent()).find(function (b) { return b.props.label === 'Answer in words'; })) === null || _68 === void 0 ? void 0 : _68.key) !== null && _69 !== void 0 ? _69 : '', _50)])];
            case 54:
                _93.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith('band-a2-reply-answer-'); })];
                        }
                    }); }); })];
            case 55:
                box = _93.sent();
                _3 = expect;
                return [4 /*yield*/, oneBox(bar)];
            case 56:
                _3.apply(void 0, [_93.sent()]).toEqual({ head: '↳ Your answer to “Check the ears”', fields: ['Type your answer'], enter: SENDS, buttons: ['Send', 'Close'] });
                askFields = function (pane) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return !/^details-.*-reply-change-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                _i = 0, _4 = [list, ears];
                _93.label = 57;
            case 57:
                if (!(_i < _4.length)) return [3 /*break*/, 60];
                pane = _4[_i];
                _5 = expect;
                return [4 /*yield*/, askFields(pane)];
            case 58:
                _5.apply(void 0, [_93.sent()]).toEqual([]);
                _93.label = 59;
            case 59:
                _i++;
                return [3 /*break*/, 57];
            case 60: return [4 /*yield*/, bar.input({ key: (_70 = box === null || box === void 0 ? void 0 : box.key) !== null && _70 !== void 0 ? _70 : '', text: 'Where do I do that?' })];
            case 61:
                _93.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a2: ') && line.includes('Where do I do that?'); })];
                    }); }); })];
            case 62:
                toWork = (_71 = (_93.sent())) !== null && _71 !== void 0 ? _71 : '';
                expect(toWork).toContain('Submit it to the plugin directory.');
                expect(toWork).toContain('does not settle your question by itself');
                waiting = '✓ You answered “Where do I do that?”';
                _loop_1 = function (pane) {
                    var _94, _95, _96, _97;
                    return __generator(this, function (_98) {
                        switch (_98.label) {
                            case 0:
                                _94 = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, pane.find({ type: 'Text', text: waiting })];
                                    }); }); })];
                            case 1:
                                _94.apply(void 0, [(_72 = (_98.sent())) === null || _72 === void 0 ? void 0 : _72.props.dimColor]).toBe(true);
                                _95 = expect;
                                return [4 /*yield*/, pane.find({ type: 'Text', text: 'Submit it to the plugin directory.' })];
                            case 2:
                                _95.apply(void 0, [(_73 = (_98.sent())) === null || _73 === void 0 ? void 0 : _73.props.color]).toBe(pane === list ? undefined : PURPLE);
                                _96 = expect;
                                return [4 /*yield*/, askButtons(pane, 'a2')];
                            case 3:
                                _96.apply(void 0, [_98.sent()]).toEqual([]);
                                _97 = expect;
                                return [4 /*yield*/, askFields(pane)];
                            case 4:
                                _97.apply(void 0, [_98.sent()]).toEqual([]);
                                return [2 /*return*/];
                        }
                    });
                };
                _6 = 0, _7 = [list, ears];
                _93.label = 63;
            case 63:
                if (!(_6 < _7.length)) return [3 /*break*/, 66];
                pane = _7[_6];
                return [5 /*yield**/, _loop_1(pane)];
            case 64:
                _93.sent();
                _93.label = 65;
            case 65:
                _6++;
                return [3 /*break*/, 63];
            case 66:
                _8 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? undefined : true)];
                        }
                    }); }); })];
            case 67:
                _8.apply(void 0, [_93.sent()]).toBe(true);
                _93.label = 68;
            case 68:
                _93.trys.push([68, 73, 74, 79]);
                _9 = true, _10 = __asyncValues($.turn.step({ turnId: 'turn-9', index: 0, model: 'claude-opus-5-5', messageCount: 2, agentId: 'a2' }));
                _93.label = 69;
            case 69: return [4 /*yield*/, _10.next()];
            case 70:
                if (!(_11 = _93.sent(), _55 = _11.done, !_55)) return [3 /*break*/, 72];
                _57 = _11.value;
                _9 = false;
                _ = _57;
                void _;
                _93.label = 71;
            case 71:
                _9 = true;
                return [3 /*break*/, 69];
            case 72: return [3 /*break*/, 79];
            case 73:
                e_1_1 = _93.sent();
                e_1 = { error: e_1_1 };
                return [3 /*break*/, 79];
            case 74:
                _93.trys.push([74, , 77, 78]);
                if (!(!_9 && !_55 && (_56 = _10.return))) return [3 /*break*/, 76];
                return [4 /*yield*/, _56.call(_10)];
            case 75:
                _93.sent();
                _93.label = 76;
            case 76: return [3 /*break*/, 78];
            case 77:
                if (e_1) throw e_1.error;
                return [7 /*endfinally*/];
            case 78: return [7 /*endfinally*/];
            case 79:
                _12 = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: waiting })];
            case 80:
                _12.apply(void 0, [_93.sent()]).toBeDefined();
                // The work asks again: amber again, with its answers back and an empty box
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k5b', agentId: 'a2', text: 'It is under Manage, then Submit new. Done?', choices: ['Done'] })];
            case 81:
                // The work asks again: amber again, with its answers back and an empty box
                _93.sent();
                _13 = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'It is under Manage, then Submit new. Done?' })];
            case 82:
                _13.apply(void 0, [(_74 = (_93.sent())) === null || _74 === void 0 ? void 0 : _74.props.color]).toBe(AMBER);
                _14 = expect;
                return [4 /*yield*/, askButtons(list, 'a2')];
            case 83:
                _14.apply(void 0, [_93.sent()]).toEqual(['Done', 'Answer in words']);
                _16 = (_15 = list).press;
                _51 = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 84: return [4 /*yield*/, _16.apply(_15, [(_51.key = (_76 = (_75 = (_93.sent()).find(function (b) { return b.props.label === 'Answer in words'; })) === null || _75 === void 0 ? void 0 : _75.key) !== null && _76 !== void 0 ? _76 : '', _51)])];
            case 85:
                _93.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith('band-a2-reply-answer-'); })];
                        }
                    }); }); })];
            case 86:
                again = _93.sent();
                expect(again === null || again === void 0 ? void 0 : again.key).not.toBe(box === null || box === void 0 ? void 0 : box.key);
                expect((_77 = again === null || again === void 0 ? void 0 : again.props.value) !== null && _77 !== void 0 ? _77 : '').toBe('');
                // Half a reply typed, then Done pressed twice: the answer goes once, the box goes with it, and the half reply is not left for
                // the next ask
                return [4 /*yield*/, bar.input({ key: (_78 = again === null || again === void 0 ? void 0 : again.key) !== null && _78 !== void 0 ? _78 : '', text: 'Not y', kind: 'change' })];
            case 87:
                // Half a reply typed, then Done pressed twice: the answer goes once, the box goes with it, and the half reply is not left for
                // the next ask
                _93.sent();
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 88:
                done = (_80 = (_79 = (_93.sent()).find(function (b) { var _a; return b.props.label === 'Done' && /^ask-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); })) === null || _79 === void 0 ? void 0 : _79.key) !== null && _80 !== void 0 ? _80 : '';
                return [4 /*yield*/, Promise.all([list.press({ key: done }), list.press({ key: done }).catch(function () { return undefined; })])];
            case 89:
                _93.sent();
                _17 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a2: ') && line.includes('"Done"'); })];
                    }); }); })];
            case 90:
                _17.apply(void 0, [_93.sent()]).toContain('Submit new. Done?');
                expect(appended.filter(function (line) { return line.startsWith('a2: ') && line.includes('"Done"'); })).toHaveLength(1);
                _18 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: 'It is under Manage, then Submit new. Done?' })];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.dimColor) ? true : undefined)];
                        }
                    }); }); })];
            case 91:
                _18.apply(void 0, [_93.sent()]).toBe(true);
                _19 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You answered “Done”' })];
                    }); }); })];
            case 92:
                _19.apply(void 0, [_93.sent()]).toBeDefined();
                _20 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? undefined : true)];
                        }
                    }); }); })];
            case 93:
                _20.apply(void 0, [_93.sent()]).toBe(true);
                // The work writes a line: it is back under its title
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n1', agentId: 'a2', text: 'I submitted it.' })];
            case 94:
                // The work writes a line: it is back under its title
                _93.sent();
                _21 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'I submitted it.' })];
                    }); }); })];
            case 95:
                _21.apply(void 0, [_93.sent()]).toBeDefined();
                // A reply to work whose run has ended starts that work again with it, never as a message in the person's place, and clears the amber
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k8', agentId: 'a2', text: 'Tell me the repo name.' })];
            case 96:
                // A reply to work whose run has ended starts that work again with it, never as a message in the person's place, and clears the amber
                _93.sent();
                ended.add('a2');
                _22 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, askButtons(list, 'a2')];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? askButtons(list, 'a2') : undefined)];
                        }
                    }); }); })];
            case 97:
                _22.apply(void 0, [_93.sent()]).toEqual(['Answer in words']);
                return [4 /*yield*/, inWords(list, bar, 'a2', 'codopus')];
            case 98:
                box3 = _93.sent();
                expect((_81 = box3 === null || box3 === void 0 ? void 0 : box3.props.value) !== null && _81 !== void 0 ? _81 : '').toBe('');
                _23 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a2: ') && line.includes('in their own words: codopus'); })];
                    }); }); })];
            case 99:
                _23.apply(void 0, [_93.sent()]).toContain('Continue the task with this answer');
                expect(submitted.some(function (line) { return line.includes('codopus'); })).toBe(false);
                _24 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You answered “codopus”' })];
                    }); }); })];
            case 100:
                _24.apply(void 0, [_93.sent()]).toBeDefined();
                _25 = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Tell me the repo name.' })];
            case 101:
                _25.apply(void 0, [(_82 = (_93.sent())) === null || _82 === void 0 ? void 0 : _82.props.dimColor]).toBe(true);
                // Files of any kind go with an answer in words. The box takes only words (the app gives a mod's field no pasted picture), so under
                // it Paste takes what the clipboard holds and Attach picks files; each shows as a tile with its small copy or its kind's icon, its
                // name opens it and its ✕ takes it off, and the task gets each path with how to open it (19 Nov, the person: "answering in words
                // should give the ability to attach images", then "Attach any sort of file ... they should have proper icons")
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k8b', agentId: 'a2', text: 'Which skin looks wrong?' })];
            case 102:
                // Files of any kind go with an answer in words. The box takes only words (the app gives a mod's field no pasted picture), so under
                // it Paste takes what the clipboard holds and Attach picks files; each shows as a tile with its small copy or its kind's icon, its
                // name opens it and its ✕ takes it off, and the task gets each path with how to open it (19 Nov, the person: "answering in words
                // should give the ability to attach images", then "Attach any sort of file ... they should have proper icons")
                _93.sent();
                _27 = (_26 = list).press;
                _52 = {};
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return /^ask-a2-inbar-\d+$/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                        }
                    }); }); })];
            case 103: return [4 /*yield*/, _27.apply(_26, [(_52.key = (_84 = (_83 = (_93.sent())) === null || _83 === void 0 ? void 0 : _83.key) !== null && _84 !== void 0 ? _84 : '', _52)])];
            case 104:
                _93.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith('band-a2-reply-answer-'); })];
                        }
                    }); }); })];
            case 105:
                picBox = _93.sent();
                barButtons = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, bar.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { var _a; return String((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith('band-box-'); })];
                    }
                }); }); };
                barLabels = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, barButtons()];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { return !String(b.key).startsWith('band-box-file-'); }).map(function (b) { return String(b.props.label); })];
                    }
                }); }); };
                _28 = expect;
                return [4 /*yield*/, barLabels()];
            case 106:
                _28.apply(void 0, [_93.sent()]).toEqual(['Attach', 'Paste', 'Send', 'Close']);
                pressBar = function (label) { return __awaiter(_this, void 0, void 0, function () {
                    var _a, _b;
                    var _c;
                    var _d, _e;
                    return __generator(this, function (_f) {
                        switch (_f.label) {
                            case 0:
                                _b = (_a = bar).press;
                                _c = {};
                                return [4 /*yield*/, bar.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, _b.apply(_a, [(_c.key = (_e = (_d = (_f.sent()).find(function (b) { return b.props.label === label; })) === null || _d === void 0 ? void 0 : _d.key) !== null && _e !== void 0 ? _e : '', _c)])
                                // Nothing on the clipboard: it says so, and nothing is attached
                            ];
                        }
                    });
                }); };
                nothing = "There's nothing to paste. Copy a picture or a file first, then press Paste.";
                return [4 /*yield*/, pressBar('Paste')];
            case 107:
                _93.sent();
                _29 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, bar.find({ type: 'Text', text: nothing })];
                    }); }); })];
            case 108:
                _29.apply(void 0, [_93.sent()]).toBeDefined();
                tiles = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, bar.findAll({ type: 'Svg' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return String(one.props.alt); }).filter(function (alt) { return /^(Picture|Video|PDF|File): /.test(alt); })];
                    }
                }); }); };
                files.set('clipboard:picture', 'png');
                return [4 /*yield*/, pressBar('Paste')];
            case 109:
                _93.sent();
                _30 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, tiles()];
                            case 1:
                                if (!((_b.sent()).length === 1)) return [3 /*break*/, 3];
                                return [4 /*yield*/, tiles()];
                            case 2:
                                _a = _b.sent();
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 110:
                _30.apply(void 0, [_93.sent()]).toEqual([expect.stringMatching(/^Picture: pasted-\d{1,2}-[A-Z][a-z]{2}-\d{2}\.\d{2}\.\d{2}\.png$/)]);
                _31 = expect;
                return [4 /*yield*/, bar.find({ type: 'Text', text: nothing })];
            case 111:
                _31.apply(void 0, [_93.sent()]).toBeUndefined();
                files.delete('clipboard:picture');
                files.set('clipboard:files', '/Users/me/Desktop/skin-2.png\n');
                return [4 /*yield*/, pressBar('Paste')];
            case 112:
                _93.sent();
                files.set('picker:chosen', '/Users/me/Desktop/old.png\n/Users/me/Desktop/notes.zip\n/Users/me/Desktop/walk.mov\n');
                return [4 /*yield*/, pressBar('Attach')];
            case 113:
                _93.sent();
                _32 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, tiles()];
                            case 1:
                                if (!((_b.sent()).length === 5)) return [3 /*break*/, 3];
                                return [4 /*yield*/, tiles()];
                            case 2:
                                _a = (_b.sent()).slice(1);
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 114:
                _32.apply(void 0, [_93.sent()]).toEqual(['Picture: skin-2.png', 'Picture: old.png', 'File: notes.zip', 'Video: walk.mov']);
                names = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, barButtons()];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { return /^band-box-file-\d+-open-/.test(String(b.key)); }).map(function (b) { return String(b.props.label); })];
                    }
                }); }); };
                _33 = expect;
                return [4 /*yield*/, names()];
            case 115:
                _33.apply(void 0, [(_93.sent()).slice(1)]).toEqual(['skin-2.png', 'old.png', 'notes.zip', 'walk.mov']);
                _35 = (_34 = bar).press;
                _53 = {};
                return [4 /*yield*/, barButtons()];
            case 116: return [4 /*yield*/, _35.apply(_34, [(_53.key = (_86 = (_85 = (_93.sent()).find(function (b) { return /^band-box-file-2-remove-/.test(String(b.key)); })) === null || _85 === void 0 ? void 0 : _85.key) !== null && _86 !== void 0 ? _86 : '', _53)])];
            case 117:
                _93.sent();
                _36 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, tiles()];
                            case 1:
                                if (!((_b.sent()).length === 4)) return [3 /*break*/, 3];
                                return [4 /*yield*/, tiles()];
                            case 2:
                                _a = (_b.sent()).slice(1);
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 118:
                _36.apply(void 0, [_93.sent()]).toEqual(['Picture: skin-2.png', 'File: notes.zip', 'Video: walk.mov']);
                return [4 /*yield*/, bar.input({ key: (_87 = picBox === null || picBox === void 0 ? void 0 : picBox.key) !== null && _87 !== void 0 ? _87 : '', text: 'The second one' })];
            case 119:
                _93.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a2: ') && line.includes('in their own words: The second one'); })];
                    }); }); })];
            case 120:
                withPictures = (_88 = (_93.sent())) !== null && _88 !== void 0 ? _88 : '';
                expect(withPictures).toMatch(/\n- \/\S+\/attached\/pasted-\d{1,2}-[A-Z][a-z]{2}-\d{2}\.\d{2}\.\d{2}\.png \(open it with Read\)/);
                expect(withPictures).toContain('\n- /Users/me/Desktop/skin-2.png (open it with Read)');
                expect(withPictures).toContain('\n- /Users/me/Desktop/notes.zip (read it as its kind needs)');
                expect(withPictures).toContain('\n- /Users/me/Desktop/walk.mov (take stills from it');
                expect(withPictures).not.toContain('old.png');
                // The card says what was answered, the pictures by name
                _37 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Text' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : '').startsWith('✓ You answered “The second one 📎 pasted-'); })];
                        }
                    }); }); })];
            case 121:
                // The card says what was answered, the pictures by name
                _37.apply(void 0, [_93.sent()]).toBeDefined();
                // Instructions passed as text to copy get no Copy: only what is pasted elsewhere does
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k6', agentId: 'a2', text: 'Open the plugin directory and submit the form.', copy: 'Open the plugin directory page and fill in the form with the details' })];
            case 122:
                // Instructions passed as text to copy get no Copy: only what is pasted elsewhere does
                _93.sent();
                _38 = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 123:
                _38.apply(void 0, [(_93.sent()).some(function (b) { return b.props.label === 'Copy'; })]).toBe(false);
                // A web address in the ask is a link to press, on the card and in Details, and one to paste is a link beside its Copy
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k7', agentId: 'a2', text: 'Is https://claude.ai/directory/manage the page for the listing?', copy: 'https://github.com/dimka3553/codopus' })];
            case 124:
                // A web address in the ask is a link to press, on the card and in Details, and one to paste is a link beside its Copy
                _93.sent();
                hrefs = function (pane) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.findAll({ type: 'Link' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return one.props.href; })];
                    }
                }); }); };
                _39 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, hrefs(list)];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('https://claude.ai/directory/manage') ? true : undefined)];
                        }
                    }); }); })];
            case 125:
                _39.apply(void 0, [_93.sent()]).toBe(true);
                _40 = expect;
                return [4 /*yield*/, hrefs(list)];
            case 126:
                _40.apply(void 0, [_93.sent()]).toContain('https://github.com/dimka3553/codopus');
                _41 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, hrefs(ears)];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('https://claude.ai/directory/manage') ? true : undefined)];
                        }
                    }); }); })];
            case 127:
                _41.apply(void 0, [_93.sent()]).toBe(true);
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k4', agentId: 'a2', text: 'Sign in to GitHub.', command: "gh auth login --hostname 'github.com'", cwd: '/repo/site' })];
            case 128:
                told = _93.sent();
                expect(told.result).not.toContain('mcp__terminal__open_terminal_tab');
                expect(told.result).toContain('Do not open a terminal for it');
                _42 = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: "cd '/repo/site' && gh auth login --hostname 'github.com'" })];
            case 129:
                _42.apply(void 0, [(_89 = (_93.sent())) === null || _89 === void 0 ? void 0 : _89.props.mono]).toBe(true);
                expect(terminals).toEqual([]);
                openedBefore = shown.length;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 130:
                openIn = (_93.sent()).find(function (b) { return b.props.label === 'Open in Terminal'; });
                expect(openIn).toBeDefined();
                expect(shown.length).toBe(openedBefore);
                // Its press opens Terminal with the command typed at a prompt in its folder, not run, and the button says so
                return [4 /*yield*/, list.press({ key: (_90 = openIn === null || openIn === void 0 ? void 0 : openIn.key) !== null && _90 !== void 0 ? _90 : '' })];
            case 131:
                // Its press opens Terminal with the command typed at a prompt in its folder, not run, and the button says so
                _93.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, shown.slice(openedBefore).find(function (argv) { return String(argv[1]).endsWith('/open.command'); })];
                    }); }); })];
            case 132:
                opened = _93.sent();
                home = String(opened === null || opened === void 0 ? void 0 : opened[1]).replace(/\/open\.command$/, '');
                expect(files.get("".concat(home, "/command.txt"))).toBe("cd '/repo/site' && gh auth login --hostname 'github.com'");
                expect(files.get("".concat(home, "/.zshrc"))).toContain('print -rz -- "$(<"$_codopus_here/command.txt")"');
                expect(files.get("".concat(home, "/.zshrc"))).toContain("cd '/repo/site'");
                expect(files.get("".concat(home, "/open.command"))).toContain('exec /bin/zsh -i');
                // Their own history file, and their own start files where their .zshenv moves them
                expect(files.get("".concat(home, "/.zshrc"))).toContain('HISTFILE="${ZDOTDIR:-$HOME}/.zsh_history"');
                expect(files.get("".concat(home, "/.zshenv"))).toContain('_CODOPUS_DOT="$ZDOTDIR"');
                _43 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (b) { return b.props.label === '✓ Typed, not run yet'; })];
                        }
                    }); }); })];
            case 133:
                _43.apply(void 0, [_93.sent()]).toBeDefined();
                expect(terminals).toEqual([]);
                // A folder with a quote in its name is quoted whole
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k4b', agentId: 'a2', text: 'Run it here.', command: 'make', cwd: "/repo/it's here" })];
            case 134:
                // A folder with a quote in its name is quoted whole
                _93.sent();
                before2 = shown.length;
                _45 = (_44 = list).press;
                _54 = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 135: return [4 /*yield*/, _45.apply(_44, [(_54.key = (_92 = (_91 = (_93.sent()).find(function (b) { return b.props.label === 'Open in Terminal'; })) === null || _91 === void 0 ? void 0 : _91.key) !== null && _92 !== void 0 ? _92 : '', _54)])];
            case 136:
                _93.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, shown.slice(before2).find(function (argv) { return String(argv[1]).endsWith('/open.command'); })];
                    }); }); })];
            case 137:
                second = _93.sent();
                expect(files.get(String(second === null || second === void 0 ? void 0 : second[1]))).toContain("cd '/repo/it'\\''s here'");
                // A reply written into work that then ends without another step was never read: it starts the work again (its questions before
                // taken back first, as they stay on the card until answered)
                ended.delete('a2');
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k8c', agentId: 'a2', text: '' })];
            case 138:
                _93.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k9', agentId: 'a2', text: 'Which branch?', choices: ['main'] })];
            case 139:
                _93.sent();
                return [4 /*yield*/, inWords(ears, bar, 'a2', 'main')];
            case 140:
                _93.sent();
                _46 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, ears.find({ type: 'Text', text: '✓ You answered “main”' })];
                    }); }); })];
            case 141:
                _46.apply(void 0, [_93.sent()]).toBeDefined();
                return [4 /*yield*/, $.turn.complete({ answer: 'Stopping here.', durationMs: 1, isAborted: false, turnId: 'turn-10', reason: 'answer', agentId: 'a2' })];
            case 142:
                _93.sent();
                _47 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a2: ') && line.includes('you ended before reading it: main'); })];
                    }); }); })];
            case 143:
                _47.apply(void 0, [_93.sent()]).toContain('Which branch?');
                expect(submitted.some(function (line) { return line.includes('Which branch?'); })).toBe(false);
                _48 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, ears.find({ type: 'Text', text: '✓ You answered “main”' })];
                    }); }); })];
            case 144:
                _48.apply(void 0, [_93.sent()]).toBeDefined();
                // Nothing was ever put into the chat's own box
                expect(filled).toEqual([]);
                return [4 /*yield*/, Promise.all([list.unmount(), ears.unmount(), bar.unmount()])];
            case 145:
                _93.sent();
                return [2 /*return*/];
        }
    });
}); });
test('while the person types into an ask the panel holds its drawing whole, as other cards move, start and finish around it: the 15 Nov panel that jumped to its bottom and flickered with every letter typed', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var clock, _loop_2, _i, _a, surface;
    var _this = this;
    var _b, _c, _d, _e, _f, _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                clock = world(on).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _j.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'two pieces of work', wait: false, origin: composer })];
            case 2:
                _j.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Keep digging for head CTs', prompt: 'dig' }))];
            case 3:
                _j.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'check the ears' }))];
            case 4:
                _j.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Which source next?', details: 'A long explanation.\n\n- one\n- two\n- three', choices: ['Kaggle', 'TCIA'] })];
            case 5:
                _j.sent();
                _loop_2 = function (surface) {
                    var list, ears, drawing, box, _k, before, beforeDetails, _l, _m, _o, text, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y;
                    var _z;
                    return __generator(this, function (_0) {
                        switch (_0.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: surface }))];
                            case 1:
                                list = _0.sent();
                                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: surface }))];
                            case 2:
                                ears = _0.sent();
                                return [4 /*yield*/, clock.advance(2000)];
                            case 3:
                                _0.sent();
                                drawing = function (pane) { return __awaiter(_this, void 0, void 0, function () { var _a, _b, _c, _d; return __generator(this, function (_e) {
                                    switch (_e.label) {
                                        case 0:
                                            _b = (_a = JSON).stringify;
                                            _c = [[]];
                                            return [4 /*yield*/, pane.findAll({ type: 'Text' })];
                                        case 1:
                                            _d = [__spreadArray.apply(void 0, _c.concat([(_e.sent()).map(function (one) { return one.text; }), true]))];
                                            return [4 /*yield*/, pane.findAll({ type: 'Input' })];
                                        case 2: return [2 /*return*/, _b.apply(_a, [__spreadArray.apply(void 0, _d.concat([(_e.sent()).map(function (one) { return [one.key, one.props.value]; }), true]))])];
                                    }
                                }); }); };
                                return [4 /*yield*/, list.findAll({ type: 'Input' })];
                            case 4:
                                box = (_0.sent()).find(function (one) { var _a; return /^ask-a1-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); });
                                expect(box).toBeDefined();
                                return [4 /*yield*/, drawing(list)];
                            case 5:
                                _l = [_0.sent()];
                                return [4 /*yield*/, drawing(ears)];
                            case 6:
                                _k = _l.concat([_0.sent()]), before = _k[0], beforeDetails = _k[1];
                                _m = 0, _o = ['N', 'No', 'Non', 'Non-A'];
                                _0.label = 7;
                            case 7:
                                if (!(_m < _o.length)) return [3 /*break*/, 10];
                                text = _o[_m];
                                return [4 /*yield*/, list.input({ key: (_b = box === null || box === void 0 ? void 0 : box.key) !== null && _b !== void 0 ? _b : '', text: text, kind: 'change' })];
                            case 8:
                                _0.sent();
                                _0.label = 9;
                            case 9:
                                _m++;
                                return [3 /*break*/, 7];
                            case 10:
                                _p = expect;
                                return [4 /*yield*/, drawing(list)];
                            case 11:
                                _p.apply(void 0, [_0.sent()]).toBe(before);
                                // The other card writes a new line and its time moves: the panel still holds its drawing, and so does Details
                                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: "n-".concat(surface), agentId: 'a2', text: "I am measuring the left ear on the ".concat(surface, ".") })];
                            case 12:
                                // The other card writes a new line and its time moves: the panel still holds its drawing, and so does Details
                                _0.sent();
                                return [4 /*yield*/, clock.advance(3000)];
                            case 13:
                                _0.sent();
                                return [4 /*yield*/, list.input({ key: (_c = box === null || box === void 0 ? void 0 : box.key) !== null && _c !== void 0 ? _c : '', text: 'Non-Asian', kind: 'change' })];
                            case 14:
                                _0.sent();
                                _q = expect;
                                return [4 /*yield*/, drawing(list)];
                            case 15:
                                _q.apply(void 0, [_0.sent()]).toBe(before);
                                _r = expect;
                                return [4 /*yield*/, drawing(ears)];
                            case 16:
                                _r.apply(void 0, [_0.sent()]).toBe(beforeDetails);
                                // A third piece of work starts: it is drawn, and the box is drawn with the text it had, never the letters as they come
                                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: "Find more scans ".concat(surface), prompt: 'more' }))];
                            case 17:
                                // A third piece of work starts: it is drawn, and the box is drawn with the text it had, never the letters as they come
                                _0.sent();
                                _s = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, list.find({ type: 'Text', text: "Find more scans ".concat(surface) })];
                                    }); }); })];
                            case 18:
                                _s.apply(void 0, [_0.sent()]).toBeDefined();
                                _t = expect;
                                return [4 /*yield*/, list.findAll({ type: 'Input' })];
                            case 19:
                                _t.apply(void 0, [(_d = (_0.sent()).find(function (one) { var _a; return /^ask-a1-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })) === null || _d === void 0 ? void 0 : _d.props.value]).toBe('');
                                // Typing stopped: the panel moves on, with the other card's new line, and the box holds what was typed
                                return [4 /*yield*/, clock.advance(31000)];
                            case 20:
                                // Typing stopped: the panel moves on, with the other card's new line, and the box holds what was typed
                                _0.sent();
                                _u = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, list.find({ type: 'Text', text: "I am measuring the left ear on the ".concat(surface, ".") })];
                                    }); }); })];
                            case 21:
                                _u.apply(void 0, [_0.sent()]).toBeDefined();
                                _v = expect;
                                return [4 /*yield*/, list.findAll({ type: 'Input' })];
                            case 22:
                                _v.apply(void 0, [(_e = (_0.sent()).find(function (one) { var _a; return /^ask-a1-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })) === null || _e === void 0 ? void 0 : _e.props.value]).toBe('Non-Asian');
                                // A press is the person's own move: it lets the panel go at once
                                return [4 /*yield*/, list.input({ key: (_f = box === null || box === void 0 ? void 0 : box.key) !== null && _f !== void 0 ? _f : '', text: 'Non-Asian heads', kind: 'change' })];
                            case 23:
                                // A press is the person's own move: it lets the panel go at once
                                _0.sent();
                                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: "m-".concat(surface), agentId: 'a2', text: "Both ears done on the ".concat(surface, ".") })];
                            case 24:
                                _0.sent();
                                _x = (_w = list).press;
                                _z = {};
                                return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 25: return [4 /*yield*/, _x.apply(_w, [(_z.key = (_h = (_g = (_0.sent()).find(function (b) { return b.props.label === 'TCIA'; })) === null || _g === void 0 ? void 0 : _g.key) !== null && _h !== void 0 ? _h : '', _z)])];
                            case 26:
                                _0.sent();
                                _y = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, list.find({ type: 'Text', text: "Both ears done on the ".concat(surface, ".") })];
                                    }); }); })];
                            case 27:
                                _y.apply(void 0, [_0.sent()]).toBeDefined();
                                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: "k-".concat(surface), agentId: 'a1', text: 'Which source next?', choices: ['Kaggle', 'TCIA'] })];
                            case 28:
                                _0.sent();
                                return [4 /*yield*/, Promise.all([list.unmount(), ears.unmount()])];
                            case 29:
                                _0.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, _a = ['desktop', 'terminal'];
                _j.label = 6;
            case 6:
                if (!(_i < _a.length)) return [3 /*break*/, 9];
                surface = _a[_i];
                return [5 /*yield**/, _loop_2(surface)];
            case 7:
                _j.sent();
                _j.label = 8;
            case 8:
                _i++;
                return [3 /*break*/, 6];
            case 9: return [2 /*return*/];
        }
    });
}); });
test('while drawings of the panel are slow, as under seven tasks and their commands, one drawn afresh moments ago is given again as it was, buttons and all, until the gap is over, so a click amid a stream of changes names a button still there; a quick drawing and a press are drawn at once; a drawing under way as the person begins a click is not waited for', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var reads, clock, slow, list, _a, stepsRead, readBefore, _b, _c, keys, before, _i, _d, n, _e, _f, _g, _h, _j, DOWN, TOP, pane, viewAt, shown, made, _k, _l, where, _m, _o, button, began, wider, other, _p;
    var _this = this;
    return __generator(this, function (_q) {
        switch (_q.label) {
            case 0:
                reads = [];
                clock = world(on, { env: { CODOPUS_TIMING: 'test draws' }, bytes: function (path) { return void reads.push(path); } }).clock;
                slow = { isOn: false, n: 0, lag: 0 };
                on('session.model', function () { return __awaiter(_this, void 0, void 0, function () {
                    var until;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                slow.n += 1;
                                until = Date.now() + (slow.isOn ? 300 : 0);
                                while (Date.now() < until)
                                    ;
                                if (!slow.lag) return [3 /*break*/, 2];
                                return [4 /*yield*/, new Promise(function (done) { return setTimeout(function () { return done(); }, slow.lag); })];
                            case 1:
                                _a.sent();
                                _a.label = 2;
                            case 2: return [2 /*return*/, { value: 'claude-opus-5-5' }];
                        }
                    });
                }); });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _q.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Fix the nose', prompt: 'fix' }))];
            case 2:
                _q.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'ears' }))];
            case 3:
                _q.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _q.sent();
                return [4 /*yield*/, clock.advance(2000)
                    // Quick drawings: every change is drawn at once
                ];
            case 5:
                _q.sent();
                // Quick drawings: every change is drawn at once
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'q0', agentId: 'a2', text: 'Quick step of the ears.' })];
            case 6:
                // Quick drawings: every change is drawn at once
                _q.sent();
                _a = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Quick step of the ears.' })];
                    }); }); })];
            case 7:
                _a.apply(void 0, [_q.sent()]).toBeDefined();
                stepsRead = function () { return reads.filter(function (path) { return path.endsWith('/update-steps.json'); }).length; };
                readBefore = stepsRead();
                expect(readBefore).toBeGreaterThan(0);
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'q1', agentId: 'a2', text: 'Second quick step.' })];
            case 8:
                _q.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Second quick step.' })];
                    }); }); })];
            case 9:
                _b.apply(void 0, [_q.sent()]).toBeDefined();
                expect(stepsRead()).toBe(readBefore);
                slow.isOn = true;
                return [4 /*yield*/, clock.advance(2000)];
            case 10:
                _q.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'f0', agentId: 'a2', text: 'Step 0 of the ears.' })];
            case 11:
                _q.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Step 0 of the ears.' })];
                    }); }); })];
            case 12:
                _c.apply(void 0, [_q.sent()]).toBeDefined();
                keys = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (b) { return b.key; }).join(' ')];
                    }
                }); }); };
                return [4 /*yield*/, keys()
                    // Work writing faster than a drawing reaches the app: each ask for the panel within the gap gets the drawing on screen
                ];
            case 13:
                before = _q.sent();
                _i = 0, _d = [1, 2];
                _q.label = 14;
            case 14:
                if (!(_i < _d.length)) return [3 /*break*/, 19];
                n = _d[_i];
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: "f".concat(n), agentId: 'a2', text: "Step ".concat(n, " of the ears.") })];
            case 15:
                _q.sent();
                _e = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Step 0 of the ears.' })];
            case 16:
                _e.apply(void 0, [_q.sent()]).toBeDefined();
                _f = expect;
                return [4 /*yield*/, keys()];
            case 17:
                _f.apply(void 0, [_q.sent()]).toBe(before);
                _q.label = 18;
            case 18:
                _i++;
                return [3 /*break*/, 14];
            case 19: 
            // The gap over, it is drawn afresh by itself, with the newest line
            return [4 /*yield*/, clock.advance(1500)];
            case 20:
                // The gap over, it is drawn afresh by itself, with the newest line
                _q.sent();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Step 2 of the ears.' })];
                    }); }); })];
            case 21:
                _g.apply(void 0, [_q.sent()]).toBeDefined();
                // A press of the person's is drawn at once, whatever the gap
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'f3', agentId: 'a2', text: 'Step 3 of the ears.' })];
            case 22:
                // A press of the person's is drawn at once, whatever the gap
                _q.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Find more scans', prompt: 'more' }))];
            case 23:
                _q.sent();
                _h = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Find more scans' })];
            case 24:
                _h.apply(void 0, [_q.sent()]).toBeUndefined();
                return [4 /*yield*/, pressed(list, 'progress-open')];
            case 25:
                _q.sent();
                _j = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Find more scans' })];
                    }); }); })];
            case 26:
                _j.apply(void 0, [_q.sent()]).toBeDefined();
                DOWN = __assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { scroll: { offset: 6, bodyRows: 20 } }), surface: 'desktop' });
                TOP = __assign(__assign({}, LIST), { surface: 'desktop' });
                pane = list;
                viewAt = function (where) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.unmount()];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, $.ui.mount(where)];
                        case 2: return [2 /*return*/, ((pane = _a.sent()))];
                    }
                }); }); };
                return [4 /*yield*/, clock.advance(5000)];
            case 27:
                _q.sent();
                return [4 /*yield*/, viewAt(DOWN)];
            case 28:
                _q.sent();
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 29:
                shown = (_q.sent()).map(function (b) { return b.key; }).join(' ');
                made = slow.n;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'f4', agentId: 'a2', text: 'Step 4 of the ears.' })];
            case 30:
                _q.sent();
                _k = 0, _l = [TOP, DOWN, TOP, DOWN];
                _q.label = 31;
            case 31:
                if (!(_k < _l.length)) return [3 /*break*/, 35];
                where = _l[_k];
                return [4 /*yield*/, viewAt(where)];
            case 32:
                _q.sent();
                _m = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 33:
                _m.apply(void 0, [(_q.sent()).map(function (b) { return b.key; }).join(' ')]).toBe(shown);
                _q.label = 34;
            case 34:
                _k++;
                return [3 /*break*/, 31];
            case 35:
                // (the new line, a call of the mod's own, drawn once at the first ask; the view's moves after it, none)
                expect(slow.n - made).toBe(1);
                _o = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: 'Step 4 of the ears.' })];
            case 36:
                _o.apply(void 0, [_q.sent()]).toBeDefined();
                // A drawing that takes seconds, under way as the person's focus lands on one of the list's buttons (a click begins): the ask is
                // given the drawing on screen at once, so the app, which sends a press only once the drawing under way has come back, sends it
                // without waiting (1 Dec: Allow and Answer in words showed nothing for up to 20 s); the list is drawn afresh after the click
                slow.lag = 4000;
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 37:
                button = (_q.sent()).find(function (one) { return /^progress-open/.test(String(one.key)); });
                return [4 /*yield*/, pane.unmount()];
            case 38:
                _q.sent();
                began = Date.now();
                wider = $.ui.mount(__assign(__assign({}, DOWN), { props: __assign(__assign({}, DOWN.props), { bodyColumns: 61 }) }));
                return [4 /*yield*/, new Promise(function (done) { return setTimeout(function () { return done(); }, 300); })];
            case 39:
                _q.sent();
                return [4 /*yield*/, $.ui.focus({ component: 'Pane', requestId: LIST.requestId, plugin: 'codopus', element: button === null || button === void 0 ? void 0 : button.key, isHeld: true, origin: { kind: 'person' } }).catch(function () { return undefined; })];
            case 40:
                _q.sent();
                return [4 /*yield*/, wider];
            case 41:
                other = _q.sent();
                expect(Date.now() - began).toBeLessThan(2500);
                _p = expect;
                return [4 /*yield*/, other.findAll({ type: 'Button' })];
            case 42:
                _p.apply(void 0, [(_q.sent()).map(function (b) { return b.key; }).join(' ')]).toBe(shown);
                slow.lag = 0;
                return [4 /*yield*/, new Promise(function (done) { return setTimeout(function () { return done(); }, 4000); })];
            case 43:
                _q.sent();
                return [4 /*yield*/, other.unmount()];
            case 44:
                _q.sent();
                return [2 /*return*/];
        }
    });
}); });
test('two asks for the panel or the bar that come together, as from two windows of a chat or the engine\'s push beside the mod\'s, ask for nothing again: the ask that comes while a drawing is made waits for it and is given it as made, so they never overtake each other without end, each drawing a new pane under the pointer whose hover goes out', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, clock, files, list, bar, recorded, redraws, before, _b, _c, _d, from, after, bars;
    var _this = this;
    var _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                _a = world(on, { env: { CODOPUS_TIMING: 'test draws' } }), clock = _a.clock, files = _a.files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _f.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Fix the nose', prompt: 'fix' }))];
            case 2:
                _f.sent();
                files.set("".concat(MEMORY, "/record-panel.on"), '');
                files.set("mtime:".concat(MEMORY, "/record-panel.on"), String(clock.now()));
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 3:
                list = _f.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 4:
                bar = _f.sent();
                return [4 /*yield*/, clock.advance(2500)];
            case 5:
                _f.sent();
                recorded = function () { return __awaiter(_this, void 0, void 0, function () {
                    var path;
                    var _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, clock.advance(2100)];
                            case 1:
                                _b.sent();
                                path = __spreadArray([], files.keys(), true).find(function (one) { return one.includes('/panel-record/'); });
                                return [2 /*return*/, ((_a = files.get(path !== null && path !== void 0 ? path : '')) !== null && _a !== void 0 ? _a : '').trim().split('\n').filter(Boolean).map(function (line) { return JSON.parse(line); })];
                        }
                    });
                }); };
                redraws = function (lines) { return lines.filter(function (one) { return one.ev === 'redraw-all'; }).length; };
                // Nothing new since the last drawing: both asks are given the panel as it was, and nothing asks for it again
                return [4 /*yield*/, list.redraw()];
            case 6:
                // Nothing new since the last drawing: both asks are given the panel as it was, and nothing asks for it again
                _f.sent();
                _b = redraws;
                return [4 /*yield*/, recorded()];
            case 7:
                before = _b.apply(void 0, [_f.sent()]);
                return [4 /*yield*/, Promise.all([list.redraw(), list.redraw()])];
            case 8:
                _f.sent();
                return [4 /*yield*/, new Promise(function (done) { return setTimeout(function () { return done(); }, 300); })];
            case 9:
                _f.sent();
                _c = expect;
                _d = redraws;
                return [4 /*yield*/, recorded()];
            case 10:
                _c.apply(void 0, [_d.apply(void 0, [_f.sent()])]).toBe(before);
                return [4 /*yield*/, recorded()];
            case 11:
                from = (_f.sent()).length;
                return [4 /*yield*/, Promise.all([bar.redraw(), bar.redraw()])];
            case 12:
                _f.sent();
                return [4 /*yield*/, new Promise(function (done) { return setTimeout(function () { return done(); }, 300); })];
            case 13:
                _f.sent();
                return [4 /*yield*/, recorded()];
            case 14:
                after = (_f.sent()).slice(from);
                bars = after.filter(function (one) { return one.ev === 'render' && one.component === 'AbovePrompt'; });
                expect(bars.filter(function (one) { return !one.held; }).length).toBe(1);
                expect((_e = bars.at(-1)) === null || _e === void 0 ? void 0 : _e.held).toBe(true);
                expect(redraws(after)).toBe(0);
                return [2 /*return*/];
        }
    });
}); });
test('the bar above the prompt on the desktop, drawn as often as the panel under load, is given again as it was for a second after each drawing made afresh, and a tab of the mod\'s through a click on its buttons, so a click names one still there; both are then drawn afresh by themselves', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, clock, files, slow, list, bar, _i, _b, _, path, renders, looked, config, says, _c, reset, _d, _e, _f;
    var _this = this;
    var _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                _a = world(on, { env: { CODOPUS_TIMING: 'test draws' } }), clock = _a.clock, files = _a.files;
                slow = { isOn: false };
                on('session.model', function () {
                    var until = Date.now() + (slow.isOn ? 300 : 0);
                    while (Date.now() < until)
                        ;
                    return { value: 'claude-opus-5-5' };
                });
                // (written before the chat starts, as the person's own settings: one written after is not believed)
                files.set("".concat(MEMORY, "/config.json"), JSON.stringify({ name: 'Sam' }));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _h.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Fix the nose', prompt: 'fix' }))];
            case 2:
                _h.sent();
                files.set("".concat(MEMORY, "/record-panel.on"), '');
                files.set("mtime:".concat(MEMORY, "/record-panel.on"), String(clock.now()));
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 3:
                list = _h.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 4:
                bar = _h.sent();
                return [4 /*yield*/, clock.advance(2500)];
            case 5:
                _h.sent();
                slow.isOn = true;
                return [4 /*yield*/, list.redraw()];
            case 6:
                _h.sent();
                slow.isOn = false;
                return [4 /*yield*/, bar.redraw()
                    // Asked for again and again within the second: the drawing on screen each time
                ];
            case 7:
                _h.sent();
                _i = 0, _b = [1, 2, 3];
                _h.label = 8;
            case 8:
                if (!(_i < _b.length)) return [3 /*break*/, 11];
                _ = _b[_i];
                return [4 /*yield*/, bar.redraw()];
            case 9:
                _h.sent();
                _h.label = 10;
            case 10:
                _i++;
                return [3 /*break*/, 8];
            case 11: return [4 /*yield*/, clock.advance(1500)];
            case 12:
                _h.sent();
                return [4 /*yield*/, bar.redraw()];
            case 13:
                _h.sent();
                return [4 /*yield*/, clock.advance(3000)];
            case 14:
                _h.sent();
                path = __spreadArray([], files.keys(), true).find(function (one) { return one.includes('/panel-record/'); });
                renders = ((_g = files.get(path !== null && path !== void 0 ? path : '')) !== null && _g !== void 0 ? _g : '').trim().split('\n').filter(Boolean).map(function (line) { return JSON.parse(line); }).filter(function (one) { return one.ev === 'render' && one.component === 'AbovePrompt'; });
                expect(renders.filter(function (one) { return one.held; }).length).toBeGreaterThanOrEqual(3);
                // and once the second is over, drawn afresh
                expect(renders.some(function (one, n) { var _a; return n > 0 && ((_a = renders[n - 1]) === null || _a === void 0 ? void 0 : _a.held) && !one.held; })).toBe(true);
                return [4 /*yield*/, bar.unmount()
                    // So is a tab of the mod's, Settings here, which every drawing of the panel draws again too (16 Nov: its Reset pressed, never
                    // reaching the mod). What it shows of the last look for an update tells a drawing made afresh from one given again
                ];
            case 15:
                _h.sent();
                looked = function (min) { return files.set("".concat(MEMORY, "/update-seen.json"), JSON.stringify({ at: clock.now() - min * 60000, version: '0.0.1', result: 'seen' })); };
                looked(5);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'config', props: __assign(__assign({}, LIST.props), { title: 'Config', bodyColumns: 70 }), surface: 'desktop' }))];
            case 16:
                config = _h.sent();
                says = function () { return __awaiter(_this, void 0, void 0, function () {
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, config.redraw()];
                            case 1:
                                _a.sent();
                                return [4 /*yield*/, config.findAll({ type: 'Text' })];
                            case 2: return [2 /*return*/, (_a.sent()).map(function (one) { var _a; return (_a = one.text) !== null && _a !== void 0 ? _a : ''; }).map(function (text) { var _a; return (_a = /Last checked (\d+m) ago/.exec(text)) === null || _a === void 0 ? void 0 : _a[1]; }).find(Boolean)];
                        }
                    });
                }); };
                _c = expect;
                return [4 /*yield*/, says()];
            case 17:
                _c.apply(void 0, [_h.sent()]).toBe('5m');
                return [4 /*yield*/, config.findAll({ type: 'Button' })];
            case 18:
                reset = (_h.sent()).find(function (one) { return one.props.label === 'Reset'; });
                expect(reset).toBeDefined();
                return [4 /*yield*/, $.ui.focus({ component: 'Pane', requestId: 'config', plugin: 'codopus', element: reset === null || reset === void 0 ? void 0 : reset.key, isHeld: true, origin: { kind: 'person' } }).catch(function () { return undefined; })];
            case 19:
                _h.sent();
                looked(20);
                return [4 /*yield*/, clock.advance(1200)];
            case 20:
                _h.sent();
                _d = expect;
                return [4 /*yield*/, says()];
            case 21:
                _d.apply(void 0, [_h.sent()]).toBe('5m');
                _e = expect;
                return [4 /*yield*/, config.findAll({ type: 'Button' })];
            case 22:
                _e.apply(void 0, [(_h.sent()).some(function (one) { return one.key === (reset === null || reset === void 0 ? void 0 : reset.key); })]).toBe(true);
                // and once the click is over, drawn afresh
                return [4 /*yield*/, clock.advance(1000)];
            case 23:
                // and once the click is over, drawn afresh
                _h.sent();
                _f = expect;
                return [4 /*yield*/, says()];
            case 24:
                _f.apply(void 0, [_h.sent()]).toBe('20m');
                return [4 /*yield*/, config.unmount()];
            case 25:
                _h.sent();
                return [4 /*yield*/, list.unmount()];
            case 26:
                _h.sent();
                return [2 /*return*/];
        }
    });
}); });
test("while the person types into a card's reply box the list's running times stand still, and move again once they stop", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var clock, list, time, before, box, _a, _b, _c;
    var _this = this;
    var _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                clock = world(on).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _f.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'check the ears', wait: false, origin: composer })];
            case 2:
                _f.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'check the ears' }))];
            case 3:
                _f.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Which ear first?' })];
            case 4:
                _f.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 5:
                list = _f.sent();
                time = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return one.text; }).find(function (text) { return /\d+s$/.test(text !== null && text !== void 0 ? text : ''); })];
                    }
                }); }); };
                return [4 /*yield*/, clock.advance(2000)];
            case 6:
                _f.sent();
                return [4 /*yield*/, time()];
            case 7:
                before = _f.sent();
                expect(before).toBeDefined();
                return [4 /*yield*/, list.findAll({ type: 'Input' })];
            case 8:
                box = (_f.sent()).find(function (one) { var _a; return /-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); });
                return [4 /*yield*/, list.input({ key: (_d = box === null || box === void 0 ? void 0 : box.key) !== null && _d !== void 0 ? _d : '', text: 'The le', kind: 'change' })];
            case 9:
                _f.sent();
                return [4 /*yield*/, clock.advance(5000)];
            case 10:
                _f.sent();
                _a = expect;
                return [4 /*yield*/, time()];
            case 11:
                _a.apply(void 0, [_f.sent()]).toBe(before);
                // Typing stopped for half a minute: the times move again, and the draft is still in the box
                return [4 /*yield*/, clock.advance(31000)];
            case 12:
                // Typing stopped for half a minute: the times move again, and the draft is still in the box
                _f.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, time()];
                            case 1: return [2 /*return*/, ((_a.sent()) !== before ? true : undefined)];
                        }
                    }); }); })];
            case 13:
                _b.apply(void 0, [_f.sent()]).toBe(true);
                _c = expect;
                return [4 /*yield*/, list.findAll({ type: 'Input' })];
            case 14:
                _c.apply(void 0, [(_e = (_f.sent()).find(function (one) { var _a; return /-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })) === null || _e === void 0 ? void 0 : _e.props.value]).toBe('The le');
                return [4 /*yield*/, list.unmount()];
            case 15:
                _f.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a button the panel draws again with the same key and the same look keeps the number the engine gave it, though the panel was drawn anew around it, so a click on the drawing still on screen names a button the engine still holds', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var list, numbers, first, bar, _a, second, _b, third, kept;
    var _this = this;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                world(on);
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _c.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))
                    // Each drawn button's number, by its key: the number a click names, which the engine drops with the drawing it was made in
                ];
            case 2:
                list = _c.sent();
                numbers = function () { return __awaiter(_this, void 0, void 0, function () {
                    var found, walk, _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                found = new Map();
                                walk = function (node) {
                                    var _a, _b;
                                    if (Array.isArray(node))
                                        return void node.forEach(walk);
                                    if (!node || typeof node !== 'object')
                                        return;
                                    var one = node;
                                    if (one.type === 'Button' && ((_a = one.props) === null || _a === void 0 ? void 0 : _a.key) && ((_b = one.press) === null || _b === void 0 ? void 0 : _b.handle) !== undefined)
                                        found.set(one.props.key, one.press.handle);
                                    walk(one.children);
                                };
                                _a = walk;
                                return [4 /*yield*/, list.drawn()];
                            case 1:
                                _a.apply(void 0, [_b.sent()]);
                                return [2 /*return*/, found];
                        }
                    });
                }); };
                return [4 /*yield*/, numbers()
                    // (Memory is a line of Config's since 0.2.289, not a button of the bar's)
                ];
            case 3:
                first = _c.sent();
                bar = __spreadArray([], first.keys(), true).filter(function (key) { return /^(progress|config|about)-open-\d+$/.test(key); });
                expect(bar.length).toBe(3);
                // A task starts: its card is drawn, so the whole panel is made anew, every button in it handed to the engine again
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Fix the nose', prompt: 'fix' }))];
            case 4:
                // A task starts: its card is drawn, so the whole panel is made anew, every button in it handed to the engine again
                _c.sent();
                _a = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Fix the nose' })];
                    }); }); })];
            case 5:
                _a.apply(void 0, [_c.sent()]).toBeDefined();
                return [4 /*yield*/, numbers()];
            case 6:
                second = _c.sent();
                expect(__spreadArray([], second.keys(), true).some(function (key) { return /^open-a1-\d+$/.test(key); })).toBe(true);
                // The bar's buttons look as they did: each has the number it had, so a click on the drawing before still lands
                expect(bar.map(function (key) { return [key, second.get(key)]; })).toEqual(bar.map(function (key) { return [key, first.get(key)]; }));
                // and again as the task writes a line, its card's own buttons too
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n1', agentId: 'a1', text: 'Looking at the nose.' })];
            case 7:
                // and again as the task writes a line, its card's own buttons too
                _c.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Looking at the nose.' })];
                    }); }); })];
            case 8:
                _b.apply(void 0, [_c.sent()]).toBeDefined();
                return [4 /*yield*/, numbers()];
            case 9:
                third = _c.sent();
                kept = __spreadArray([], second.keys(), true).filter(function (key) { return third.has(key); });
                expect(kept.length).toBeGreaterThanOrEqual(bar.length + 1);
                expect(kept.map(function (key) { return [key, third.get(key)]; })).toEqual(kept.map(function (key) { return [key, second.get(key)]; }));
                return [4 /*yield*/, list.unmount()];
            case 10:
                _c.sent();
                return [2 /*return*/];
        }
    });
}); });
test('with work running and nobody typing, the panel is drawn again at once for anything new, but for its running times alone only every ten seconds, so a button under the pointer keeps its hover and takes its click', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var clock, list, texts, before, _a, _b, _c, after, _d, _e, _f, _g, _h, _j;
    var _k;
    var _this = this;
    var _l, _m;
    return __generator(this, function (_o) {
        switch (_o.label) {
            case 0:
                clock = world(on).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _o.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'check the ears', wait: false, origin: composer })];
            case 2:
                _o.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'check the ears' }))];
            case 3:
                _o.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the chin', prompt: 'chin' }))];
            case 4:
                _o.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'May I go on?', choices: ['Approve'] })];
            case 5:
                _o.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 6:
                list = _o.sent();
                texts = function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _b = (_a = JSON).stringify;
                            return [4 /*yield*/, list.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, _b.apply(_a, [(_c.sent()).map(function (one) { return one.text; })])];
                    }
                }); }); };
                return [4 /*yield*/, clock.advance(1000)];
            case 7:
                _o.sent();
                return [4 /*yield*/, texts()];
            case 8:
                before = _o.sent();
                return [4 /*yield*/, clock.advance(3000)];
            case 9:
                _o.sent();
                _a = expect;
                return [4 /*yield*/, texts()];
            case 10:
                _a.apply(void 0, [_o.sent()]).toBe(before);
                // Work writes a line: drawn at once. The card that waits says so with its block alone, with no line of what it last did
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n0', agentId: 'a1', text: 'I measured the right ear.' })];
            case 11:
                // Work writes a line: drawn at once. The card that waits says so with its block alone, with no line of what it last did
                _o.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n1', agentId: 'a2', text: 'I am looking at the chin.' })];
            case 12:
                _o.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'I am looking at the chin.' })];
                    }); }); })];
            case 13:
                _b.apply(void 0, [_o.sent()]).toBeDefined();
                _c = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'I measured the right ear.' })];
            case 14:
                _c.apply(void 0, [_o.sent()]).toBeUndefined();
                return [4 /*yield*/, texts()];
            case 15:
                after = _o.sent();
                return [4 /*yield*/, clock.advance(11000)];
            case 16:
                _o.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1: return [2 /*return*/, ((_a.sent()) !== after ? true : undefined)];
                        }
                    }); }); })];
            case 17:
                _d.apply(void 0, [_o.sent()]).toBe(true);
                _f = (_e = list).press;
                _k = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 18: 
            // A press shows what it did at once
            return [4 /*yield*/, _f.apply(_e, [(_k.key = (_m = (_l = (_o.sent()).find(function (b) { return b.props.label === 'Approve'; })) === null || _l === void 0 ? void 0 : _l.key) !== null && _m !== void 0 ? _m : '', _k)])];
            case 19:
                // A press shows what it did at once
                _o.sent();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: 'May I go on?' })];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.dimColor) ? true : undefined)];
                        }
                    }); }); })];
            case 20:
                _g.apply(void 0, [_o.sent()]).toBe(true);
                // and so does one that only picks a tab, Done, with work ended and other work running
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the nose', prompt: 'nose' }))];
            case 21:
                // and so does one that only picks a tab, Done, with work ended and other work running
                _o.sent();
                return [4 /*yield*/, $.turn.complete({ answer: 'Nose checked.', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', agentId: 'a3' })];
            case 22:
                _o.sent();
                return [4 /*yield*/, clock.advance(12000)
                    // (an ended card stays up until it is dismissed: dismissed, it is the one under Done)
                ];
            case 23:
                _o.sent();
                // (an ended card stays up until it is dismissed: dismissed, it is the one under Done)
                return [4 /*yield*/, pressed(list, 'dismiss-a3')];
            case 24:
                // (an ended card stays up until it is dismissed: dismissed, it is the one under Done)
                _o.sent();
                return [4 /*yield*/, clock.advance(2100)];
            case 25:
                _o.sent();
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: /Check the nose/ })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 26:
                _h.apply(void 0, [_o.sent()]).toBe(true);
                return [4 /*yield*/, pressed(list, 'tasks-finished')];
            case 27:
                _o.sent();
                _j = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Done 1' })];
                    }); }); })];
            case 28:
                _j.apply(void 0, [_o.sent()]).toBeDefined();
                return [4 /*yield*/, list.unmount()];
            case 29:
                _o.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a key box keeps what is typed in it without drawing it back, and holds the panel while it is typed into', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, keep, settle, clock, files, id, list, field, before, _b, _c, _d, _e, _f, _g;
    var _this = this;
    var _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                _a = world(on), keep = _a.keep, settle = _a.settle, clock = _a.clock, files = _a.files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _j.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'get the data', wait: false, origin: composer })];
            case 2:
                _j.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Get the data', prompt: 'data' }))];
            case 3:
                _j.sent();
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-1', agentId: 'a1', command: 'hold /plug/codopus/bin/secret SAMPLE_USER here fetch' }));
                id = '3f1e2d3c-4b5a-4987-a654-3210fedcba98';
                files.set("".concat(MEMORY, "/boxes/").concat(id, ".json"), JSON.stringify({ id: id, kind: 'secret', name: 'SAMPLE_USER', chat: 'engine-id', at: 1700000000000 }));
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _j.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 5:
                _j.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith("box-".concat(id, "-field")); })];
                        }
                    }); }); })];
            case 6:
                field = _j.sent();
                expect(field).toBeDefined();
                if (!field)
                    return [2 /*return*/];
                // The surface keeps the letters itself: the box is drawn with no value, so a drawing never puts older letters over newer ones
                expect(field.props.value).toBeUndefined();
                _c = (_b = JSON).stringify;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 7:
                before = _c.apply(_b, [(_j.sent()).map(function (one) { return one.text; })]);
                return [4 /*yield*/, list.input({ key: (_h = field.key) !== null && _h !== void 0 ? _h : '', text: 'made-up-na', kind: 'change' })];
            case 8:
                _j.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n1', agentId: 'a1', text: 'I am waiting for the made-up name.' })];
            case 9:
                _j.sent();
                return [4 /*yield*/, clock.advance(3000)];
            case 10:
                _j.sent();
                _d = expect;
                _f = (_e = JSON).stringify;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 11:
                _d.apply(void 0, [_f.apply(_e, [(_j.sent()).map(function (one) { return one.text; })])]).toBe(before);
                _g = expect;
                return [4 /*yield*/, list.findAll({ type: 'Input' })];
            case 12:
                _g.apply(void 0, [(_j.sent()).find(function (one) { return one.key === field.key; })]).toBeDefined();
                return [4 /*yield*/, list.unmount()];
            case 13:
                _j.sent();
                return [4 /*yield*/, settle()];
            case 14:
                _j.sent();
                return [2 /*return*/];
        }
    });
}); });
test('an ask outlives the work that made it: amber after the work ends, with the buttons the work gave it and Set aside alone added, until the person answers', SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, submitted, resumed, clock, list, bar, _b, _c, _d, _e, _f, _g, _h;
    var _j;
    var _this = this;
    var _k, _l, _m;
    return __generator(this, function (_o) {
        switch (_o.label) {
            case 0:
                _a = world(on), submitted = _a.submitted, resumed = _a.resumed, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _o.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'restart the old chat', wait: false, origin: composer })];
            case 2:
                _o.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Restart the old chat', prompt: 'restart the old chat' }))];
            case 3:
                _o.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _o.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 5:
                bar = _o.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Run this to restart that chat yourself.', command: 'ssh m4 tmux respawn-pane -k -t claude', choices: ['Done'] })
                    // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                ];
            case 6:
                _o.sent();
                // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: 'I could not restart it; the command is on your card.' })];
            case 7:
                // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                _o.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 'turn-1', reason: 'answer', agentId: 'a1' })
                    // Long after it finished, the ask is still there, amber, with its own Done, its buttons for the command and Answer in words;
                    // though the work has ended, its card has no Message while it asks; Dismiss puts it away, as on any ended card
                ];
            case 8:
                _o.sent();
                // Long after it finished, the ask is still there, amber, with its own Done, its buttons for the command and Answer in words;
                // though the work has ended, its card has no Message while it asks; Dismiss puts it away, as on any ended card
                return [4 /*yield*/, clock.advance(10 * 60000)];
            case 9:
                // Long after it finished, the ask is still there, amber, with its own Done, its buttons for the command and Answer in words;
                // though the work has ended, its card has no Message while it asks; Dismiss puts it away, as on any ended card
                _o.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Run this to restart that chat yourself.' })];
                    }); }); })];
            case 10:
                _b.apply(void 0, [(_k = (_o.sent())) === null || _k === void 0 ? void 0 : _k.props.color]).toBe(AMBER);
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, askButtons(list, 'a1')];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Answer in words') ? askButtons(list, 'a1') : undefined)];
                        }
                    }); }); })];
            case 11:
                _c.apply(void 0, [_o.sent()]).toEqual(['Copy', 'Open in Terminal', 'Done', 'Answer in words']);
                _d = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 12:
                _d.apply(void 0, [(_o.sent()).map(function (b) { return String(b.props.label); }).filter(function (label) { return ['Dismiss', 'Message', 'Not now'].includes(label); })]).toEqual(['Dismiss']);
                _f = (_e = list).press;
                _j = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 13: 
            // Done starts the finished work again with the answer, and the ask goes at once; nothing is sent in the person's place
            return [4 /*yield*/, _f.apply(_e, [(_j.key = (_m = (_l = (_o.sent()).find(function (b) { var _a; return b.props.label === 'Done' && /^ask-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); })) === null || _l === void 0 ? void 0 : _l.key) !== null && _m !== void 0 ? _m : '', _j)])];
            case 14:
                // Done starts the finished work again with the answer, and the ask goes at once; nothing is sent in the person's place
                _o.sent();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a1: ') && line.includes('pressed "Done"') && line.includes('Run this to restart that chat yourself.'); })];
                    }); }); })];
            case 15:
                _g.apply(void 0, [_o.sent()]).toBeDefined();
                expect(submitted.some(function (line) { return line.includes('Run this to restart'); })).toBe(false);
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: 'Run this to restart that chat yourself.' })];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.dimColor) ? true : undefined)];
                        }
                    }); }); })];
            case 16:
                _h.apply(void 0, [_o.sent()]).toBe(true);
                return [4 /*yield*/, Promise.all([list.unmount(), bar.unmount()])];
            case 17:
                _o.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a press on one ended work\'s ask leaves the other asks\' buttons where they were: the 14 Nov "Release it" pressed from a phone right after another card\'s, on the keys it last drew, which ran nothing', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, resumed, clock, list, _i, _b, _c, id, text, drawn, linux, azure, _d, _e, _f;
    var _this = this;
    var _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                _a = world(on), resumed = _a.resumed, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _j.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'two releases', wait: false, origin: composer })];
            case 2:
                _j.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Linux support', prompt: 'linux' }))];
            case 3:
                _j.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Azure route', prompt: 'azure' }))];
            case 4:
                _j.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 5:
                list = _j.sent();
                _i = 0, _b = [['a1', 'Release Linux support?'], ['a2', 'Release the Azure route?']];
                _j.label = 6;
            case 6:
                if (!(_i < _b.length)) return [3 /*break*/, 11];
                _c = _b[_i], id = _c[0], text = _c[1];
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: "k-".concat(id), agentId: id, text: text, choices: ['Release it'] })
                    // (each hands in its result with the question still open: that, not its turn's end, ends a task)
                ];
            case 7:
                _j.sent();
                // (each hands in its result with the question still open: that, not its turn's end, ends a task)
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: "h-".concat(id), agentId: id, message: 'Waits for your Release it.' })];
            case 8:
                // (each hands in its result with the question still open: that, not its turn's end, ends a task)
                _j.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: "turn-".concat(id), reason: 'answer', agentId: id })];
            case 9:
                _j.sent();
                _j.label = 10;
            case 10:
                _i++;
                return [3 /*break*/, 6];
            case 11: return [4 /*yield*/, clock.advance(60000)
                // The keys as the late surface last drew them, both cards amber with their buttons
            ];
            case 12:
                _j.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () {
                        var releases;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                                case 1:
                                    releases = (_a.sent()).filter(function (b) { return b.props.label === 'Release it'; });
                                    return [2 /*return*/, releases.length === 2 ? releases.map(function (b) { var _a; return (_a = b.key) !== null && _a !== void 0 ? _a : ''; }) : undefined];
                            }
                        });
                    }); })];
            case 13:
                drawn = _j.sent();
                linux = (_g = drawn === null || drawn === void 0 ? void 0 : drawn.find(function (key) { return key.startsWith('ask-a1-'); })) !== null && _g !== void 0 ? _g : '';
                azure = (_h = drawn === null || drawn === void 0 ? void 0 : drawn.find(function (key) { return key.startsWith('ask-a2-'); })) !== null && _h !== void 0 ? _h : '';
                expect(linux && azure).toBeTruthy();
                return [4 /*yield*/, list.press({ key: linux })];
            case 14:
                _j.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a1: ') && line.includes('pressed "Release it"'); })];
                    }); }); })];
            case 15:
                _d.apply(void 0, [_j.sent()]).toBeDefined();
                // The second press names the key it was drawn with: it still answers its own ask, takes the card out of amber, and wakes its work
                // (once the card has stood still for a moment: the answered one went under it, and a press just then is held back)
                return [4 /*yield*/, clock.advance(2000)];
            case 16:
                // The second press names the key it was drawn with: it still answers its own ask, takes the card out of amber, and wakes its work
                // (once the card has stood still for a moment: the answered one went under it, and a press just then is held back)
                _j.sent();
                return [4 /*yield*/, list.press({ key: azure }).catch(function () { return undefined; })];
            case 17:
                _j.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a2: ') && line.includes('pressed "Release it"') && line.includes('Release the Azure route?'); })];
                    }); }); })];
            case 18:
                _e.apply(void 0, [_j.sent()]).toBeDefined();
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: 'Release the Azure route?' })];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.dimColor) ? true : undefined)];
                        }
                    }); }); })];
            case 19:
                _f.apply(void 0, [_j.sent()]).toBe(true);
                return [4 /*yield*/, list.unmount()];
            case 20:
                _j.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a press on a question that moved under the pointer a moment before does nothing and says so: with two cards waiting, the first answered goes to its own place, the second moves up, and its Answer in words, pressed just then, opens no box until pressed again, then opens it for that card (19 Nov: an answer in words went to the card that slid under the pointer)', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, appended, clock, list, bar, order, _b, inWordsOf, _c, titles, _d, _e, _f, _g, _h, _j, _k, moved, _l, _m, _o, _p, box, _q, _r, _s;
    var _t, _u, _v;
    var _this = this;
    var _w, _x, _y, _z;
    return __generator(this, function (_0) {
        switch (_0.label) {
            case 0:
                _a = world(on), appended = _a.appended, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _0.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'two questions', wait: false, origin: composer })];
            case 2:
                _0.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'check the ears' }))];
            case 3:
                _0.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Sort the invoices', prompt: 'sort the invoices' }))];
            case 4:
                _0.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 5:
                list = _0.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 6:
                bar = _0.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'May I delete the old scans?', choices: ['Approve'] })];
            case 7:
                _0.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 8:
                _0.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a2', text: 'Which month?', choices: ['October', 'November'] })];
            case 9:
                _0.sent();
                order = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return one.text; }).filter(function (text) { return text === 'May I delete the old scans?' || text === 'Which month?'; })];
                    }
                }); }); };
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, order()];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 2 ? order() : undefined)];
                        }
                    }); }); })];
            case 10:
                _b.apply(void 0, [_0.sent()]).toEqual(['May I delete the old scans?', 'Which month?']);
                return [4 /*yield*/, clock.advance(5000)];
            case 11:
                _0.sent();
                inWordsOf = function (card) { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_b = (_a = (_c.sent()).find(function (one) { var _a; return new RegExp("^ask-".concat(card, "-inbar-\\d+$")).test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })) === null || _a === void 0 ? void 0 : _a.key) !== null && _b !== void 0 ? _b : ''];
                    }
                }); }); };
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, inWordsOf('a2')];
                            case 1: return [2 /*return*/, (_a.sent()) || undefined];
                        }
                    }); }); })];
            case 12:
                _c.apply(void 0, [_0.sent()]).toBeTruthy();
                titles = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return one.text; }).filter(function (text) { return text === 'Check the ears' || text === 'Sort the invoices'; })];
                    }
                }); }); };
                _d = expect;
                return [4 /*yield*/, titles()];
            case 13:
                _d.apply(void 0, [_0.sent()]).toEqual(['Check the ears', 'Sort the invoices']);
                _f = (_e = list).press;
                _t = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 14: return [4 /*yield*/, _f.apply(_e, [(_t.key = (_x = (_w = (_0.sent()).find(function (b) { return b.props.label === 'Approve'; })) === null || _w === void 0 ? void 0 : _w.key) !== null && _x !== void 0 ? _x : '', _t)])];
            case 15:
                _0.sent();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('"Approve"'); })];
                    }); }); })];
            case 16:
                _g.apply(void 0, [_0.sent()]).toBeDefined();
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, titles()];
                            case 1: return [2 /*return*/, ((_a.sent())[0] === 'Sort the invoices' ? true : undefined)];
                        }
                    }); }); })];
            case 17:
                _h.apply(void 0, [_0.sent()]).toBe(true);
                _k = (_j = list).press;
                _u = {};
                return [4 /*yield*/, inWordsOf('a2')];
            case 18: 
            // Pressed just then, the second card's Answer in words opens nothing, and its block says why
            return [4 /*yield*/, _k.apply(_j, [(_u.key = _0.sent(), _u)])];
            case 19:
                // Pressed just then, the second card's Answer in words opens nothing, and its block says why
                _0.sent();
                moved = 'This moved as you pressed, so nothing was sent. Press again.';
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: moved })];
                    }); }); })];
            case 20:
                _l.apply(void 0, [(_y = (_0.sent())) === null || _y === void 0 ? void 0 : _y.props.color]).toBe(AMBER);
                _m = expect;
                return [4 /*yield*/, bar.findAll({ type: 'Input' })];
            case 21:
                _m.apply(void 0, [_0.sent()]).toEqual([]);
                // Pressed again once it stood still, it opens the box for its own card, and the line goes
                return [4 /*yield*/, clock.advance(2000)];
            case 22:
                // Pressed again once it stood still, it opens the box for its own card, and the line goes
                _0.sent();
                _p = (_o = list).press;
                _v = {};
                return [4 /*yield*/, inWordsOf('a2')];
            case 23: return [4 /*yield*/, _p.apply(_o, [(_v.key = _0.sent(), _v)])];
            case 24:
                _0.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith('band-a2-reply-answer-'); })];
                        }
                    }); }); })];
            case 25:
                box = _0.sent();
                expect(box).toBeDefined();
                _q = expect;
                return [4 /*yield*/, bar.findAll({ type: 'Text' })];
            case 26:
                _q.apply(void 0, [(_0.sent()).some(function (one) { return one.text === '↳ Your answer to “Sort the invoices”'; })]).toBe(true);
                _r = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: moved })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 27:
                _r.apply(void 0, [_0.sent()]).toBe(true);
                return [4 /*yield*/, bar.input({ key: (_z = box === null || box === void 0 ? void 0 : box.key) !== null && _z !== void 0 ? _z : '', text: 'The one before' })];
            case 28:
                _0.sent();
                _s = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a2: ') && line.includes('in their own words: The one before'); })];
                    }); }); })];
            case 29:
                _s.apply(void 0, [_0.sent()]).toContain('Which month?');
                expect(appended.some(function (line) { return line.startsWith('a1: ') && line.includes('The one before'); })).toBe(false);
                return [4 /*yield*/, list.unmount()];
            case 30:
                _0.sent();
                return [4 /*yield*/, bar.unmount()];
            case 31:
                _0.sent();
                return [2 /*return*/];
        }
    });
}); });
// The go-ahead for a release is one press: the task asks with its worktree, and Release it is the permission for its release run
test('Release it on a go-ahead asked with its worktree reaches the task as its answer and lets that card\'s release runs for that folder through with no second question until one has gone out: a run again after one that stopped before pushing goes through too (21 Nov, a second Allow after Release it), and one after it went out is asked on the card', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, list, files, appended, bash, holding, grants, wake, clock, gateButton, RELEASE, asked, _b, _c, _d, told, _e, _f, first, run, _g, _h, _j, early, _k, again, rerun, _l, _m, second, _o, _p, _q, _r, _s, _t, _u;
    var _v, _w;
    var _this = this;
    var _x, _y, _z, _0, _1, _2, _3, _4;
    return __generator(this, function (_5) {
        switch (_5.label) {
            case 0: return [4 /*yield*/, gated($, on)];
            case 1:
                _a = _5.sent(), list = _a.list, files = _a.files, appended = _a.appended, bash = _a.bash, holding = _a.holding, grants = _a.grants, wake = _a.wake, clock = _a.clock;
                gateButton = function (start) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (b) { var _a; return String((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith(start); })];
                    }
                }); }); };
                files.set('/repo/wt/.release', 'mods/codopus/bin/release');
                files.set('git:top', '/repo/wt');
                files.set('git:branch', 'fix-nose');
                files.set('git:tip', 'tip1');
                files.set('git:main', 'main1 main0');
                RELEASE = 'hold xr1; /plug/codopus/bin/release';
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Release the nose fix?', details: 'It straightens the nose.', choices: ['Release it'], release: '/repo/wt' })];
            case 2:
                asked = _5.sent();
                expect(asked.result).toContain('A press on Release it also allows your runs of the release runner for /repo/wt until one has gone out, with no second question');
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, askButtons(list, 'a1')];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? askButtons(list, 'a1') : undefined)];
                        }
                    }); }); })];
            case 3:
                _b.apply(void 0, [_5.sent()]).toEqual(['Release it']);
                _d = (_c = list).press;
                _v = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 4: 
            // The press is the task's answer, with what it allows; it has no way back
            return [4 /*yield*/, _d.apply(_c, [(_v.key = (_y = (_x = (_5.sent()).find(function (b) { return b.props.label === 'Release it'; })) === null || _x === void 0 ? void 0 : _x.key) !== null && _y !== void 0 ? _y : '', _v)])];
            case 5:
                // The press is the task's answer, with what it allows; it has no way back
                _5.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('pressed "Release it" in answer to your question: Release the nose fix?'); })];
                    }); }); })];
            case 6:
                told = (_z = (_5.sent())) !== null && _z !== void 0 ? _z : '';
                expect(told).toContain('That press is the permission for the release: your runs of the release runner for /repo/wt go through with nothing more asked, within the hour, until one has gone out');
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You answered “Release it”' })];
                    }); }); })];
            case 7:
                _e.apply(void 0, [(_0 = (_5.sent())) === null || _0 === void 0 ? void 0 : _0.props.dimColor]).toBe(true);
                _f = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 8:
                _f.apply(void 0, [(_5.sent()).some(function (b) { return b.props.label === 'Take back'; })]).toBe(false);
                expect(files.get("".concat(MEMORY, "/log.md"))).toContain('release of fix-nose from /repo/wt allowed once for a1');
                first = bash('r1', RELEASE);
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, holding.get(RELEASE.slice(5))];
                    }); }); })];
            case 9:
                run = _5.sent();
                expect(grants().map(function (path) { var _a; return (function (_a) {
                    var host = _a.host, command = _a.command;
                    return [host, command];
                })(JSON.parse((_a = files.get(path)) !== null && _a !== void 0 ? _a : '{}')); })).toEqual([['release', '/repo/wt\nfix-nose']]);
                _g = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 10:
                _g.apply(void 0, [(_5.sent()).some(function (b) { var _a; return String((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith('gate-'); })]).toBe(false);
                _h = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Permission' })];
            case 11:
                _h.apply(void 0, [_5.sent()]).toBeUndefined();
                run === null || run === void 0 ? void 0 : run('released');
                _j = expect;
                return [4 /*yield*/, first];
            case 12:
                _j.apply(void 0, [(_5.sent()).deny]).toBeUndefined();
                // A task runs its release in its own background, and its card is never Done while that runs: its hand-in is refused until the
                // release has ended (18 Nov, the person: "Until it's done releasing, it's not done")
                return [4 /*yield*/, bash('bgr', 'hold release-in-the-background', 'a1', { description: 'Release fix-nose', run_in_background: true })];
            case 13:
                // A task runs its release in its own background, and its card is never Done while that runs: its hand-in is refused until the
                // release has ended (18 Nov, the person: "Until it's done releasing, it's not done")
                _5.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h-early', agentId: 'a1', message: 'Released.' })];
            case 14:
                early = (_5.sent());
                expect(early.deny).toContain('Not handed in: a command of yours still runs');
                _k = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^◐ Delivered/ })];
            case 15:
                _k.apply(void 0, [_5.sent()]).toBeUndefined();
                return [4 /*yield*/, $.tool.call({ tool: 'TaskStop', tool_use_id: 'bgr-s', agentId: 'a1', task_id: 'bg-bgr' })
                    // It stopped before pushing (main changed the same lines): the task merges main and runs it again, which goes through as well
                ];
            case 16:
                _5.sent();
                // It stopped before pushing (main changed the same lines): the task merges main and runs it again, which goes through as well
                return [4 /*yield*/, clock.advance(1000)];
            case 17:
                // It stopped before pushing (main changed the same lines): the task merges main and runs it again, which goes through as well
                _5.sent();
                files.set('git:tip', 'tip2');
                again = bash('r1b', 'hold xr1b; /plug/codopus/bin/release');
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, holding.get('xr1b; /plug/codopus/bin/release')];
                    }); }); })];
            case 18:
                rerun = _5.sent();
                _l = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 19:
                _l.apply(void 0, [(_5.sent()).some(function (b) { var _a; return String((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith('gate-r1b-'); })]).toBe(false);
                rerun === null || rerun === void 0 ? void 0 : rerun('released');
                _m = expect;
                return [4 /*yield*/, again];
            case 20:
                _m.apply(void 0, [(_5.sent()).deny]).toBeUndefined();
                expect(files.get("".concat(MEMORY, "/log.md"))).toContain('release of fix-nose in wt: allowed by the press on its task\'s go-ahead, run again as nothing went out before');
                // That one went out, so the press is spent: the same card's next release run is asked as any release nobody pressed for
                files.set('git:main', 'main2 tip2 main1 main0');
                files.set('git:tip', 'tip3');
                return [4 /*yield*/, clock.advance(1000)];
            case 21:
                _5.sent();
                second = bash('r2', 'hold xr2; /plug/codopus/bin/release');
                _o = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, gateButton('gate-r2-r0-once-')];
                    }); }); })];
            case 22:
                _o.apply(void 0, [_5.sent()]).toBeDefined();
                _p = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Permission' })];
            case 23:
                _p.apply(void 0, [(_1 = (_5.sent())) === null || _1 === void 0 ? void 0 : _1.props.dimColor]).toBe(true);
                _q = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Push fix-nose to main?' })];
            case 24:
                _q.apply(void 0, [(_2 = (_5.sent())) === null || _2 === void 0 ? void 0 : _2.props.color]).toBe(AMBER);
                _r = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 25:
                _r.apply(void 0, [(_5.sent()).filter(function (b) { var _a; return String((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith('gate-r2-r0-'); }).map(function (b) { return b.props.label; })]).toEqual(['Allow', "Don't allow"]);
                _t = (_s = list).press;
                _w = {};
                return [4 /*yield*/, gateButton('gate-r2-r0-deny-')];
            case 26: return [4 /*yield*/, _t.apply(_s, [(_w.key = (_4 = (_3 = (_5.sent())) === null || _3 === void 0 ? void 0 : _3.key) !== null && _4 !== void 0 ? _4 : '', _w)])];
            case 27:
                _5.sent();
                wake();
                _u = expect;
                return [4 /*yield*/, second];
            case 28:
                _u.apply(void 0, [(_5.sent()).deny]).toBeDefined();
                expect(holding.has('xr2; /plug/codopus/bin/release')).toBe(false);
                return [4 /*yield*/, list.unmount()];
            case 29:
                _5.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a reply in words that does not settle an ask keeps it, and the card active, with nothing to press while the work acts on it, until it is settled: the 13 Nov "Show me images first." to work that asked "Release it?" and handed in its report', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, resumed, clock, list, bar, typed, ASK, texts, labels, isFinished, _b, _c, box, told, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, back, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11, _12;
    var _13;
    var _this = this;
    var _14, _15, _16, _17, _18, _19, _20, _21, _22, _23;
    return __generator(this, function (_24) {
        switch (_24.label) {
            case 0:
                _a = world(on), resumed = _a.resumed, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _24.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'second round of terminal fixes', wait: false, origin: composer })];
            case 2:
                _24.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Terminal look, second round', prompt: 'second round of terminal fixes' }))];
            case 3:
                _24.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _24.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 5:
                bar = _24.sent();
                typed = function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _a = [[]];
                            return [4 /*yield*/, list.findAll({ type: 'Input' })];
                        case 1:
                            _b = [__spreadArray.apply(void 0, _a.concat([(_c.sent()), true]))];
                            return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                        case 2: return [2 /*return*/, __spreadArray.apply(void 0, _b.concat([(_c.sent()), true])).length];
                    }
                }); }); };
                ASK = 'Release the second round of terminal fixes?';
                texts = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { var _a; return (_a = one.text) !== null && _a !== void 0 ? _a : ''; })];
                    }
                }); }); };
                labels = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (b) { return String(b.props.label); })];
                    }
                }); }); };
                isFinished = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, doneCount(list)];
                        case 1: return [2 /*return*/, (_a.sent()) > 0
                            // It asks, then hands in its report with the ask as its first line, as that work did at 20:27
                        ];
                    }
                }); }); };
                // It asks, then hands in its report with the ask as its first line, as that work did at 20:27
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: ASK, choices: ['Release it'] })];
            case 6:
                // It asks, then hands in its report with the ask as its first line, as that work did at 20:27
                _24.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: 'Release it? (Answer: Release it.) Built, tested and checked; nothing is released.' })];
            case 7:
                _24.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 'turn-1', reason: 'answer', agentId: 'a1' })];
            case 8:
                _24.sent();
                return [4 /*yield*/, clock.advance(60000)];
            case 9:
                _24.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: ASK })];
                    }); }); })];
            case 10:
                _b.apply(void 0, [_24.sent()]).toBeDefined();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, askButtons(list, 'a1')];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Answer in words') ? askButtons(list, 'a1') : undefined)];
                        }
                    }); }); })];
            case 11:
                _c.apply(void 0, [_24.sent()]).toEqual(['Release it', 'Answer in words']);
                return [4 /*yield*/, inWords(list, bar, 'a1', 'Show me images first.')];
            case 12:
                box = _24.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a1: ') && line.includes('in their own words: Show me images first.'); })];
                    }); }); })];
            case 13:
                told = (_14 = (_24.sent())) !== null && _14 !== void 0 ? _14 : '';
                expect(told).toContain('does not settle your question by itself');
                expect(told).toContain('Continue the task with this answer');
                // The card stays among the running cards, at work, its question folded to the reply in one grey line, and nothing to press or
                // type; nothing is under Done
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You answered “Show me images first.”' })];
                    }); }); })];
            case 14:
                // The card stays among the running cards, at work, its question folded to the reply in one grey line, and nothing to press or
                // type; nothing is under Done
                _d.apply(void 0, [(_15 = (_24.sent())) === null || _15 === void 0 ? void 0 : _15.props.dimColor]).toBe(true);
                _e = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: ASK })];
            case 15:
                _e.apply(void 0, [(_16 = (_24.sent())) === null || _16 === void 0 ? void 0 : _16.props.dimColor]).toBe(true);
                _f = expect;
                return [4 /*yield*/, askButtons(list, 'a1')];
            case 16:
                _f.apply(void 0, [_24.sent()]).toEqual([]);
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, typed()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 17:
                _g.apply(void 0, [_24.sent()]).toBe(true);
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, isFinished()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 18:
                if (!((_17 = (_24.sent())) !== null && _17 !== void 0)) return [3 /*break*/, 19];
                _j = _17;
                return [3 /*break*/, 22];
            case 19:
                _l = (_k = JSON).stringify;
                _m = [[]];
                return [4 /*yield*/, labels()];
            case 20:
                _o = [__spreadArray.apply(void 0, _m.concat([(_24.sent()), true]))];
                return [4 /*yield*/, texts()];
            case 21:
                _j = _l.apply(_k, [__spreadArray.apply(void 0, _o.concat([(_24.sent()), true]))]);
                _24.label = 22;
            case 22:
                _h.apply(void 0, [_j]).toBe(true);
                // Woken from the timer, the work had no panel tools: it ran no step the mod saw, and ended with the ask as its report's first line.
                // Its ask stays open and its card active, now with its answers back as it waits on the person again; it is not started a second
                // time with the same reply
                return [4 /*yield*/, $.turn.complete({ answer: 'Release it? (Answer: Release it.) Here are the images.', durationMs: 1, isAborted: false, turnId: 'turn-2', reason: 'answer', agentId: 'a1' })];
            case 23:
                // Woken from the timer, the work had no panel tools: it ran no step the mod saw, and ended with the ask as its report's first line.
                // Its ask stays open and its card active, now with its answers back as it waits on the person again; it is not started a second
                // time with the same reply
                _24.sent();
                return [4 /*yield*/, clock.advance(60000)];
            case 24:
                _24.sent();
                _p = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: ASK })];
            case 25:
                _p.apply(void 0, [(_18 = (_24.sent())) === null || _18 === void 0 ? void 0 : _18.props.color]).toBe(AMBER);
                _q = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, askButtons(list, 'a1')];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Answer in words') ? askButtons(list, 'a1') : undefined)];
                        }
                    }); }); })];
            case 26:
                _q.apply(void 0, [_24.sent()]).toEqual(['Release it', 'Answer in words']);
                // with the reply still said under it, as one that left it open
                _r = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: '✓ You answered “Show me images first.” · the question is still open' })];
            case 27:
                // with the reply still said under it, as one that left it open
                _r.apply(void 0, [_24.sent()]).toBeDefined();
                _s = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, isFinished()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 28:
                if (!((_19 = (_24.sent())) !== null && _19 !== void 0)) return [3 /*break*/, 29];
                _t = _19;
                return [3 /*break*/, 32];
            case 29:
                _v = (_u = JSON).stringify;
                _w = [[]];
                return [4 /*yield*/, labels()];
            case 30:
                _x = [__spreadArray.apply(void 0, _w.concat([(_24.sent()), true]))];
                return [4 /*yield*/, texts()];
            case 31:
                _t = _v.apply(_u, [__spreadArray.apply(void 0, _x.concat([(_24.sent()), true]))]);
                _24.label = 32;
            case 32:
                _s.apply(void 0, [_t]).toBe(true);
                expect(resumed.filter(function (line) { return line.startsWith('a1: '); })).toHaveLength(1);
                return [4 /*yield*/, inWords(list, bar, 'a1', 'And the narrow window too, please.')];
            case 33:
                back = _24.sent();
                expect(back === null || back === void 0 ? void 0 : back.key).not.toBe(box === null || box === void 0 ? void 0 : box.key);
                expect((_20 = back === null || back === void 0 ? void 0 : back.props.value) !== null && _20 !== void 0 ? _20 : '').toBe('');
                _y = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a1: ') && line.includes('the narrow window too'); })];
                    }); }); })];
            case 34:
                _y.apply(void 0, [_24.sent()]).toBeDefined();
                return [4 /*yield*/, $.turn.complete({ answer: 'Here is the narrow window.', durationMs: 1, isAborted: false, turnId: 'turn-3', reason: 'answer', agentId: 'a1' })];
            case 35:
                _24.sent();
                return [4 /*yield*/, clock.advance(60000)];
            case 36:
                _24.sent();
                _z = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: ASK })];
            case 37:
                _z.apply(void 0, [_24.sent()]).toBeDefined();
                _1 = (_0 = list).press;
                _13 = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 38: return [4 /*yield*/, _1.apply(_0, [(_13.key = (_22 = (_21 = (_24.sent()).find(function (b) { return b.props.label === 'Release it'; })) === null || _21 === void 0 ? void 0 : _21.key) !== null && _22 !== void 0 ? _22 : '', _13)])];
            case 39:
                _24.sent();
                _2 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a1: ') && line.includes('pressed "Release it"'); })];
                    }); }); })];
            case 40:
                _2.apply(void 0, [_24.sent()]).toBeDefined();
                _3 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: ASK })];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.dimColor) ? true : undefined)];
                        }
                    }); }); })];
            case 41:
                _3.apply(void 0, [_24.sent()]).toBe(true);
                _4 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, isFinished()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 42:
                if (!((_23 = (_24.sent())) !== null && _23 !== void 0)) return [3 /*break*/, 43];
                _5 = _23;
                return [3 /*break*/, 46];
            case 43:
                _7 = (_6 = JSON).stringify;
                _8 = [[]];
                return [4 /*yield*/, labels()];
            case 44:
                _9 = [__spreadArray.apply(void 0, _8.concat([(_24.sent()), true]))];
                return [4 /*yield*/, texts()];
            case 45:
                _5 = _7.apply(_6, [__spreadArray.apply(void 0, _9.concat([(_24.sent()), true]))]);
                _24.label = 46;
            case 46:
                _4.apply(void 0, [_5]).toBe(true);
                return [4 /*yield*/, $.turn.complete({ answer: 'Released as 0.2.77.', durationMs: 1, isAborted: false, turnId: 'turn-4', reason: 'answer', agentId: 'a1' })];
            case 47:
                _24.sent();
                return [4 /*yield*/, clock.advance(60000)
                    // Done, it stays among the cards, saying so, until the person dismisses it: only then is it under Done
                ];
            case 48:
                _24.sent();
                // Done, it stays among the cards, saying so, until the person dismisses it: only then is it under Done
                _10 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: /^◐ Delivered/ })];
                    }); }); })];
            case 49:
                // Done, it stays among the cards, saying so, until the person dismisses it: only then is it under Done
                _10.apply(void 0, [_24.sent()]).toBeDefined();
                _11 = expect;
                return [4 /*yield*/, isFinished()];
            case 50:
                _11.apply(void 0, [_24.sent()]).toBe(false);
                return [4 /*yield*/, pressed(list, 'dismiss-a1')];
            case 51:
                _24.sent();
                return [4 /*yield*/, clock.advance(2100)];
            case 52:
                _24.sent();
                _12 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, isFinished()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })];
            case 53:
                _12.apply(void 0, [_24.sent()]).toBe(true);
                return [4 /*yield*/, Promise.all([list.unmount(), bar.unmount()])];
            case 54:
                _24.sent();
                return [2 /*return*/];
        }
    });
}); });
test('once the person has answered, by a button or in their own words, the question folds at once to one grey row on the card with one grey line of the answer under it, which stay and open Details, where both are whole; a press holds the rows the question took for a moment; the same ask asked again comes back fresh, in the panel and the chat: the 14 Nov "I would say maybe stop it" to "Should I stop the depth job?", the 19 Nov "no need to keep showing the question", and the 29 Nov "the question should still remain, so I know what I\'ve answered to and what my answer was"', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, appended, logged, clock, opened, list, bar, ASK, DETAILS, inputs, labels, WHOLE, relays, _b, _c, REPLY, box, _d, _e, _f, said, _g, _h, _j, details, _k, _l, toChat, _m, _o, _p, _q, _r, again, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, pressedThere, _2, _3, _4, _5, keptThere, _6, _7, _8, _9, _10, _11, _12, _13, _14, _15, _16, _17, _18;
    var _19, _20;
    var _this = this;
    var _21, _22, _23, _24, _25, _26, _27, _28, _29, _30, _31, _32;
    return __generator(this, function (_33) {
        switch (_33.label) {
            case 0:
                _a = world(on), appended = _a.appended, logged = _a.logged, clock = _a.clock, opened = _a.opened;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _33.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'why the M4 is stuck', wait: false, origin: composer })];
            case 2:
                _33.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Why the M4 is stuck', prompt: 'why the M4 is stuck' }))];
            case 3:
                _33.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _33.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 5:
                bar = _33.sent();
                ASK = 'Should I stop the depth job on your other Mac?';
                DETAILS = 'Your other Mac is using 42 of its 44 GB of swap.';
                inputs = function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _a = [[]];
                            return [4 /*yield*/, list.findAll({ type: 'Input' })];
                        case 1:
                            _b = [__spreadArray.apply(void 0, _a.concat([(_c.sent()), true]))];
                            return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                        case 2: return [2 /*return*/, __spreadArray.apply(void 0, _b.concat([(_c.sent()), true]))];
                    }
                }); }); };
                labels = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    return [2 /*return*/, askButtons(list, 'a1')];
                }); }); };
                WHOLE = ['Stop it', 'Leave it running', 'Answer in words'];
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: ASK, details: DETAILS, choices: ['Stop it', 'Leave it running'] })];
            case 6:
                _33.sent();
                relays = function () { return appended.filter(function (line) { return line.startsWith('undefined: In the background task') && line.includes(ASK); }).length; };
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, relays() || undefined];
                    }); }); })];
            case 7:
                _b.apply(void 0, [_33.sent()]).toBe(1);
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labels()];
                            case 1: return [2 /*return*/, ((_a.sent()).length === WHOLE.length ? labels() : undefined)];
                        }
                    }); }); })];
            case 8:
                _c.apply(void 0, [_33.sent()]).toEqual(WHOLE);
                REPLY = 'I would say maybe stop it and then tell it to release it, once the swap is under 10 GB';
                return [4 /*yield*/, inWords(list, bar, 'a1', REPLY)];
            case 9:
                box = _33.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('maybe stop it'); })];
                    }); }); })];
            case 10:
                _d.apply(void 0, [_33.sent()]).toBeDefined();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: ASK })];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.dimColor) ? true : undefined)];
                        }
                    }); }); })];
            case 11:
                _e.apply(void 0, [_33.sent()]).toBe(true);
                _f = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: DETAILS })];
            case 12:
                _f.apply(void 0, [_33.sent()]).toBeUndefined();
                return [4 /*yield*/, list.find({ type: 'Text', text: /^✓ You answered “I would say maybe stop it/ })];
            case 13:
                said = _33.sent();
                expect([said === null || said === void 0 ? void 0 : said.text, said === null || said === void 0 ? void 0 : said.props.dimColor, said === null || said === void 0 ? void 0 : said.props.wrap]).toEqual(['✓ You answered “I would say maybe stop it and then tell it to release it, …”', true, 'truncate-end']);
                _g = expect;
                return [4 /*yield*/, labels()];
            case 14:
                _g.apply(void 0, [_33.sent()]).toEqual([]);
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, inputs()];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? undefined : true)];
                        }
                    }); }); })];
            case 15:
                _h.apply(void 0, [_33.sent()]).toBe(true);
                return [4 /*yield*/, pressed(list, 'answered-a1')];
            case 16:
                _33.sent();
                _j = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, opened.includes('work-a1') || undefined];
                    }); }); })];
            case 17:
                _j.apply(void 0, [_33.sent()]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: 'desktop' }))];
            case 18:
                details = _33.sent();
                _k = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, details.find({ type: 'Text', text: ASK })];
                    }); }); })];
            case 19:
                _k.apply(void 0, [(_21 = (_33.sent())) === null || _21 === void 0 ? void 0 : _21.props.color]).toBe(PURPLE);
                _l = expect;
                return [4 /*yield*/, details.find({ type: 'Text', text: "\u2713 You answered \u201C".concat(REPLY, "\u201D") })];
            case 20:
                _l.apply(void 0, [_33.sent()]).toBeDefined();
                return [4 /*yield*/, details.unmount()
                    // The chat's model is told it acts on the reply, not that it still asks; the person, who replied on the card, is not shown it
                ];
            case 21:
                _33.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('undefined: ✓ The person replied to "Why the M4 is stuck"'); })];
                    }); }); })];
            case 22:
                toChat = (_22 = (_33.sent())) !== null && _22 !== void 0 ? _22 : '';
                expect(toChat).toContain('will ask again if it still needs the person');
                expect(toChat).not.toContain('It still asks');
                expect(logged.filter(function (line) { return line.startsWith('✓'); })).toEqual([]);
                // The work asks the same again: amber, its answers and an empty box back, and the chat shown it afresh
                return [4 /*yield*/, clock.advance(1000)];
            case 23:
                // The work asks the same again: amber, its answers and an empty box back, and the chat shown it afresh
                _33.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a1', text: ASK, details: DETAILS, choices: ['Stop it', 'Leave it running'] })];
            case 24:
                _33.sent();
                _m = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: ASK })];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.color) === '#E5A50A' ? true : undefined)];
                        }
                    }); }); })];
            case 25:
                _m.apply(void 0, [_33.sent()]).toBe(true);
                _o = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labels()];
                            case 1: return [2 /*return*/, ((_a.sent()).length === WHOLE.length ? labels() : undefined)];
                        }
                    }); }); })];
            case 26:
                _o.apply(void 0, [_33.sent()]).toEqual(WHOLE);
                _p = expect;
                return [4 /*yield*/, inputs()];
            case 27:
                _p.apply(void 0, [_33.sent()]).toEqual([]);
                _r = (_q = list).press;
                _19 = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 28: return [4 /*yield*/, _r.apply(_q, [(_19.key = (_24 = (_23 = (_33.sent()).find(function (b) { return b.props.label === 'Answer in words'; })) === null || _23 === void 0 ? void 0 : _23.key) !== null && _24 !== void 0 ? _24 : '', _19)])];
            case 29:
                _33.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, inputs()];
                            case 1: return [2 /*return*/, (_a.sent())[0]];
                        }
                    }); }); })];
            case 30:
                again = _33.sent();
                expect((_25 = again === null || again === void 0 ? void 0 : again.props.value) !== null && _25 !== void 0 ? _25 : '').toBe('');
                expect(again === null || again === void 0 ? void 0 : again.key).not.toBe(box === null || box === void 0 ? void 0 : box.key);
                _s = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^✓ You answered/ })];
            case 31:
                _s.apply(void 0, [_33.sent()]).toBeUndefined();
                _t = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (relays() === 2 ? true : undefined)];
                    }); }); })];
            case 32:
                _t.apply(void 0, [_33.sent()]).toBe(true);
                _v = (_u = list).press;
                _20 = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 33: 
            // A button pressed: nothing left to press or type. The question, grey, and its grey line stand where the block stood, and the card
            // closes up under it at once, with no space held
            return [4 /*yield*/, _v.apply(_u, [(_20.key = (_27 = (_26 = (_33.sent()).find(function (b) { return b.props.label === 'Stop it'; })) === null || _26 === void 0 ? void 0 : _26.key) !== null && _27 !== void 0 ? _27 : '', _20)])];
            case 34:
                // A button pressed: nothing left to press or type. The question, grey, and its grey line stand where the block stood, and the card
                // closes up under it at once, with no space held
                _33.sent();
                _w = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('"Stop it"'); })];
                    }); }); })];
            case 35:
                _w.apply(void 0, [_33.sent()]).toBeDefined();
                _x = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: ASK })];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.dimColor) ? true : undefined)];
                        }
                    }); }); })];
            case 36:
                _x.apply(void 0, [_33.sent()]).toBe(true);
                _y = expect;
                return [4 /*yield*/, labels()];
            case 37:
                _y.apply(void 0, [_33.sent()]).toEqual([]);
                _z = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, inputs()];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? undefined : true)];
                        }
                    }); }); })];
            case 38:
                _z.apply(void 0, [_33.sent()]).toBe(true);
                _0 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You answered “Stop it”' })];
                    }); }); })];
            case 39:
                _0.apply(void 0, [(_28 = (_33.sent())) === null || _28 === void 0 ? void 0 : _28.props.dimColor]).toBe(true);
                _1 = expect;
                return [4 /*yield*/, emptySpace(list, 50)];
            case 40:
                _1.apply(void 0, [_33.sent()]).toEqual([]);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: 'desktop' }))];
            case 41:
                pressedThere = _33.sent();
                _2 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, pressedThere.find({ type: 'Text', text: ASK })];
                    }); }); })];
            case 42:
                _2.apply(void 0, [_33.sent()]).toBeDefined();
                _3 = expect;
                return [4 /*yield*/, pressedThere.find({ type: 'Markdown', text: DETAILS })];
            case 43:
                _3.apply(void 0, [_33.sent()]).toBeDefined();
                return [4 /*yield*/, pressedThere.unmount()
                    // Long after the minute the answer was said for, both rows are still on the card, and Details still has the question, what it
                    // was about and the answer whole
                ];
            case 44:
                _33.sent();
                // Long after the minute the answer was said for, both rows are still on the card, and Details still has the question, what it
                // was about and the answer whole
                return [4 /*yield*/, clock.advance(10 * 60000)];
            case 45:
                // Long after the minute the answer was said for, both rows are still on the card, and Details still has the question, what it
                // was about and the answer whole
                _33.sent();
                _4 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: ASK })];
                    }); }); })];
            case 46:
                _4.apply(void 0, [(_29 = (_33.sent())) === null || _29 === void 0 ? void 0 : _29.props]).toMatchObject({ dimColor: true, wrap: 'truncate-end' });
                _5 = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: '✓ You answered “Stop it”' })];
            case 47:
                _5.apply(void 0, [(_30 = (_33.sent())) === null || _30 === void 0 ? void 0 : _30.props.dimColor]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: 'desktop' }))];
            case 48:
                keptThere = _33.sent();
                _6 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, keptThere.find({ type: 'Text', text: ASK })];
                    }); }); })];
            case 49:
                _6.apply(void 0, [(_31 = (_33.sent())) === null || _31 === void 0 ? void 0 : _31.props.bold]).toBe(true);
                _7 = expect;
                _8 = Boolean;
                return [4 /*yield*/, keptThere.find({ type: 'Markdown', text: DETAILS })];
            case 50:
                _9 = [_8.apply(void 0, [_33.sent()])];
                _10 = Boolean;
                return [4 /*yield*/, keptThere.find({ type: 'Text', text: '✓ You answered “Stop it”' })];
            case 51:
                _7.apply(void 0, [_9.concat([_10.apply(void 0, [_33.sent()])])]).toEqual([true, true]);
                return [4 /*yield*/, keptThere.unmount()
                    // Typed in the chat and passed on by it, the same: purple, nothing to press or type; asked again, shown in the chat afresh
                ];
            case 52:
                _33.sent();
                // Typed in the chat and passed on by it, the same: purple, nothing to press or type; asked again, shown in the chat afresh
                return [4 /*yield*/, clock.advance(1000)];
            case 53:
                // Typed in the chat and passed on by it, the same: purple, nothing to press or type; asked again, shown in the chat afresh
                _33.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k3', agentId: 'a1', text: ASK, details: DETAILS, choices: ['Stop it', 'Leave it running'] })];
            case 54:
                _33.sent();
                _11 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (relays() === 3 ? true : undefined)];
                    }); }); })];
            case 55:
                _11.apply(void 0, [_33.sent()]).toBe(true);
                return [4 /*yield*/, $.prompt.submit({ text: 'Show me the swap first', wait: false, origin: composer })];
            case 56:
                _33.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'SendMessage', tool_use_id: 't1', to: 'a1', message: 'Their reply: “Show me the swap first”' })];
            case 57:
                _33.sent();
                _12 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You answered “Show me the swap first”' })];
                    }); }); })];
            case 58:
                _12.apply(void 0, [_33.sent()]).toBeDefined();
                _13 = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: ASK })];
            case 59:
                _13.apply(void 0, [(_32 = (_33.sent())) === null || _32 === void 0 ? void 0 : _32.props.dimColor]).toBe(true);
                _14 = expect;
                return [4 /*yield*/, labels()];
            case 60:
                _14.apply(void 0, [_33.sent()]).toEqual([]);
                _15 = expect;
                return [4 /*yield*/, inputs()];
            case 61:
                _15.apply(void 0, [_33.sent()]).toEqual([]);
                return [4 /*yield*/, clock.advance(1000)];
            case 62:
                _33.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k4', agentId: 'a1', text: ASK, details: DETAILS, choices: ['Stop it', 'Leave it running'] })];
            case 63:
                _33.sent();
                _16 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (relays() === 4 ? true : undefined)];
                    }); }); })];
            case 64:
                _16.apply(void 0, [_33.sent()]).toBe(true);
                _17 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labels()];
                            case 1: return [2 /*return*/, ((_a.sent()).length === WHOLE.length ? labels() : undefined)];
                        }
                    }); }); })];
            case 65:
                _17.apply(void 0, [_33.sent()]).toEqual(WHOLE);
                _18 = expect;
                return [4 /*yield*/, inputs()];
            case 66:
                _18.apply(void 0, [_33.sent()]).toEqual([]);
                return [4 /*yield*/, Promise.all([list.unmount(), bar.unmount()])];
            case 67:
                _33.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a button answer pressed by mistake is taken back from its card while the card says it: the question comes back with its buttons, the work is told not to act on it, and the next press answers; gone once the work asks again: the 16 Nov press that landed on an answer while reaching for the picture', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, appended, clock, list, ASK, labels, press, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, stale, _o, _p, _q;
    var _this = this;
    var _r, _s, _t;
    return __generator(this, function (_u) {
        switch (_u.label) {
            case 0:
                _a = world(on), appended = _a.appended, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _u.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Make the banner', prompt: 'banner' }))];
            case 2:
                _u.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 3:
                list = _u.sent();
                ASK = 'Use banner 5 on your page?';
                labels = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (b) { return String(b.props.label); })];
                    }
                }); }); };
                press = function (label) { return __awaiter(_this, void 0, void 0, function () {
                    var _a, _b;
                    var _c;
                    var _d, _e;
                    return __generator(this, function (_f) {
                        switch (_f.label) {
                            case 0:
                                _b = (_a = list).press;
                                _c = {};
                                return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, _b.apply(_a, [(_c.key = (_e = (_d = (_f.sent()).find(function (b) { return String(b.props.label) === label; })) === null || _d === void 0 ? void 0 : _d.key) !== null && _e !== void 0 ? _e : '', _c)])];
                        }
                    });
                }); };
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: ASK, choices: ['Use it', 'Keep banner 4'] })];
            case 4:
                _u.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labels()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Keep banner 4') ? true : undefined)];
                        }
                    }); }); })];
            case 5:
                _b.apply(void 0, [_u.sent()]).toBe(true);
                return [4 /*yield*/, press('Keep banner 4')];
            case 6:
                _u.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('"Keep banner 4"'); })];
                    }); }); })];
            case 7:
                _c.apply(void 0, [_u.sent()]).toBeDefined();
                // Beside the one grey line of what was pressed
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labels()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Take back') ? true : undefined)];
                        }
                    }); }); })];
            case 8:
                // Beside the one grey line of what was pressed
                _d.apply(void 0, [_u.sent()]).toBe(true);
                _e = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: '✓ You answered “Keep banner 4”' })];
            case 9:
                _e.apply(void 0, [_u.sent()]).toBeDefined();
                return [4 /*yield*/, press('Take back')];
            case 10:
                _u.sent();
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('took back their answer "Keep banner 4"'); })];
                    }); }); })];
            case 11:
                _f.apply(void 0, [_u.sent()]).toBeDefined();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labels()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Use it') ? true : undefined)];
                        }
                    }); }); })];
            case 12:
                _g.apply(void 0, [_u.sent()]).toBe(true);
                _h = expect;
                return [4 /*yield*/, labels()];
            case 13:
                _h.apply(void 0, [_u.sent()]).not.toContain('Take back');
                _j = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: ASK })];
            case 14:
                _j.apply(void 0, [(_r = (_u.sent())) === null || _r === void 0 ? void 0 : _r.props.color]).toBe(AMBER);
                _k = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^✓ You answered/ })];
            case 15:
                _k.apply(void 0, [_u.sent()]).toBeUndefined();
                // Answered again, it goes as any answer
                return [4 /*yield*/, press('Use it')];
            case 16:
                // Answered again, it goes as any answer
                _u.sent();
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('"Use it"'); })];
                    }); }); })];
            case 17:
                _l.apply(void 0, [_u.sent()]).toBeDefined();
                _m = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labels()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Take back') ? true : undefined)];
                        }
                    }); }); })];
            case 18:
                _m.apply(void 0, [_u.sent()]).toBe(true);
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 19:
                stale = (_t = (_s = (_u.sent()).find(function (b) { return String(b.props.label) === 'Take back'; })) === null || _s === void 0 ? void 0 : _s.key) !== null && _t !== void 0 ? _t : '';
                expect(stale).not.toBe('');
                return [4 /*yield*/, clock.advance(1000)];
            case 20:
                _u.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a1', text: 'Upload it now?', choices: ['Upload'] })];
            case 21:
                _u.sent();
                _o = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labels()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Upload') ? true : undefined)];
                        }
                    }); }); })];
            case 22:
                _o.apply(void 0, [_u.sent()]).toBe(true);
                _p = expect;
                return [4 /*yield*/, labels()];
            case 23:
                _p.apply(void 0, [_u.sent()]).not.toContain('Take back');
                return [4 /*yield*/, list.press({ key: stale }).catch(function () { return undefined; })];
            case 24:
                _u.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 25:
                _u.sent();
                expect(appended.some(function (line) { return line.includes('took back their answer "Use it"'); })).toBe(false);
                _q = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Upload it now?' })];
            case 26:
                _q.apply(void 0, [_u.sent()]).toBeDefined();
                return [4 /*yield*/, list.unmount()];
            case 27:
                _u.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a task asks the person one thing at a time: its new question takes the place of its own earlier one still open, which it is told to ask again once this one is answered, and the chat hears the earlier one was taken back; a key box stays beside it, and an answer goes to the question shown: the 7 Dec card that asked "Am I signed in?" beside another question', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, appended, clock, list, bar, SANDBOX, CONSENT, DOMAIN, KEY, ask, texts, _b, second, _c, _d, _e, _f, _g, _h, box, _j, _k, _l, again, _m, _o;
    var _this = this;
    var _p;
    return __generator(this, function (_q) {
        switch (_q.label) {
            case 0:
                _a = world(on), appended = _a.appended, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _q.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'fix the security findings', wait: false, origin: composer })];
            case 2:
                _q.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Fix the security findings', prompt: 'fix the security findings' }))];
            case 3:
                _q.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _q.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 5:
                bar = _q.sent();
                SANDBOX = 'Release the sandbox lock?';
                CONSENT = 'Release the consent wording?';
                DOMAIN = 'Which domain gets the mail record first?';
                KEY = 'You paste a Cloudflare token for the mail record';
                ask = function (id, fields) { return $.tool.call(__assign({ tool: 'mcp__codopus__ask', tool_use_id: id, agentId: 'a1' }, fields)); };
                texts = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { return !one.props.dimColor; }).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); }).filter(function (one) { return [SANDBOX, CONSENT, KEY, DOMAIN].includes(one); })];
                    }
                }); }); };
                return [4 /*yield*/, ask('q1', { text: SANDBOX, details: 'Only this Mac reaches the sandbox.', choices: ['Release it'] })];
            case 6:
                _q.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes(SANDBOX) ? true : undefined)];
                        }
                    }); }); })];
            case 7:
                _b.apply(void 0, [_q.sent()]).toBe(true);
                return [4 /*yield*/, clock.advance(1000)];
            case 8:
                _q.sent();
                _c = String;
                return [4 /*yield*/, ask('q2', { text: CONSENT, details: 'The consent screen says what is kept.', choices: ['Release it', "Don't release"] })];
            case 9:
                second = _c.apply(void 0, [(_q.sent()).result]);
                expect(second).toContain("Your earlier question (\"".concat(SANDBOX, "\") is off your card: a task asks the person one thing at a time. Ask it again once this one is answered"));
                expect(second).not.toContain('open questions');
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1:
                                if (!(_b.sent()).includes(SANDBOX)) return [3 /*break*/, 2];
                                _a = undefined;
                                return [3 /*break*/, 4];
                            case 2: return [4 /*yield*/, texts()];
                            case 3:
                                _a = _b.sent();
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 10:
                _d.apply(void 0, [_q.sent()]).toEqual([CONSENT]);
                _e = expect;
                return [4 /*yield*/, askButtons(list, 'a1')];
            case 11:
                _e.apply(void 0, [_q.sent()]).toEqual(['Release it', "Don't release", 'Answer in words']);
                // The chat is told the first one was taken back, so it does not pass on an answer to it
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.includes('took back its question') && line.includes(SANDBOX); })];
                    }); }); })];
            case 12:
                // The chat is told the first one was taken back, so it does not pass on an answer to it
                _f.apply(void 0, [_q.sent()]).toBeDefined();
                // A key's box stays beside the question, and the next question takes the place of the one before
                return [4 /*yield*/, clock.advance(1000)];
            case 13:
                // A key's box stays beside the question, and the next question takes the place of the one before
                _q.sent();
                return [4 /*yield*/, ask('q3', { text: KEY, key: 'CLOUDFLARE_DNS_TOKEN', from: 'https://dash.cloudflare.com/profile/api-tokens' })];
            case 14:
                _q.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 15:
                _q.sent();
                return [4 /*yield*/, ask('q4', { text: DOMAIN })];
            case 16:
                _q.sent();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1:
                                if (!(_b.sent()).includes(CONSENT)) return [3 /*break*/, 2];
                                _a = undefined;
                                return [3 /*break*/, 4];
                            case 2: return [4 /*yield*/, texts()];
                            case 3:
                                _a = _b.sent();
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 17:
                _g.apply(void 0, [_q.sent()]).toEqual([KEY, DOMAIN]);
                _h = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 18:
                _h.apply(void 0, [(_q.sent()).some(function (one) { return one.props.label === 'Paste it'; })]).toBe(true);
                // An answer in words goes to the question shown (pressed once the card has stood still)
                return [4 /*yield*/, clock.advance(2000)];
            case 19:
                // An answer in words goes to the question shown (pressed once the card has stood still)
                _q.sent();
                return [4 /*yield*/, pressed(list, 'ask-a1-inbar')];
            case 20:
                _q.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith('band-a1-reply-answer-'); })];
                        }
                    }); }); })];
            case 21:
                box = _q.sent();
                _j = expect;
                return [4 /*yield*/, oneBox(bar)];
            case 22:
                _j.apply(void 0, [(_q.sent()).head]).toBe('↳ Your answer to “Fix the security findings”');
                return [4 /*yield*/, bar.input({ key: (_p = box === null || box === void 0 ? void 0 : box.key) !== null && _p !== void 0 ? _p : '', text: 'codopus.ai' })];
            case 23:
                _q.sent();
                _k = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('codopus.ai'); })];
                    }); }); })];
            case 24:
                _k.apply(void 0, [_q.sent()]).toContain("replied to your question (\"".concat(DOMAIN, "\")"));
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1:
                                if (!(_b.sent()).includes(DOMAIN)) return [3 /*break*/, 2];
                                _a = undefined;
                                return [3 /*break*/, 4];
                            case 2: return [4 /*yield*/, texts()];
                            case 3:
                                _a = _b.sent();
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 25:
                _l.apply(void 0, [_q.sent()]).toEqual([KEY]);
                // Asked again once that is answered, the earlier one is back, once, and the same question said again takes its own place
                return [4 /*yield*/, clock.advance(1000)];
            case 26:
                // Asked again once that is answered, the earlier one is back, once, and the same question said again takes its own place
                _q.sent();
                return [4 /*yield*/, ask('q5', { text: CONSENT, details: 'The consent screen says what is kept.', choices: ['Release it', "Don't release"] })];
            case 27:
                _q.sent();
                _m = String;
                return [4 /*yield*/, ask('q6', { text: CONSENT, details: 'The consent screen says what is kept.', choices: ['Release it', "Don't release"] })];
            case 28:
                again = _m.apply(void 0, [(_q.sent()).result]);
                expect(again).not.toContain('off your card');
                return [4 /*yield*/, clock.advance(1000)];
            case 29:
                _q.sent();
                _o = expect;
                return [4 /*yield*/, texts()];
            case 30:
                _o.apply(void 0, [(_q.sent()).filter(function (one) { return one === CONSENT; })]).toHaveLength(1);
                return [4 /*yield*/, Promise.all([list.unmount(), bar.unmount()])];
            case 31:
                _q.sent();
                return [2 /*return*/];
        }
    });
}); });
test('work acting on a reply in words to an ask it keeps open is purple, in the panel and the terminal, with no buttons, its question folded to the reply on the card and whole in Details and the terminal\'s band; stopped again it is amber with them: the 13 Nov "Explain to me the exact differences first." to "Release PR 54 to production?"', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var agents, _a, resumed, clock, ASK, isPurple, desk, details, edges, inTerminal, look, before, _b, _c, _d, acting, _e, _f, now, _i, _g, labels, _h, _j, held, _k, after, _l, _m, _o, _p, labels, _q, _r, _s, _t, _u, released, _v, _w, _x, _y, _z, _0, pane;
    var _1;
    var _this = this;
    var _2, _3;
    return __generator(this, function (_4) {
        switch (_4.label) {
            case 0:
                agents = {};
                _a = world(on, { agents: agents }), resumed = _a.resumed, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _4.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'clip wallet versus affiliate', wait: false, origin: composer })];
            case 2:
                _4.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Clipify affiliate versus clip wallet', prompt: 'clip wallet versus affiliate' }))];
            case 3:
                _4.sent();
                ASK = 'Release PR 54 to production?';
                isPurple = function (colour) { return /^#(8A63F0|6E3CFF)/i.test(String(colour)); };
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                desk = _4.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: 'desktop' }))
                    // The edge of the card beside its title, in each drawing: amber, purple or green
                ];
            case 5:
                details = _4.sent();
                edges = function (pane) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.findAll({ type: 'Box' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (b) { return b.props.backgroundColor; }).filter(function (c) { return c === AMBER || isPurple(c); })
                            // The terminal's panel and band are drawn afresh for each look, as a terminal draws them
                        ];
                    }
                }); }); };
                inTerminal = function (of, read) { return __awaiter(_this, void 0, void 0, function () {
                    var pane, got;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, of), { surface: 'terminal' }))];
                            case 1:
                                pane = _a.sent();
                                return [4 /*yield*/, read(pane)];
                            case 2:
                                got = _a.sent();
                                return [4 /*yield*/, pane.unmount()];
                            case 3:
                                _a.sent();
                                return [2 /*return*/, got];
                        }
                    });
                }); };
                look = function () { return __awaiter(_this, void 0, void 0, function () {
                    var _a;
                    var _b;
                    var _this = this;
                    var _c;
                    return __generator(this, function (_d) {
                        switch (_d.label) {
                            case 0:
                                _b = {};
                                return [4 /*yield*/, desk.find({ type: 'Text', text: ASK })];
                            case 1:
                                _b.desk = (_c = (_d.sent())) === null || _c === void 0 ? void 0 : _c.props.color;
                                return [4 /*yield*/, inTerminal(LIST, function (pane) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                                        switch (_b.label) {
                                            case 0: return [4 /*yield*/, pane.find({ type: 'Text', text: ASK })];
                                            case 1: return [2 /*return*/, (_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.color];
                                        }
                                    }); }); })];
                            case 2:
                                _b.term = _d.sent();
                                return [4 /*yield*/, inTerminal(BAND, function (pane) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                                        switch (_b.label) {
                                            case 0: return [4 /*yield*/, pane.findAll({ type: 'Text' })];
                                            case 1: return [2 /*return*/, (_a = (_b.sent()).find(function (t) { return t.text === ASK && t.props.color; })) === null || _a === void 0 ? void 0 : _a.props.color];
                                        }
                                    }); }); })];
                            case 3:
                                // The band's ask is a line of its own inside the line that names the work
                                _b.band = _d.sent();
                                return [4 /*yield*/, edges(desk)];
                            case 4:
                                _b.deskEdges = _d.sent();
                                return [4 /*yield*/, inTerminal(LIST, edges)];
                            case 5:
                                _b.termEdges = _d.sent();
                                return [4 /*yield*/, desk.findAll({ type: 'Button' })];
                            case 6:
                                _a = [_d.sent()];
                                return [4 /*yield*/, inTerminal(LIST, function (pane) { return pane.findAll({ type: 'Button' }); })];
                            case 7:
                                _a = _a.concat([_d.sent()]);
                                return [4 /*yield*/, inTerminal(BAND, function (pane) { return pane.findAll({ type: 'Button' }); })];
                            case 8:
                                _b.buttons = _a.concat([_d.sent()]).map(function (all) { return all.map(function (b) { return b.props.label; }); });
                                return [4 /*yield*/, details.find({ type: 'Text', text: ASK }).then(function (q) { return (!q ? 'none' : q.props.color === AMBER ? 'needs' : isPurple(q.props.color) ? 'acting' : 'other'); })];
                            case 9: return [2 /*return*/, (
                                // Its Details: the question's block in amber while it waits on the person, in purple while the work acts on their reply
                                _b.heading = _d.sent(),
                                    _b)];
                        }
                    });
                }); };
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: ASK, choices: ['Release it'] })
                    // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                ];
            case 6:
                _4.sent();
                // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: 'Release PR 54 to production? (Answers: Release it / Not now.)' })];
            case 7:
                // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                _4.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 'turn-1', reason: 'answer', agentId: 'a1' })];
            case 8:
                _4.sent();
                return [4 /*yield*/, clock.advance(60000)
                    // Before the reply: it waits on the person, amber everywhere
                ];
            case 9:
                _4.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () {
                        var l;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, look()];
                                case 1:
                                    l = _a.sent();
                                    return [2 /*return*/, l.desk === AMBER && l.term === AMBER && l.band === AMBER && l.heading === 'needs' && l.deskEdges.includes(AMBER) && l.termEdges.includes(AMBER) ? l : undefined];
                            }
                        });
                    }); })];
            case 10:
                before = _4.sent();
                _b = expect;
                if (!(before !== null && before !== void 0)) return [3 /*break*/, 11];
                _c = before;
                return [3 /*break*/, 13];
            case 11: return [4 /*yield*/, look()];
            case 12:
                _c = (_4.sent());
                _4.label = 13;
            case 13:
                _b.apply(void 0, [_c]).toMatchObject({ desk: AMBER, term: AMBER, band: AMBER, heading: 'needs' });
                // The reply in words, typed in the terminal's panel, where the bar above the prompt draws no field and the block has the one
                // field itself, with no Answer in words to press. It starts the work again: purple while it acts on it, its question still
                // there and nothing to press, in the panel, in Details, in the terminal's panel and in its band
                return [4 /*yield*/, inTerminal(LIST, function (pane) { return __awaiter(_this, void 0, void 0, function () {
                        var fields, _a;
                        var _b, _c;
                        return __generator(this, function (_d) {
                            switch (_d.label) {
                                case 0: return [4 /*yield*/, pane.findAll({ type: 'Input' })];
                                case 1:
                                    fields = (_d.sent()).filter(function (one) { var _a; return /^ask-a1-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); });
                                    expect(fields.map(function (one) { return [one.props.placeholder, one.props.rows]; })).toEqual([['Answer in words', undefined]]);
                                    _a = expect;
                                    return [4 /*yield*/, askButtons(pane, 'a1')];
                                case 2:
                                    _a.apply(void 0, [_d.sent()]).toEqual(['Release it']);
                                    return [4 /*yield*/, pane.input({ key: (_c = (_b = fields[0]) === null || _b === void 0 ? void 0 : _b.key) !== null && _c !== void 0 ? _c : '', text: 'Explain to me the exact differences first.' })];
                                case 3:
                                    _d.sent();
                                    return [2 /*return*/];
                            }
                        });
                    }); })];
            case 14:
                // The reply in words, typed in the terminal's panel, where the bar above the prompt draws no field and the block has the one
                // field itself, with no Answer in words to press. It starts the work again: purple while it acts on it, its question still
                // there and nothing to press, in the panel, in Details, in the terminal's panel and in its band
                _4.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a1: ') && line.includes('Explain to me the exact differences first.'); })];
                    }); }); })];
            case 15:
                _d.apply(void 0, [_4.sent()]).toBeDefined();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () {
                        var l;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, look()];
                                case 1:
                                    l = _a.sent();
                                    return [2 /*return*/, l.desk === undefined && l.term === undefined && isPurple(l.band) && l.heading === 'acting' && l.deskEdges.some(isPurple) ? l : undefined];
                            }
                        });
                    }); })];
            case 16:
                acting = _4.sent();
                _e = expect;
                if (!(acting !== null && acting !== void 0)) return [3 /*break*/, 17];
                _f = acting;
                return [3 /*break*/, 19];
            case 17: return [4 /*yield*/, look()];
            case 18:
                _f = (_4.sent());
                _4.label = 19;
            case 19:
                _e.apply(void 0, [_f]).toMatchObject({ desk: undefined, term: undefined, heading: 'acting' });
                return [4 /*yield*/, look()];
            case 20:
                now = _4.sent();
                expect(now.deskEdges.filter(function (c) { return c === AMBER; })).toEqual([]);
                expect(now.termEdges.filter(function (c) { return c === AMBER; })).toEqual([]);
                expect(now.deskEdges.some(isPurple)).toBe(true);
                expect(now.termEdges.some(isPurple)).toBe(true);
                for (_i = 0, _g = now.buttons; _i < _g.length; _i++) {
                    labels = _g[_i];
                    expect(labels.filter(function (label) { return label === 'Release it' || label === 'Answer in words'; })).toEqual([]);
                }
                _h = expect;
                return [4 /*yield*/, details.findAll({ type: 'Button' })];
            case 21:
                _h.apply(void 0, [(_4.sent()).some(function (b) { return b.props.label === 'Release it'; })]).toBe(false);
                // (nothing to type for the question: the box at the bottom of Details is the task's own message box)
                _j = expect;
                return [4 /*yield*/, details.findAll({ type: 'Input' })];
            case 22:
                // (nothing to type for the question: the box at the bottom of Details is the task's own message box)
                _j.apply(void 0, [(_4.sent()).some(function (one) { var _a, _b; return /-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : '') && !/^details-.*-reply-change-/.test((_b = one.key) !== null && _b !== void 0 ? _b : ''); })]).toBe(false);
                // Its turn ends while a command it started in the background still runs, the engine listing it as running: it has not stopped,
                // and stays purple
                agents.a1 = 'running';
                return [4 /*yield*/, $.turn.complete({ answer: 'Writing up the differences.', durationMs: 1, isAborted: false, turnId: 'turn-2a', reason: 'answer', agentId: 'a1' })];
            case 23:
                _4.sent();
                return [4 /*yield*/, clock.advance(20000)];
            case 24:
                _4.sent();
                return [4 /*yield*/, look()];
            case 25:
                held = _4.sent();
                expect([held.desk, held.term, isPurple(held.band), held.heading]).toEqual([undefined, undefined, true, 'acting']);
                agents.a1 = 'completed';
                // The header counts it as running, not as needing the person
                _k = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: /^1 (task )?working/ })];
            case 26:
                // The header counts it as running, not as needing the person
                _k.apply(void 0, [_4.sent()]).toBeDefined();
                // It stops again with the ask still open, the engine listing it as running for a moment as its turn ends: amber again a moment
                // later, once the engine lists its run as over
                agents.a1 = 'running';
                return [4 /*yield*/, $.turn.complete({ answer: 'Release PR 54 to production? (Answer: Release it.) The differences are…', durationMs: 1, isAborted: false, turnId: 'turn-2', reason: 'answer', agentId: 'a1' })
                    // Listed as idle after, as the engine lists some ended work
                ];
            case 27:
                _4.sent();
                // Listed as idle after, as the engine lists some ended work
                agents.a1 = 'idle';
                return [4 /*yield*/, clock.advance(2000)];
            case 28:
                _4.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () {
                        var l;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, look()];
                                case 1:
                                    l = _a.sent();
                                    return [2 /*return*/, l.desk === AMBER && l.term === AMBER && l.band === AMBER && l.heading === 'needs' && !l.deskEdges.some(isPurple) && !l.termEdges.some(isPurple) ? l : undefined];
                            }
                        });
                    }); })];
            case 29:
                after = _4.sent();
                _l = expect;
                if (!(after !== null && after !== void 0)) return [3 /*break*/, 30];
                _m = after;
                return [3 /*break*/, 32];
            case 30: return [4 /*yield*/, look()];
            case 31:
                _m = (_4.sent());
                _4.label = 32;
            case 32:
                _l.apply(void 0, [_m]).toMatchObject({ desk: AMBER, term: AMBER, band: AMBER, heading: 'needs' });
                _o = 0;
                return [4 /*yield*/, look()];
            case 33:
                _p = (_4.sent()).buttons;
                _4.label = 34;
            case 34:
                if (!(_o < _p.length)) return [3 /*break*/, 36];
                labels = _p[_o];
                expect(labels).toEqual(expect.arrayContaining(['Release it']));
                _4.label = 35;
            case 35:
                _o++;
                return [3 /*break*/, 34];
            case 36:
                _q = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: /^1 waiting/ })];
            case 37:
                _q.apply(void 0, [_4.sent()]).toBeDefined();
                _s = (_r = desk).press;
                _1 = {};
                return [4 /*yield*/, desk.findAll({ type: 'Button' })];
            case 38: 
            // Release it pressed goes back to the work and the ask goes; the card is at work on it, purple, until the work is done
            return [4 /*yield*/, _s.apply(_r, [(_1.key = (_3 = (_2 = (_4.sent()).find(function (b) { return b.props.label === 'Release it'; })) === null || _2 === void 0 ? void 0 : _2.key) !== null && _3 !== void 0 ? _3 : '', _1)])];
            case 39:
                // Release it pressed goes back to the work and the ask goes; the card is at work on it, purple, until the work is done
                _4.sent();
                _t = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a1: ') && line.includes('pressed "Release it"'); })];
                    }); }); })];
            case 40:
                _t.apply(void 0, [_4.sent()]).toBeDefined();
                _u = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, desk.find({ type: 'Text', text: ASK })];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.dimColor) ? true : undefined)];
                        }
                    }); }); })];
            case 41:
                _u.apply(void 0, [_4.sent()]).toBe(true);
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () {
                        var l;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, look()];
                                case 1:
                                    l = _a.sent();
                                    return [2 /*return*/, l.deskEdges.some(isPurple) && !l.deskEdges.includes(AMBER) && l.termEdges.some(isPurple) && !l.termEdges.includes(AMBER) ? l : undefined];
                            }
                        });
                    }); })];
            case 42:
                released = _4.sent();
                _v = expect;
                if (!(released !== null && released !== void 0)) return [3 /*break*/, 43];
                _w = released;
                return [3 /*break*/, 45];
            case 43: return [4 /*yield*/, look()];
            case 44:
                _w = (_4.sent());
                _4.label = 45;
            case 45:
                _v.apply(void 0, [_w]).toMatchObject({ desk: undefined });
                // (Details keeps the question just answered, with the answer under it, in neither amber nor purple)
                expect(released === null || released === void 0 ? void 0 : released.heading).toBe('other');
                // Releasing in the background, its turn ends with the engine still holding it: at work, purple, until it is done
                agents.a1 = 'running';
                return [4 /*yield*/, $.turn.complete({ answer: 'Releasing in the background.', durationMs: 1, isAborted: false, turnId: 'turn-3a', reason: 'answer', agentId: 'a1' })];
            case 46:
                _4.sent();
                return [4 /*yield*/, clock.advance(20000)];
            case 47:
                _4.sent();
                _x = expect;
                return [4 /*yield*/, edges(desk)];
            case 48:
                _x.apply(void 0, [(_4.sent()).some(isPurple)]).toBe(true);
                agents.a1 = 'completed';
                return [4 /*yield*/, $.turn.complete({ answer: 'Released PR 54.', durationMs: 1, isAborted: false, turnId: 'turn-3', reason: 'answer', agentId: 'a1' })];
            case 49:
                _4.sent();
                return [4 /*yield*/, clock.advance(60000)];
            case 50:
                _4.sent();
                _y = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, edges(desk)];
                            case 1: return [2 /*return*/, ((_a.sent()).some(isPurple) ? undefined : true)];
                        }
                    }); }); })];
            case 51:
                _y.apply(void 0, [_4.sent()]).toBe(true);
                _z = 0, _0 = [desk, details];
                _4.label = 52;
            case 52:
                if (!(_z < _0.length)) return [3 /*break*/, 55];
                pane = _0[_z];
                return [4 /*yield*/, pane.unmount()];
            case 53:
                _4.sent();
                _4.label = 54;
            case 54:
                _z++;
                return [3 /*break*/, 52];
            case 55: return [2 /*return*/];
        }
    });
}); });
test('every ask also shows in the chat as the mod\'s notice, never as the person\'s message, with its answers and pictures; an answer typed there reaches the work and the card stops asking; a question with buttons and no picture is drawn as one, opened once, once Config turns it on', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var made, svgs, _a, appended, submitted, logged, files, clock, shown, list, asked, relay, _b, _c, _d, pushed, drawn, _i, _e, words, _f, _g, _h, _j, _k;
    var _l;
    var _this = this;
    var _m, _o, _p, _q, _r;
    return __generator(this, function (_s) {
        switch (_s.label) {
            case 0:
                made = [];
                svgs = [];
                _a = world(on, { sips: function (argv) { var _a; return (argv[1] === '-s' && argv[3] === 'png' && String(argv[4]).endsWith('.svg') ? (made.push(String(argv.at(-1))), svgs.push((_a = files.get(String(argv[4]))) !== null && _a !== void 0 ? _a : ''), files.set(String(argv.at(-1)), 'png'), '') : undefined); } }), appended = _a.appended, submitted = _a.submitted, logged = _a.logged, files = _a.files, clock = _a.clock, shown = _a.shown;
                files.set('/w/shots/a.png', 'png');
                files.set('/w/shots/b.png', 'png');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _s.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'redraw the logo', wait: false, origin: composer })];
            case 2:
                _s.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Redraw the logo', prompt: 'redraw the logo' }))];
            case 3:
                _s.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _s.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Which logo do you want?', choices: ['A', 'B'], pictures: ['/w/shots/a.png', '/w/shots/b.png', '/w/shots/gone.png', 'rel.png'] })];
            case 5:
                asked = _s.sent();
                expect(String(asked.result)).toContain('shown in the chat as a notice from the panel');
                expect(String(asked.result)).toContain('Its 2 pictures are drawn small on the card');
                expect(String(asked.result)).toContain('2 of the pictures given are no picture file found here');
                // The chat shows nothing of the ask, which is on its card, and never a prompt in the person's place (18 Nov: a line in the chat
                // for every ask was among "these fucking shits within the chat"); its model reads the ask, and how to pass an answer on, in a row
                // the person does not see
                return [4 /*yield*/, clock.advance(10)];
            case 6:
                // The chat shows nothing of the ask, which is on its card, and never a prompt in the person's place (18 Nov: a line in the chat
                // for every ask was among "these fucking shits within the chat"); its model reads the ask, and how to pass an answer on, in a row
                // the person does not see
                _s.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('undefined: In the background task "Redraw the logo", Claude asked the person'); })];
                    }); }); })];
            case 7:
                relay = (_m = (_s.sent())) !== null && _m !== void 0 ? _m : '';
                expect(submitted.some(function (line) { return line.includes('Which logo do you want?'); })).toBe(false);
                expect(logged.some(function (line) { return line.includes('Which logo do you want?'); })).toBe(false);
                expect(relay).toContain('Which logo do you want? (buttons: A · B; pictures: /w/shots/a.png, /w/shots/b.png)');
                expect(relay).toContain('do not pass it on');
                expect(relay).toContain('never remind the person of it in a later reply');
                expect(relay).toContain('SendUserFile');
                // Pictures sent as "proactive" did not show in the chat; "normal" ones did
                expect(relay).toContain('status "normal"');
                expect(relay).not.toContain('proactive');
                expect(relay).toContain('SendMessage to "a1"');
                // The same ask said again is not sent again
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a1', text: 'Which logo do you want?', choices: ['A', 'B'], pictures: ['/w/shots/a.png', '/w/shots/b.png'] })];
            case 8:
                // The same ask said again is not sent again
                _s.sent();
                return [4 /*yield*/, clock.advance(10)];
            case 9:
                _s.sent();
                expect(appended.filter(function (line) { return line.includes('Claude asked the person') && line.includes('Which logo do you want?'); })).toHaveLength(1);
                // The person answers in the chat, which passes their words on: the card stops asking, the work is told it is the answer
                return [4 /*yield*/, $.prompt.submit({ text: 'B, but make it bluer', wait: false, origin: composer })];
            case 10:
                // The person answers in the chat, which passes their words on: the card stops asking, the work is told it is the answer
                _s.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'SendMessage', tool_use_id: 't1', to: 'a1', message: 'Their answer: “B, but make it bluer”' })];
            case 11:
                _s.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: 'Which logo do you want?' })];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.dimColor) ? true : undefined)];
                        }
                    }); }); })];
            case 12:
                _b.apply(void 0, [_s.sent()]).toBe(true);
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes("the person's own reply, typed by them in the chat, to your question: \"Which logo do you want?\""); })];
                    }); }); })];
            case 13:
                _c.apply(void 0, [_s.sent()]).toBeDefined();
                expect(appended.some(function (line) { return line.includes('Decide which of three it is'); })).toBe(false);
                // A press on the card no longer counts for that ask
                _d = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 14:
                // A press on the card no longer counts for that ask
                _d.apply(void 0, [(_s.sent()).find(function (b) { return b.props.label === 'B'; })]).toBeUndefined();
                // A question with buttons and no picture of its own: Codopus draws it, the question and each button, as one picture, opens it on
                // the person's screen, and keeps it with the question, so the card and the chat show it (24 Nov). The given pictures above were
                // the question's own: none was drawn for it
                expect(made).toEqual([]);
                // (off as it comes: on once the person turns it on in Config)
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2b', agentId: 'a1', text: 'May I push it now?', choices: ['Push', 'Wait'] })];
            case 15:
                // (off as it comes: on once the person turns it on in Config)
                _s.sent();
                expect(made).toEqual([]);
                ownSet(files, 'config.json', JSON.stringify({ askPictures: true }));
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k3', agentId: 'a1', text: 'May I push it?', details: 'What goes out: the bluer logo.\n- Push: it goes to main now\n- Wait: it stays on its branch', choices: ['Push', 'Wait'] })];
            case 16:
                pushed = _s.sent();
                expect(made).toHaveLength(1);
                expect(made[0]).toMatch(new RegExp("^".concat(MEMORY, "/questions/a1-\\d+\\.png$")));
                drawn = (_o = svgs[0]) !== null && _o !== void 0 ? _o : '';
                for (_i = 0, _e = ['May I push it?', 'What goes out: the bluer logo.', 'Push', 'It goes to main now', 'Wait', 'It stays on its branch', 'Question · Redraw the logo']; _i < _e.length; _i++) {
                    words = _e[_i];
                    expect(drawn).toContain(">".concat(words, "<"));
                }
                expect(drawn).not.toContain('- Push:');
                expect(shown.filter(function (argv) { var _a; return argv.includes((_a = made[0]) !== null && _a !== void 0 ? _a : ''); })).toHaveLength(1);
                expect(String(pushed.result)).toContain('Codopus drew your question and its buttons as one picture');
                // An ask answered on the card, or withdrawn by the work, is told to the chat's model alone: the card shows it
                return [4 /*yield*/, clock.advance(10)];
            case 17:
                // An ask answered on the card, or withdrawn by the work, is told to the chat's model alone: the card shows it
                _s.sent();
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.some(function (line) { return line.includes('Claude asked the person') && line.includes('May I push it?'); }) || undefined];
                    }); }); })];
            case 18:
                _f.apply(void 0, [_s.sent()]).toBe(true);
                expect(appended.find(function (line) { return line.includes('Claude asked the person') && line.includes('May I push it?'); })).toContain("pictures: /repo/.claudopus-files".concat(((_p = made[0]) !== null && _p !== void 0 ? _p : '').slice(HOME.length)));
                // Asked again the same, it keeps its one picture: none is drawn or opened again
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k3b', agentId: 'a1', text: 'May I push it?', details: 'What goes out: the bluer logo.', choices: ['Push', 'Wait'] })];
            case 19:
                // Asked again the same, it keeps its one picture: none is drawn or opened again
                _s.sent();
                expect(made).toHaveLength(1);
                expect(shown.filter(function (argv) { var _a; return argv.includes((_a = made[0]) !== null && _a !== void 0 ? _a : ''); })).toHaveLength(1);
                _h = (_g = list).press;
                _l = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 20: return [4 /*yield*/, _h.apply(_g, [(_l.key = (_r = (_q = (_s.sent()).find(function (b) { return b.props.label === 'Push'; })) === null || _q === void 0 ? void 0 : _q.key) !== null && _r !== void 0 ? _r : '', _l)])];
            case 21:
                _s.sent();
                _j = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('undefined: ✓ The person answered "Redraw the logo" on its card: “Push”'); })];
                    }); }); })];
            case 22:
                _j.apply(void 0, [_s.sent()]).toBeDefined();
                expect(logged.some(function (line) { return line.startsWith('✓'); })).toBe(false);
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k4', agentId: 'a1', text: 'Sign in to Vercel.' })];
            case 23:
                _s.sent();
                return [4 /*yield*/, clock.advance(10)];
            case 24:
                _s.sent();
                _k = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.some(function (line) { return line.includes('Claude asked the person') && line.includes('Sign in to Vercel.'); }) || undefined];
                    }); }); })];
            case 25:
                _k.apply(void 0, [_s.sent()]).toBe(true);
                // A question with no buttons has no picture, nor does any once Config's Pictures of questions is off again
                expect(made).toHaveLength(1);
                ownSet(files, 'config.json', JSON.stringify({}));
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k4b', agentId: 'a1', text: 'Keep the old logo too?', choices: ['Keep it', 'Delete it'] })];
            case 26:
                _s.sent();
                expect(made).toHaveLength(1);
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k5', agentId: 'a1', text: '' })];
            case 27:
                _s.sent();
                expect(appended.some(function (line) { return line === 'undefined: Claude took back its question in "Redraw the logo" (Keep the old logo too?). You don\'t need to answer it.'; })).toBe(true);
                expect(logged.some(function (line) { return line.startsWith('Claude took back its question'); })).toBe(false);
                expect(submitted).toEqual([]);
                return [4 /*yield*/, list.unmount()];
            case 28:
                _s.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a task that needs a connector that is missing or needs signing in puts nothing on its card: it has the chat show the app\'s own Connect button, which only the person\'s press uses (28 Nov: a task gave Dima steps through Settings for Higgsfield, and "authenticate it" showed no button)', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, appended, clock, list, asked, _b, _c, _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                _a = world(on), appended = _a.appended, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _e.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'make the birthday video', wait: false, origin: composer })];
            case 2:
                _e.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Make the birthday video', prompt: 'make the birthday video' }))];
            case 3:
                _e.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _e.sent();
                _b = String;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Higgsfield is not connected. Can you connect it?', connector: 'Higgsfield https://mcp.higgsfield.ai/mcp' })];
            case 5:
                asked = _b.apply(void 0, [(_e.sent()).result]);
                expect(asked).toContain('Nothing is on your card');
                expect(asked).toContain("with to \"main\" and this message, exactly:\nThe task \"Make the birthday video\" needs the connector Higgsfield https://mcp.higgsfield.ai/mcp, which is not connected here or needs signing in. Show the person the app's own Connect button for it now, as your rules say, and write no steps for it. Once the person has connected it, tell that task with SendMessage to \"a1\".\n");
                expect(asked).toContain('never give them steps to connect it another way');
                return [4 /*yield*/, clock.advance(10)];
            case 6:
                _e.sent();
                _c = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Higgsfield is not connected. Can you connect it?' })];
            case 7:
                _c.apply(void 0, [_e.sent()]).toBeUndefined();
                _d = expect;
                return [4 /*yield*/, askButtons(list, 'a1')];
            case 8:
                _d.apply(void 0, [_e.sent()]).toEqual([]);
                expect(appended.some(function (line) { return line.includes('Higgsfield'); })).toBe(false);
                return [2 /*return*/];
        }
    });
}); });
test('an ask carries what it is about, whole, on the small card, in Details and in the chat: the 13 Nov "Release PR 54, with the exact differences as explained in the chat?" asked before its explanation arrived', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, appended, logged, clock, notified, list, away, _b, _i, _c, text, _d, _e, _f, _g, text, _h, _j, differences, asked, _k, big, _l, band, _m, relay, _o, _p, _q, _r, long, cutShort, _s, question, many, _t, _u, longRelay;
    var _v;
    var _this = this;
    var _w, _x, _y, _z;
    return __generator(this, function (_0) {
        switch (_0.label) {
            case 0:
                _a = world(on), appended = _a.appended, logged = _a.logged, clock = _a.clock, notified = _a.notified;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _0.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'fix the wallet', wait: false, origin: composer })];
            case 2:
                _0.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Fix the wallet', prompt: 'fix the wallet' }))];
            case 3:
                _0.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))
                    // What happened: the ask pointed at an explanation that reached the person only with the report, after the work ended. Now it is
                    // not shown at all: no card, no sound, no notice
                ];
            case 4:
                list = _0.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Release PR 54 to production, with the exact differences as explained in the chat?', choices: ['Release it'] })];
            case 5:
                away = _0.sent();
                expect(String(away.result)).toContain('Not shown: the question points at an explanation');
                _b = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /Release PR 54/ })];
            case 6:
                _b.apply(void 0, [_0.sent()]).toBeUndefined();
                expect(notified.some(function (line) { return line.includes('Release PR 54'); })).toBe(false);
                _i = 0, _c = ['Release it, as I explained?', 'Release it with the differences above?', 'Release it (see above)?', 'Release it, as described in my report?', 'Release it as agreed?', 'Release it, see above?'];
                _0.label = 7;
            case 7:
                if (!(_i < _c.length)) return [3 /*break*/, 10];
                text = _c[_i];
                _d = expect;
                _e = String;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: "k-".concat(text), agentId: 'a1', text: text, choices: ['Release it'] })];
            case 8:
                _d.apply(void 0, [_e.apply(void 0, [(_0.sent()).result])]).toContain('Not shown');
                _0.label = 9;
            case 9:
                _i++;
                return [3 /*break*/, 7];
            case 10:
                _f = 0, _g = ['Paste the code shown in your terminal.', 'Pick the logo shown in the pictures.', 'Should I post the summary in the chat?', 'Move the summary above the chart?', 'Add these numbers in the report?'];
                _0.label = 11;
            case 11:
                if (!(_f < _g.length)) return [3 /*break*/, 14];
                text = _g[_f];
                _h = expect;
                _j = String;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: "k-".concat(text), agentId: 'a1', text: text })];
            case 12:
                _h.apply(void 0, [_j.apply(void 0, [(_0.sent()).result])]).toContain('Shown on your card');
                _0.label = 13;
            case 13:
                _f++;
                return [3 /*break*/, 11];
            case 14:
                differences = '**Refunds**\n\n- Today: a refund blocks every payout.\n- After: it is taken off the balance.\n\n**Screens**\n\n- "Compensation credits" becomes "Referral earnings".';
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a1', text: 'Release PR 54 to production?', details: differences, choices: ['Release it'] })];
            case 15:
                asked = _0.sent();
                expect(String(asked.result)).toContain('what it is about under it');
                _k = expect;
                return [4 /*yield*/, list.find({ type: 'Markdown', text: differences })];
            case 16:
                _k.apply(void 0, [_0.sent()]).toBeDefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: 'desktop' }))];
            case 17:
                big = _0.sent();
                _l = expect;
                return [4 /*yield*/, big.find({ type: 'Markdown', text: differences })];
            case 18:
                _l.apply(void 0, [_0.sent()]).toBeDefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'terminal' }))];
            case 19:
                band = _0.sent();
                _m = expect;
                return [4 /*yield*/, band.find({ type: 'Text', text: /^The details are on its card · / })];
            case 20:
                _m.apply(void 0, [_0.sent()]).toBeDefined();
                return [4 /*yield*/, band.unmount()
                    // The chat shows nothing of it, as the card carries it; the row the chat's model reads carries it whole
                ];
            case 21:
                _0.sent();
                // The chat shows nothing of it, as the card carries it; the row the chat's model reads carries it whole
                return [4 /*yield*/, clock.advance(10)];
            case 22:
                // The chat shows nothing of it, as the card carries it; the row the chat's model reads carries it whole
                _0.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, __spreadArray([], appended, true).reverse().find(function (line) { return line.startsWith('undefined: In the background task "Fix the wallet", Claude asked the person') && line.includes('Release PR 54 to production?'); })];
                    }); }); })];
            case 23:
                relay = (_w = (_0.sent())) !== null && _w !== void 0 ? _w : '';
                expect(logged.some(function (line) { return line.includes('Release PR 54 to production?'); })).toBe(false);
                expect(relay).toContain("what it is about, which the person sees in full with it on the card: ".concat(differences));
                // The chat is told not to say it again: the person has just read it
                expect(relay).toContain('do not repeat what it is about');
                _p = (_o = list).press;
                _v = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 24: 
            // A pressed answer still matches the ask that carries details
            return [4 /*yield*/, _p.apply(_o, [(_v.key = (_y = (_x = (_0.sent()).find(function (b) { return b.props.label === 'Release it'; })) === null || _x === void 0 ? void 0 : _x.key) !== null && _y !== void 0 ? _y : '', _v)])];
            case 25:
                // A pressed answer still matches the ask that carries details
                _0.sent();
                _q = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('"Release it"') && line.includes('Release PR 54 to production?'); })];
                    }); }); })];
            case 26:
                _q.apply(void 0, [_0.sent()]).toBeDefined();
                _r = expect;
                return [4 /*yield*/, list.find({ type: 'Markdown', text: differences })];
            case 27:
                _r.apply(void 0, [_0.sent()]).toBeUndefined();
                long = "Release it? ".concat('The refund rule changes how a paid commission is taken back from the balance. '.repeat(6)).trim();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k3', agentId: 'a1', text: long, choices: ['Release it'] })];
            case 28:
                cutShort = _0.sent();
                expect(String(cutShort.result)).toContain('whole at the top of its details');
                _s = expect;
                return [4 /*yield*/, big.find({ type: 'Markdown', text: long })];
            case 29:
                _s.apply(void 0, [_0.sent()]).toBeDefined();
                return [4 /*yield*/, big.findAll({ type: 'Text' })];
            case 30:
                question = (_0.sent()).find(function (one) { return one.props.bold && String(one.text).startsWith('Release it? The refund rule'); });
                expect(question).toBeDefined();
                expect(String(question === null || question === void 0 ? void 0 : question.text).length).toBeLessThanOrEqual(302);
                expect(String(question === null || question === void 0 ? void 0 : question.text)).toMatch(/[a-z.] …$/);
                many = Array.from({ length: 120 }, function (_, n) { return "- Line ".concat(n + 1, " of what changes on the payout screens."); }).join('\n');
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k4', agentId: 'a1', text: 'Release the payout screens?', details: many, choices: ['Release it'] })];
            case 31:
                _0.sent();
                _t = expect;
                return [4 /*yield*/, big.find({ type: 'Markdown', text: many })];
            case 32:
                _t.apply(void 0, [_0.sent()]).toBeDefined();
                _u = expect;
                return [4 /*yield*/, list.find({ type: 'Markdown', text: many })];
            case 33:
                _u.apply(void 0, [_0.sent()]).toBeDefined();
                return [4 /*yield*/, clock.advance(10)];
            case 34:
                _0.sent();
                expect(logged.some(function (line) { return line.includes('Line 120 of what changes') || line.includes('Release the payout screens?'); })).toBe(false);
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, __spreadArray([], appended, true).reverse().find(function (line) { return line.includes('Release the payout screens?') && line.includes('asked the person'); })];
                    }); }); })];
            case 35:
                longRelay = (_z = (_0.sent())) !== null && _z !== void 0 ? _z : '';
                expect(longRelay).toContain('Line 120 of what changes');
                expect(longRelay).not.toContain('the rest is on the card');
                return [4 /*yield*/, big.unmount()];
            case 36:
                _0.sent();
                return [4 /*yield*/, list.unmount()];
            case 37:
                _0.sent();
                return [2 /*return*/];
        }
    });
}); });
test('an answer to ended work that cannot be started again is left in the chat as the mod\'s notice and a row its model reads, never in the person\'s place', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, submitted, logged, appended, list, _b, _c, _d, _e, _f;
    var _g;
    var _this = this;
    var _h, _j, _k;
    return __generator(this, function (_l) {
        switch (_l.label) {
            case 0:
                _a = world(on, { unresumable: new Set(['a1']) }), submitted = _a.submitted, logged = _a.logged, appended = _a.appended;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _l.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'pick a colour', wait: false, origin: composer })];
            case 2:
                _l.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Pick a colour', prompt: 'pick a colour' }))];
            case 3:
                _l.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _l.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Red or blue?', choices: ['Red', 'Blue'] })
                    // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                ];
            case 5:
                _l.sent();
                // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: 'Waiting on your colour.' })];
            case 6:
                // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                _l.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 'turn-1', reason: 'answer', agentId: 'a1' })];
            case 7:
                _l.sent();
                _c = (_b = list).press;
                _g = {};
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (b) { return b.props.label === 'Blue'; })];
                        }
                    }); }); })];
            case 8: return [4 /*yield*/, _c.apply(_b, [(_g.key = (_j = (_h = (_l.sent())) === null || _h === void 0 ? void 0 : _h.key) !== null && _j !== void 0 ? _j : '', _g)])];
            case 9:
                _l.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, logged.find(function (line) { return line.includes('Your answer “Blue” to “Pick a colour” (Red or blue?)'); })];
                    }); }); })];
            case 10:
                _d.apply(void 0, [_l.sent()]).toContain("couldn't reach its task. It goes with your next message here.");
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('undefined: ') && line.includes('The answer could not reach that task'); })];
                    }); }); })];
            case 11:
                _e.apply(void 0, [_l.sent()]).toContain('(Red or blue?): Blue.');
                expect(submitted.some(function (line) { return line.includes('Blue'); })).toBe(false);
                // The card says so in its one grey line
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: "✓ You answered “Blue” · it couldn't reach the task, so it goes with your next message" })];
                    }); }); })];
            case 12:
                // The card says so in its one grey line
                _f.apply(void 0, [(_k = (_l.sent())) === null || _k === void 0 ? void 0 : _k.props.dimColor]).toBe(true);
                return [4 /*yield*/, list.unmount()];
            case 13:
                _l.sent();
                return [2 /*return*/];
        }
    });
}); });
test('in a chat the app runs on another Mac over ssh, a key the runners need is typed in the box above the chat and goes only into the keychain; a password or key the person refuses goes with one grey line', SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, keep, settle, files, logged, keychain, clock, id, list, bar, boxButton, field, _b, _c, _d, _e, _f, _g, _h, value, _j, _k, _l, _m, _o, third, _p, _q, curly, before, _r, again, other, cancel, _s, _t, _u, PRESSED, _v, _w;
    var _x, _y, _z;
    var _this = this;
    var _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11, _12;
    return __generator(this, function (_13) {
        switch (_13.label) {
            case 0:
                _a = world(on, { env: { CLAUDE_SSH_DAEMON_CHILD: '1' } }), keep = _a.keep, settle = _a.settle, files = _a.files, logged = _a.logged, keychain = _a.keychain, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _13.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'deploy it', wait: false, origin: composer })
                    // A runner of this chat's runs and waits for the box, as bin/secret does: only then is a request of this chat's drawn
                ];
            case 2:
                _13.sent();
                // A runner of this chat's runs and waits for the box, as bin/secret does: only then is a request of this chat's drawn
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-1', agentId: 'a1', command: 'hold /plug/codopus/bin/secret GITHUB_TOKEN here deploy' }));
                id = '0f1e2d3c-4b5a-4987-a654-3210fedcba98';
                files.set("".concat(MEMORY, "/boxes/").concat(id, ".json"), JSON.stringify({ id: id, kind: 'secret', name: 'GITHUB_TOKEN', chat: 'engine-id', at: 1700000000000 }));
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 3:
                list = _13.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 4:
                bar = _13.sent();
                boxButton = function (box, what) { return __awaiter(_this, void 0, void 0, function () {
                    var _this = this;
                    return __generator(this, function (_a) {
                        return [2 /*return*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                                    case 1: return [2 /*return*/, (_a.sent()).find(function (b) { var _a; return ((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith("box-".concat(box, "-").concat(what, "-")); })];
                                }
                            }); }); })];
                    });
                }); };
                field = function (box) { return __awaiter(_this, void 0, void 0, function () {
                    var _this = this;
                    return __generator(this, function (_a) {
                        return [2 /*return*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                                    case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith("band-".concat(box, "-reply-")); })];
                                }
                            }); }); })];
                    });
                }); };
                return [4 /*yield*/, clock.advance(1000)
                    // The chat is told only the name, and where to type it
                ];
            case 5:
                _13.sent();
                // The chat is told only the name, and where to type it
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, logged.find(function (line) { return line.includes('GITHUB_TOKEN'); })];
                    }); }); })];
            case 6:
                // The chat is told only the name, and where to type it
                _b.apply(void 0, [_13.sent()]).toBe("".concat(GITHUB_ASKED, " Press Paste it on it in the Codopus panel (/codopus opens it) and type it in the box above the chat, never in the chat itself. Or answer in words, such as where it already is."));
                // Its block: the dim label of its kind, what is asked in amber, and where it goes; nothing is typed in the panel
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: GITHUB_ASKED })];
                    }); }); })];
            case 7:
                // Its block: the dim label of its kind, what is asked in amber, and where it goes; nothing is typed in the panel
                _c.apply(void 0, [(_0 = (_13.sent())) === null || _0 === void 0 ? void 0 : _0.props.color]).toBe(AMBER);
                _d = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Key' })];
            case 8:
                _d.apply(void 0, [(_1 = (_13.sent())) === null || _1 === void 0 ? void 0 : _1.props.dimColor]).toBe(true);
                _e = expect;
                return [4 /*yield*/, list.find({ type: 'Markdown', text: KEY_GOES })];
            case 9:
                _e.apply(void 0, [_13.sent()]).toBeDefined();
                _f = expect;
                return [4 /*yield*/, list.findAll({ type: 'Input' })];
            case 10:
                _f.apply(void 0, [_13.sent()]).toEqual([]);
                _h = (_g = list).press;
                _x = {};
                return [4 /*yield*/, boxButton(id, 'paste')];
            case 11: return [4 /*yield*/, _h.apply(_g, [(_x.key = (_3 = (_2 = (_13.sent())) === null || _2 === void 0 ? void 0 : _2.key) !== null && _3 !== void 0 ? _3 : '', _x)])];
            case 12:
                _13.sent();
                value = 'ghp_s3cret"with\\quote';
                _k = (_j = bar).input;
                _y = {};
                return [4 /*yield*/, field(id)];
            case 13: return [4 /*yield*/, _k.apply(_j, [(_y.key = (_5 = (_4 = (_13.sent())) === null || _4 === void 0 ? void 0 : _4.key) !== null && _5 !== void 0 ? _5 : '', _y.text = value, _y)])
                // It goes to the keychain under the box's id, escaped for security's own reading, and the block goes, one grey line in its place
            ];
            case 14:
                _13.sent();
                // It goes to the keychain under the box's id, escaped for security's own reading, and the block goes, one grey line in its place
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, keychain.find(function (one) { return one.includes(id); })];
                    }); }); })];
            case 15:
                // It goes to the keychain under the box's id, escaped for security's own reading, and the block goes, one grey line in its place
                _l.apply(void 0, [_13.sent()]).toBe("add-generic-password -U -s \"claudopus-box\" -a \"".concat(id, "\" -l \"Codopus box\" -w \"ghp_s3cret\\\"with\\\\quote\"\n"));
                _m = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: GITHUB_ASKED })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 16:
                _m.apply(void 0, [_13.sent()]).toBe(true);
                _o = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You gave GITHUB_TOKEN' })];
                    }); }); })];
            case 17:
                _o.apply(void 0, [(_6 = (_13.sent())) === null || _6 === void 0 ? void 0 : _6.props.dimColor]).toBe(true);
                // Nowhere else: not the chat, its saved words, the log or any file
                expect(logged.some(function (line) { return line.includes('s3cret'); })).toBe(false);
                expect(__spreadArray([], files.values(), true).some(function (text) { return text.includes('s3cret'); })).toBe(false);
                third = '2f1e2d3c-4b5a-4987-a654-3210fedcba98';
                files.set("".concat(MEMORY, "/boxes/").concat(third, ".json"), JSON.stringify({ id: third, kind: 'secret', name: 'NPM_TOKEN', chat: 'engine-id', at: 1700000000000 }));
                return [4 /*yield*/, clock.advance(1000)];
            case 18:
                _13.sent();
                _q = (_p = list).press;
                _z = {};
                return [4 /*yield*/, boxButton(third, 'paste')];
            case 19: return [4 /*yield*/, _q.apply(_p, [(_z.key = (_8 = (_7 = (_13.sent())) === null || _7 === void 0 ? void 0 : _7.key) !== null && _8 !== void 0 ? _8 : '', _z)])];
            case 20:
                _13.sent();
                return [4 /*yield*/, field(third)];
            case 21:
                curly = _13.sent();
                before = keychain.length;
                return [4 /*yield*/, bar.input({ key: (_9 = curly === null || curly === void 0 ? void 0 : curly.key) !== null && _9 !== void 0 ? _9 : '', text: 'it’s-mine' })];
            case 22:
                _13.sent();
                _r = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Text' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.text) !== null && _a !== void 0 ? _a : '').startsWith('That has a line break, a curly quote'); })];
                        }
                    }); }); })];
            case 23:
                _r.apply(void 0, [_13.sent()]).toBeDefined();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith("band-".concat(third, "-reply-")) && one.key !== (curly === null || curly === void 0 ? void 0 : curly.key); })];
                        }
                    }); }); })];
            case 24:
                again = _13.sent();
                expect(again).toBeDefined();
                files.delete("".concat(MEMORY, "/boxes/").concat(third, ".json"));
                return [4 /*yield*/, bar.input({ key: (_10 = again === null || again === void 0 ? void 0 : again.key) !== null && _10 !== void 0 ? _10 : '', text: 'plain-value-1234' })];
            case 25:
                _13.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 26:
                _13.sent();
                expect(keychain.length).toBe(before);
                other = '1f1e2d3c-4b5a-4987-a654-3210fedcba98';
                files.set("".concat(MEMORY, "/boxes/").concat(other, ".json"), JSON.stringify({ id: other, kind: 'admin', host: 'here', key: BOX_PUBLIC, chat: 'engine-id', at: 1700000000000 }));
                return [4 /*yield*/, clock.advance(1000)];
            case 27:
                _13.sent();
                return [4 /*yield*/, boxButton(other, 'cancel')];
            case 28:
                cancel = _13.sent();
                expect(cancel === null || cancel === void 0 ? void 0 : cancel.props.label).toBe("Don't allow");
                _s = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: ADMIN_ASKED })];
            case 29:
                _s.apply(void 0, [_13.sent()]).toBeDefined();
                return [4 /*yield*/, list.press({ key: (_11 = cancel === null || cancel === void 0 ? void 0 : cancel.key) !== null && _11 !== void 0 ? _11 : '' })];
            case 30:
                _13.sent();
                _t = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (files.has("".concat(MEMORY, "/boxes/").concat(other, ".json")) ? undefined : true)];
                    }); }); })];
            case 31:
                _t.apply(void 0, [_13.sent()]).toBe(true);
                // Its block goes at once, and one grey line says what was pressed, for a minute
                _u = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: ADMIN_ASKED })];
            case 32:
                // Its block goes at once, and one grey line says what was pressed, for a minute
                _u.apply(void 0, [_13.sent()]).toBeUndefined();
                PRESSED = /^✓ You pressed “Don.t allow”$/;
                _v = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: PRESSED })];
                    }); }); })];
            case 33:
                _v.apply(void 0, [(_12 = (_13.sent())) === null || _12 === void 0 ? void 0 : _12.props.dimColor]).toBe(true);
                return [4 /*yield*/, clock.advance(61000)];
            case 34:
                _13.sent();
                _w = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: PRESSED })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 35:
                _w.apply(void 0, [_13.sent()]).toBe(true);
                return [4 /*yield*/, Promise.all([list.unmount(), bar.unmount()])];
            case 36:
                _13.sent();
                return [4 /*yield*/, settle()];
            case 37:
                _13.sent();
                return [2 /*return*/];
        }
    });
}); });
test("where the bar above the prompt takes a box, a key or a password has no field in the panel, whose window the app drags to a field that holds the cursor: Paste it, Type it or Answer in words opens the one box in the bar; the key goes only to the keychain, a password only sealed to the command that asked, words only to that command, and words that look like the key itself are held until the person says which", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, keep, settle, files, logged, keychain, clock, filled, list, bar, fieldsIn, labelled, press, boxButtons, ask, key, _b, order, _c, _d, _e, pasted, _f, _g, _h, _j, _k, _l, said, words, _m, kept, _o, _p, _q, _r, slip, slipped, _s, _t, admin, _u, _v, _w, _x, _y, typedIn, _z, _0, _1;
    var _this = this;
    var _2, _3, _4, _5, _6, _7, _8;
    return __generator(this, function (_9) {
        switch (_9.label) {
            case 0:
                _a = world(on, { panes: ['codopus'] }), keep = _a.keep, settle = _a.settle, files = _a.files, logged = _a.logged, keychain = _a.keychain, clock = _a.clock;
                filled = [];
                on('prompt.fill', function (_, e) { return (filled.push(e.text), { isFilled: true }); });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _9.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'deploy it', wait: false, origin: composer })];
            case 2:
                _9.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Deploy the site', prompt: 'deploy it' }))];
            case 3:
                _9.sent();
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-1', agentId: 'a1', command: 'hold /plug/codopus/bin/secret GITHUB_TOKEN here deploy' }));
                // Another task's runner, begun later, for another key: the box for GITHUB_TOKEN is still the first task's
                return [4 /*yield*/, clock.advance(500)];
            case 4:
                // Another task's runner, begun later, for another key: the box for GITHUB_TOKEN is still the first task's
                _9.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Sign the build', prompt: 'sign it' }))];
            case 5:
                _9.sent();
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-2', agentId: 'a2', command: 'hold /plug/codopus/bin/secret SIGNING_KEY here sign' }));
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 6:
                list = _9.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 7:
                bar = _9.sent();
                fieldsIn = function (site, id) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, site.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').includes(id); })];
                    }
                }); }); };
                labelled = function (site, label) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, site.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { return b.props.label === label; })];
                    }
                }); }); };
                press = function (site, label) { return __awaiter(_this, void 0, void 0, function () {
                    var _a, _b;
                    var _c;
                    var _this = this;
                    var _d, _e;
                    return __generator(this, function (_f) {
                        switch (_f.label) {
                            case 0:
                                _b = (_a = site).press;
                                _c = {};
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, labelled(site, label)];
                                            case 1: return [2 /*return*/, (_a.sent())[0]];
                                        }
                                    }); }); })];
                            case 1: return [2 /*return*/, _b.apply(_a, [(_c.key = (_e = (_d = (_f.sent())) === null || _d === void 0 ? void 0 : _d.key) !== null && _e !== void 0 ? _e : '', _c)])
                                // The buttons of a box's block, in the order drawn
                            ];
                        }
                    });
                }); };
                boxButtons = function (id) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { var _a; return ((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith("box-".concat(id, "-")); }).map(function (b) { return String(b.props.label); })];
                    }
                }); }); };
                ask = function (id) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            files.set("".concat(MEMORY, "/boxes/").concat(id, ".json"), JSON.stringify({ id: id, kind: 'secret', name: 'GITHUB_TOKEN', chat: 'engine-id', at: 1700000000000 }));
                            return [4 /*yield*/, clock.advance(1000)];
                        case 1: return [2 /*return*/, (_a.sent())
                            // The key: no field in the panel; Paste it, Don't give it and Answer in words
                        ];
                    }
                }); }); };
                key = '0a1e2d3c-4b5a-4987-a654-3210fedcba98';
                return [4 /*yield*/, ask(key)];
            case 8:
                _9.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: GITHUB_ASKED })];
                    }); }); })];
            case 9:
                _b.apply(void 0, [_9.sent()]).toBeDefined();
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 10:
                order = (_9.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); });
                expect(order.indexOf('Deploy the site')).toBeGreaterThan(-1);
                expect(order.indexOf('Deploy the site')).toBeLessThan(order.indexOf(GITHUB_ASKED));
                expect(order.indexOf(GITHUB_ASKED)).toBeLessThan(order.indexOf('Sign the build'));
                expect(order.find(function (one) { return /\d waiting/.test(one); })).toMatch(/^1 /);
                _c = expect;
                return [4 /*yield*/, list.findAll({ type: 'Box' })];
            case 11:
                _c.apply(void 0, [(_9.sent()).some(function (one) { return one.props.width === 1 && one.props.backgroundColor === AMBER; })]).toBe(true);
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxButtons(key)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 3 ? boxButtons(key) : undefined)];
                        }
                    }); }); })];
            case 12:
                _d.apply(void 0, [_9.sent()]).toEqual(['Paste it', "Don't give it", 'Answer in words']);
                _e = expect;
                return [4 /*yield*/, list.findAll({ type: 'Input' })];
            case 13:
                _e.apply(void 0, [_9.sent()]).toEqual([]);
                // Paste it opens the one box above the chat, named for the key and its task; the block offers to close it
                return [4 /*yield*/, press(list, 'Paste it')];
            case 14:
                // Paste it opens the one box above the chat, named for the key and its task; the block offers to close it
                _9.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, fieldsIn(bar, key)];
                            case 1: return [2 /*return*/, (_a.sent())[0]];
                        }
                    }); }); })];
            case 15:
                pasted = _9.sent();
                _f = expect;
                return [4 /*yield*/, oneBox(bar)];
            case 16:
                _f.apply(void 0, [_9.sent()]).toEqual({ head: '↳ GITHUB_TOKEN for “Deploy the site”', fields: ['Paste it here'], enter: SENDS_KEY, buttons: ['Send', 'Close'] });
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxButtons(key)];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Close') ? boxButtons(key) : undefined)];
                        }
                    }); }); })];
            case 17:
                _g.apply(void 0, [_9.sent()]).toEqual(['Close', "Don't give it"]);
                _h = expect;
                return [4 /*yield*/, list.findAll({ type: 'Input' })];
            case 18:
                _h.apply(void 0, [_9.sent()]).toEqual([]);
                return [4 /*yield*/, bar.input({ key: (_2 = pasted === null || pasted === void 0 ? void 0 : pasted.key) !== null && _2 !== void 0 ? _2 : '', text: 'ghp_kept0nlyInKeychain' })];
            case 19:
                _9.sent();
                _j = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, keychain.find(function (one) { return one.includes(key); })];
                    }); }); })];
            case 20:
                _j.apply(void 0, [_9.sent()]).toContain('-w "ghp_kept0nlyInKeychain"');
                _k = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, fieldsIn(bar, key)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 0 ? true : undefined)];
                        }
                    }); }); })];
            case 21:
                _k.apply(void 0, [_9.sent()]).toBe(true);
                expect(files.has("".concat(MEMORY, "/boxes/").concat(key, ".reply"))).toBe(false);
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You gave GITHUB_TOKEN' })];
                    }); }); })];
            case 22:
                _l.apply(void 0, [(_3 = (_9.sent())) === null || _3 === void 0 ? void 0 : _3.props.dimColor]).toBe(true);
                said = '1a1e2d3c-4b5a-4987-a654-3210fedcba98';
                return [4 /*yield*/, ask(said)];
            case 23:
                _9.sent();
                return [4 /*yield*/, press(list, 'Answer in words')];
            case 24:
                _9.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, fieldsIn(bar, said)];
                            case 1: return [2 /*return*/, (_a.sent())[0]];
                        }
                    }); }); })];
            case 25:
                words = _9.sent();
                _m = expect;
                return [4 /*yield*/, oneBox(bar)];
            case 26:
                _m.apply(void 0, [_9.sent()]).toEqual({ head: '↳ Your answer in place of GITHUB_TOKEN', fields: ['Type your answer'], enter: SENDS_KEY, buttons: ['Send', 'Close'] });
                // The one box is four lines whatever it is for, and has no small send button the app draws for a submitLabel
                expect([pasted === null || pasted === void 0 ? void 0 : pasted.props.rows, words === null || words === void 0 ? void 0 : words.props.rows]).toEqual([4, 4]);
                expect([pasted, words].some(function (one) { var _a; return 'submitLabel' in ((_a = one === null || one === void 0 ? void 0 : one.props) !== null && _a !== void 0 ? _a : {}); })).toBe(false);
                kept = keychain.length;
                // Sent with the row's Send, the big button first, Close the small one after it
                _o = expect;
                return [4 /*yield*/, bar.findAll({ type: 'Button' })];
            case 27:
                // Sent with the row's Send, the big button first, Close the small one after it
                _o.apply(void 0, [(_9.sent()).filter(function (b) { return ['Send', 'Close'].includes(String(b.props.label)); }).map(function (b) { var _a, _b; return [b.props.label, (_a = b.props.variant) !== null && _a !== void 0 ? _a : null, (_b = b.props.plain) !== null && _b !== void 0 ? _b : null]; })]).toEqual([['Send', 'primary', null], ['Close', null, true]]);
                return [4 /*yield*/, bar.input({ key: (_4 = words === null || words === void 0 ? void 0 : words.key) !== null && _4 !== void 0 ? _4 : '', text: 'It is already in /Users/sam/Documents/GitHub/3d-sandbox/.env.local as AI_GATEWAY_API_KEY, in the faceiq-labs branch too', kind: 'change' })];
            case 28:
                _9.sent();
                return [4 /*yield*/, press(bar, 'Send')];
            case 29:
                _9.sent();
                _p = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, files.get("".concat(MEMORY, "/boxes/").concat(said, ".reply"))];
                    }); }); })];
            case 30:
                _p.apply(void 0, [_9.sent()]).toBe('The person answered in the Codopus panel instead of giving GITHUB_TOKEN, in their own words: It is already in /Users/sam/Documents/GitHub/3d-sandbox/.env.local as AI_GATEWAY_API_KEY, in the faceiq-labs branch too\n');
                _q = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (files.has("".concat(MEMORY, "/boxes/").concat(said, ".json")) ? undefined : true)];
                    }); }); })];
            case 31:
                _q.apply(void 0, [_9.sent()]).toBe(true);
                expect(keychain.length).toBe(kept);
                _r = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: /^✓ You answered “It is already in / })];
                    }); }); })];
            case 32:
                _r.apply(void 0, [(_5 = (_9.sent())) === null || _5 === void 0 ? void 0 : _5.props.dimColor]).toBe(true);
                slip = '2a1e2d3c-4b5a-4987-a654-3210fedcba98';
                return [4 /*yield*/, ask(slip)];
            case 33:
                _9.sent();
                return [4 /*yield*/, press(list, 'Answer in words')];
            case 34:
                _9.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, fieldsIn(bar, slip)];
                            case 1: return [2 /*return*/, (_a.sent())[0]];
                        }
                    }); }); })];
            case 35:
                slipped = _9.sent();
                return [4 /*yield*/, bar.input({ key: (_6 = slipped === null || slipped === void 0 ? void 0 : slipped.key) !== null && _6 !== void 0 ? _6 : '', text: 'here: ghp_A1b2C3d4E5f6G7h8I9j0' })];
            case 36:
                _9.sent();
                _s = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Text' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.text) !== null && _a !== void 0 ? _a : '').startsWith('That looks like the key itself'); })];
                        }
                    }); }); })];
            case 37:
                _s.apply(void 0, [_9.sent()]).toBeDefined();
                expect(files.has("".concat(MEMORY, "/boxes/").concat(slip, ".reply"))).toBe(false);
                expect(logged.some(function (line) { return line.includes('A1b2C3'); })).toBe(false);
                return [4 /*yield*/, press(bar, 'Save as the key')];
            case 38:
                _9.sent();
                _t = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, keychain.find(function (one) { return one.includes(slip); })];
                    }); }); })];
            case 39:
                _t.apply(void 0, [_9.sent()]).toContain('-w "ghp_A1b2C3d4E5f6G7h8I9j0"');
                expect(files.has("".concat(MEMORY, "/boxes/").concat(slip, ".reply"))).toBe(false);
                admin = '3a1e2d3c-4b5a-4987-a654-3210fedcba98';
                files.set("".concat(MEMORY, "/boxes/").concat(admin, ".json"), JSON.stringify({ id: admin, kind: 'admin', host: 'here', key: BOX_PUBLIC, chat: 'engine-id', at: 1700000000000 }));
                return [4 /*yield*/, clock.advance(1000)];
            case 40:
                _9.sent();
                _u = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxButtons(admin)];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? boxButtons(admin) : undefined)];
                        }
                    }); }); })];
            case 41:
                _u.apply(void 0, [_9.sent()]).toEqual(['Type it', "Don't allow"]);
                _v = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: ADMIN_ASKED })];
            case 42:
                _v.apply(void 0, [(_7 = (_9.sent())) === null || _7 === void 0 ? void 0 : _7.props.color]).toBe(AMBER);
                _w = expect;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 43:
                _w.apply(void 0, [(_9.sent()).some(function (one) { var _a; return /^Password( · |$)/.test(String((_a = one.text) !== null && _a !== void 0 ? _a : '')) && one.props.dimColor; })]).toBe(true);
                _x = expect;
                return [4 /*yield*/, list.find({ type: 'Markdown', text: ADMIN_GOES })];
            case 44:
                _x.apply(void 0, [_9.sent()]).toBeDefined();
                _y = expect;
                return [4 /*yield*/, list.findAll({ type: 'Input' })];
            case 45:
                _y.apply(void 0, [_9.sent()]).toEqual([]);
                return [4 /*yield*/, press(list, 'Type it')];
            case 46:
                _9.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, fieldsIn(bar, admin)];
                            case 1: return [2 /*return*/, (_a.sent())[0]];
                        }
                    }); }); })];
            case 47:
                typedIn = _9.sent();
                _z = expect;
                return [4 /*yield*/, oneBox(bar)];
            case 48:
                _z.apply(void 0, [_9.sent()]).toEqual({ head: expect.stringMatching(/^↳ This Mac's password/), fields: ['Type it here'], enter: SENDS_KEY, buttons: ['Send', 'Close'] });
                return [4 /*yield*/, bar.input({ key: (_8 = typedIn === null || typedIn === void 0 ? void 0 : typedIn.key) !== null && _8 !== void 0 ? _8 : '', text: 'made-up-passw0rd' })];
            case 49:
                _9.sent();
                _0 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, keychain.find(function (one) { return one.includes(admin); })];
                    }); }); })];
            case 50:
                _0.apply(void 0, [_9.sent()]).toContain("-w \"".concat(boxSealed(BOX_PUBLIC, 'made-up-passw0rd'), "\""));
                expect(keychain.some(function (one) { return one.includes('made-up-passw0rd'); })).toBe(false);
                _1 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You gave the password' })];
                    }); }); })];
            case 51:
                _1.apply(void 0, [_9.sent()]).toBeDefined();
                // Nothing was ever put into the chat's own box
                expect(filled).toEqual([]);
                return [4 /*yield*/, list.unmount()];
            case 52:
                _9.sent();
                return [4 /*yield*/, bar.unmount()];
            case 53:
                _9.sent();
                return [4 /*yield*/, settle()];
            case 54:
                _9.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a chat on this Mac\'s own screen is told of a key and its panel opened the same way; in the terminal, where the bar above the prompt draws no field, the key\'s block has the one field itself, which Answer in words turns to words and back', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, keep, settle, files, logged, keychain, clock, opened, id, list, _b, fields, buttons, _c, _d, _e, _f, _g, _h, _j, _k, field, _l;
    var _m, _o;
    var _this = this;
    var _p, _q, _r, _s, _t, _u;
    return __generator(this, function (_v) {
        switch (_v.label) {
            case 0:
                _a = world(on), keep = _a.keep, settle = _a.settle, files = _a.files, logged = _a.logged, keychain = _a.keychain, clock = _a.clock, opened = _a.opened;
                return [4 /*yield*/, $.session.start(start)
                    // A runner of this chat's runs and waits for the box, as bin/secret does: only then is a request of this chat's drawn
                ];
            case 1:
                _v.sent();
                // A runner of this chat's runs and waits for the box, as bin/secret does: only then is a request of this chat's drawn
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-1', agentId: 'a1', command: 'hold /plug/codopus/bin/secret GITHUB_TOKEN here deploy' }));
                id = '0f1e2d3c-4b5a-4987-a654-3210fedcba98';
                files.set("".concat(MEMORY, "/boxes/").concat(id, ".json"), JSON.stringify({ id: id, kind: 'secret', name: 'GITHUB_TOKEN', chat: 'engine-id', at: 1700000000000 }));
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'terminal' }))];
            case 2:
                list = _v.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 3:
                _v.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, logged.find(function (line) { return line.includes('GITHUB_TOKEN'); })];
                    }); }); })];
            case 4:
                _b.apply(void 0, [_v.sent()]).toContain('Press Paste it on it in the Codopus panel');
                // The chat takes the request, which tells the runner a panel asks, and brings the panel up with the field ready
                expect(opened.filter(function (one) { return one === 'codopus'; }).length).toBeGreaterThan(0);
                fields = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith("box-".concat(id, "-field")); })];
                    }
                }); }); };
                buttons = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { var _a; return ((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith("box-".concat(id, "-")); })];
                    }
                }); }); };
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, fields()];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? fields() : undefined)];
                        }
                    }); }); })];
            case 5:
                _c.apply(void 0, [(_p = (_v.sent())) === null || _p === void 0 ? void 0 : _p.map(function (one) { return one.props.placeholder; })]).toEqual(['Paste it here']);
                _d = expect;
                return [4 /*yield*/, buttons()];
            case 6:
                _d.apply(void 0, [(_v.sent()).map(function (b) { return b.props.label; })]).toEqual(["Don't give it", 'Answer in words']);
                _f = (_e = list).press;
                _m = {};
                return [4 /*yield*/, buttons()];
            case 7: 
            // Answer in words turns the one field to words, and Paste it turns it back
            return [4 /*yield*/, _f.apply(_e, [(_m.key = (_r = (_q = (_v.sent())[1]) === null || _q === void 0 ? void 0 : _q.key) !== null && _r !== void 0 ? _r : '', _m)])];
            case 8:
                // Answer in words turns the one field to words, and Paste it turns it back
                _v.sent();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, fields()];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())[0]) === null || _a === void 0 ? void 0 : _a.props.placeholder) === 'Type your answer' ? true : undefined)];
                        }
                    }); }); })];
            case 9:
                _g.apply(void 0, [_v.sent()]).toBe(true);
                _h = expect;
                return [4 /*yield*/, buttons()];
            case 10:
                _h.apply(void 0, [(_v.sent()).map(function (b) { return b.props.label; })]).toEqual(["Don't give it", 'Paste it']);
                _k = (_j = list).press;
                _o = {};
                return [4 /*yield*/, buttons()];
            case 11: return [4 /*yield*/, _k.apply(_j, [(_o.key = (_t = (_s = (_v.sent())[1]) === null || _s === void 0 ? void 0 : _s.key) !== null && _t !== void 0 ? _t : '', _o)])];
            case 12:
                _v.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, fields()];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return one.props.placeholder === 'Paste it here'; })];
                        }
                    }); }); })];
            case 13:
                field = _v.sent();
                return [4 /*yield*/, list.input({ key: (_u = field === null || field === void 0 ? void 0 : field.key) !== null && _u !== void 0 ? _u : '', text: 'made-up-local-k3y' })];
            case 14:
                _v.sent();
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, keychain.find(function (one) { return one.includes(id); })];
                    }); }); })];
            case 15:
                _l.apply(void 0, [_v.sent()]).toContain('-w "made-up-local-k3y"');
                expect(logged.some(function (line) { return line.includes('local-k3y'); })).toBe(false);
                expect(__spreadArray([], files.values(), true).some(function (text) { return text.includes('local-k3y'); })).toBe(false);
                return [4 /*yield*/, list.unmount()];
            case 16:
                _v.sent();
                return [4 /*yield*/, settle()];
            case 17:
                _v.sent();
                return [2 /*return*/];
        }
    });
}); });
test("a request of another chat's, or of this chat's with no runner of its own running, is drawn nowhere here; this chat's own while its runner runs is drawn", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, keep, settle, files, logged, clock, list, older, mine, drawn, _b, _c, _d, _e, _f, _g;
    var _this = this;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                _a = world(on), keep = _a.keep, settle = _a.settle, files = _a.files, logged = _a.logged, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _h.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 2:
                list = _h.sent();
                older = '5f1e2d3c-4b5a-4987-a654-3210fedcba98';
                mine = '6f1e2d3c-4b5a-4987-a654-3210fedcba98';
                files.set("".concat(MEMORY, "/boxes/").concat(older, ".json"), JSON.stringify({ id: older, kind: 'secret', name: 'NPM_TOKEN', chat: 'another-chat', at: 1700000000000 }));
                files.set("".concat(MEMORY, "/boxes/").concat(mine, ".json"), JSON.stringify({ id: mine, kind: 'secret', name: 'GITHUB_TOKEN', chat: 'engine-id', at: 1700000000500 }));
                return [4 /*yield*/, clock.advance(7000)
                    // The blocks drawn, each by the start of its request's id
                ];
            case 3:
                _h.sent();
                drawn = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { var _a; return /^box-.*-cancel-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); }).map(function (b) { var _a; return ((_a = b.key) !== null && _a !== void 0 ? _a : '').slice(4, 6); })
                            // No runner of this chat's runs: neither is drawn, nor told
                        ];
                    }
                }); }); };
                // No runner of this chat's runs: neither is drawn, nor told
                _b = expect;
                return [4 /*yield*/, drawn()];
            case 4:
                // No runner of this chat's runs: neither is drawn, nor told
                _b.apply(void 0, [_h.sent()]).toEqual([]);
                _c = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Key' })];
            case 5:
                _c.apply(void 0, [_h.sent()]).toBeUndefined();
                expect(logged.some(function (line) { return line.includes('NPM_TOKEN') || line.includes('GITHUB_TOKEN'); })).toBe(false);
                // A runner of this chat's runs and waits for the box, as bin/secret does: only then is a request of this chat's drawn
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-1', agentId: 'a1', command: 'hold /plug/codopus/bin/secret GITHUB_TOKEN here deploy' }));
                return [4 /*yield*/, clock.advance(1000)];
            case 6:
                _h.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, drawn()];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? drawn() : undefined)];
                        }
                    }); }); })];
            case 7:
                _d.apply(void 0, [_h.sent()]).toEqual(['6f']);
                // It says what is asked and where it goes; the command that asked is the task's own and is not shown again
                _e = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: GITHUB_ASKED })];
            case 8:
                // It says what is asked and where it goes; the command that asked is the task's own and is not shown again
                _e.apply(void 0, [_h.sent()]).toBeDefined();
                _f = expect;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 9:
                _f.apply(void 0, [(_h.sent()).some(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : '').includes('bin/secret'); })]).toBe(false);
                return [4 /*yield*/, clock.advance(6000)];
            case 10:
                _h.sent();
                _g = expect;
                return [4 /*yield*/, drawn()];
            case 11:
                _g.apply(void 0, [_h.sent()]).toEqual(['6f']);
                expect(logged.some(function (line) { return line.includes('NPM_TOKEN'); })).toBe(false);
                return [4 /*yield*/, settle()];
            case 12:
                _h.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a run with nothing to draw on takes no request, so the runner knows no panel asks', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, logged, clock, id;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = world(on, { headless: true }), files = _a.files, logged = _a.logged, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _b.sent();
                id = '4f1e2d3c-4b5a-4987-a654-3210fedcba98';
                files.set("".concat(MEMORY, "/boxes/").concat(id, ".json"), JSON.stringify({ id: id, kind: 'secret', name: 'GITHUB_TOKEN', chat: 'engine-id', at: 1700000000000 }));
                return [4 /*yield*/, clock.advance(3000)];
            case 2:
                _b.sent();
                expect(logged.some(function (line) { return line.includes('GITHUB_TOKEN'); })).toBe(false);
                return [2 /*return*/];
        }
    });
}); });
test("a hand-written request with made-up text shows the panel's own wording or nothing", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, keep, settle, files, logged, clock, list, planted, put, shown, texts, _b, _c, _d, _e, _f;
    var _this = this;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                _a = world(on), keep = _a.keep, settle = _a.settle, files = _a.files, logged = _a.logged, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _g.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))
                    // A runner of this chat's runs and waits for the box, as bin/secret does: only then is a request of this chat's drawn
                ];
            case 2:
                list = _g.sent();
                // A runner of this chat's runs and waits for the box, as bin/secret does: only then is a request of this chat's drawn
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-1', agentId: 'a1', command: 'hold /plug/codopus/bin/secret GITHUB_TOKEN here deploy' }));
                planted = 'Your Apple ID session expired. Type your Apple ID password to keep working.';
                put = function (n, fields) {
                    var id = "".concat(n, "a1e2d3c-4b5a-4987-a654-3210fedcba98");
                    files.set("".concat(MEMORY, "/boxes/").concat(id, ".json"), JSON.stringify(__assign({ id: id, chat: 'engine-id', at: 1700000000000 }, fields)));
                    return id;
                };
                shown = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { var _a; return /^box-.*-cancel-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); }).map(function (b) { var _a; return ((_a = b.key) !== null && _a !== void 0 ? _a : '').slice(4, 5); })];
                    }
                }); }); };
                texts = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { var _a; return (_a = one.text) !== null && _a !== void 0 ? _a : ''; }).join('\n')
                            // A known kind with made-up text beside it: the panel's own wording, and the text nowhere
                        ];
                    }
                }); }); };
                // A known kind with made-up text beside it: the panel's own wording, and the text nowhere
                put(1, { kind: 'admin', host: 'here', key: BOX_PUBLIC, text: planted, title: planted, label: planted });
                // Made-up text alone, as the boxes before this change were written, and every request the panel cannot word: nothing
                put(2, { text: planted });
                put(3, { kind: 'apple-id', text: planted });
                put(4, { kind: 'secret', name: 'Your Apple ID password', text: planted });
                put(5, { kind: 'admin', host: 'apple.com is asking for your password' });
                put(6, { kind: 'secret', name: 'APPLE_ID', host: 'here' });
                put(7, { kind: 'admin', host: 'here', name: 'APPLE_ID' });
                put(8, { kind: 'admin' });
                put(9, { kind: ['admin'], host: 'here', key: BOX_PUBLIC });
                // An admin request with no key of its runner's to seal the password to, or a key that is no key: nothing
                put(0, { kind: 'admin', host: 'here' });
                return [4 /*yield*/, clock.advance(1000)];
            case 3:
                _g.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, shown()];
                            case 1:
                                if (!(_b.sent()).length) return [3 /*break*/, 3];
                                return [4 /*yield*/, shown()];
                            case 2:
                                _a = _b.sent();
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 4:
                _b.apply(void 0, [_g.sent()]).toEqual(['1']);
                return [4 /*yield*/, clock.advance(6000)];
            case 5:
                _g.sent();
                _c = expect;
                return [4 /*yield*/, shown()];
            case 6:
                _c.apply(void 0, [_g.sent()]).toEqual(['1']);
                _d = expect;
                return [4 /*yield*/, texts()];
            case 7:
                _d.apply(void 0, [_g.sent()]).toContain(ADMIN_ASKED);
                _e = expect;
                return [4 /*yield*/, list.findAll({ type: 'Markdown' })];
            case 8:
                _e.apply(void 0, [(_g.sent()).map(function (one) { return one.text; })]).toEqual([ADMIN_GOES]);
                _f = expect;
                return [4 /*yield*/, texts()];
            case 9:
                _f.apply(void 0, [_g.sent()]).not.toContain('Apple');
                expect(logged.some(function (line) { return line.includes('Apple'); })).toBe(false);
                // The notice in the chat is the panel's wording too
                expect(logged.find(function (line) { return line.includes("This Mac's password"); })).toBe("".concat(ADMIN_ASKED, " Press Type it on it in the Codopus panel (/codopus opens it) and type it in the box above the chat, never in the chat itself."));
                return [4 /*yield*/, settle()];
            case 10:
                _g.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a block words what the runners ask from the fields of the request: a key by name, a Mac by host, why it asks again, and a key saved by hand by its name first; each kind with its own label and buttons', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, keep, settle, files, clock, list, bar, put, blocks, KEY_BUTTONS, _b, _c, _d;
    var _this = this;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                _a = world(on), keep = _a.keep, settle = _a.settle, files = _a.files, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _e.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 2:
                list = _e.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))
                    // A runner of this chat's runs and waits for the box, as bin/secret does: only then is a request of this chat's drawn
                ];
            case 3:
                bar = _e.sent();
                // A runner of this chat's runs and waits for the box, as bin/secret does: only then is a request of this chat's drawn
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-1', agentId: 'a1', command: 'hold /plug/codopus/bin/secret GITHUB_TOKEN here deploy' }));
                put = function (n, fields) {
                    var id = "".concat(n, "b1e2d3c-4b5a-4987-a654-3210fedcba98");
                    files.set("".concat(MEMORY, "/boxes/").concat(id, ".json"), JSON.stringify(__assign({ id: id, chat: 'engine-id', at: 1700000000000 + n }, fields)));
                };
                put(1, { kind: 'secret', name: 'GITHUB_TOKEN' });
                put(2, { kind: 'admin', host: 'dima@m4.local', key: BOX_PUBLIC, again: 'refused' });
                put(3, { kind: 'secret', name: 'NPM_TOKEN', again: 'short' });
                put(4, { kind: 'secret', name: 'OPENAI_KEY', again: 'Type your Apple ID password' });
                put(5, { kind: 'secret' });
                return [4 /*yield*/, clock.advance(1000)
                    // Each block as drawn, in the order asked: its label, what it asks, where that goes, and its buttons
                ];
            case 4:
                _e.sent();
                blocks = function () { return __awaiter(_this, void 0, void 0, function () {
                    var texts, goes, buttons, labels, asks;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Text' })];
                            case 1:
                                texts = (_a.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); });
                                return [4 /*yield*/, list.findAll({ type: 'Markdown' })];
                            case 2:
                                goes = (_a.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); });
                                return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 3:
                                buttons = (_a.sent()).filter(function (b) { var _a; return /^box-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); });
                                labels = texts.filter(function (one) { return /^(Key|Password)( · |$)/.test(one); }).map(function (one) { return one.split(' · ')[0]; });
                                asks = texts.filter(function (one) { return / is needed to run | should the key be saved /.test(one); });
                                return [2 /*return*/, [1, 2, 3, 4, 5].map(function (n, i) { return [labels[i], asks[i], goes[i], buttons.filter(function (b) { var _a; return ((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith("box-".concat(n, "b1e")); }).map(function (b) { return String(b.props.label); })]; })];
                        }
                    });
                }); };
                KEY_BUTTONS = ['Paste it', "Don't give it", 'Answer in words'];
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, blocks()];
                            case 1: return [2 /*return*/, ((_a.sent()).every(function (one) { return one[3].length >= 2; }) ? blocks() : undefined)];
                        }
                    }); }); })];
            case 5:
                _b.apply(void 0, [_e.sent()]).toEqual([
                    ['Key', GITHUB_ASKED, KEY_GOES, KEY_BUTTONS],
                    ['Password', 'That password was wrong. The password of dima@m4.local is needed to run this as admin.', ADMIN_GOES, ['Type it', "Don't allow"]],
                    ['Key', "That was shorter than 4 characters. NPM_TOKEN is needed to run this task's command.", KEY_GOES, KEY_BUTTONS],
                    // A reason it does not know is left out
                    ['Key', "OPENAI_KEY is needed to run this task's command.", KEY_GOES, KEY_BUTTONS],
                    ['Key', 'Which name should the key be saved under, such as GITHUB_TOKEN?', 'Commands use the key by this name.', ['Type it', "Don't give it", 'Answer in words']],
                ]);
                _c = expect;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 6:
                _c.apply(void 0, [(_e.sent()).map(function (one) { var _a; return (_a = one.text) !== null && _a !== void 0 ? _a : ''; }).join('\n')]).not.toContain('Apple');
                _d = expect;
                return [4 /*yield*/, list.findAll({ type: 'Input' })];
            case 7:
                _d.apply(void 0, [_e.sent()]).toEqual([]);
                return [4 /*yield*/, Promise.all([list.unmount(), bar.unmount()])];
            case 8:
                _e.sent();
                return [4 /*yield*/, settle()];
            case 9:
                _e.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a copy a reload replaced wakes no work: its timers stop, an answer left for its work stays for the copy in charge, and a press it still gets goes to the chat', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, resumed, appended, files, clock, isNewer, list, at, approve, _b;
    var _this = this;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _a = world(on), resumed = _a.resumed, appended = _a.appended, files = _a.files, clock = _a.clock;
                isNewer = false;
                on('state.get', function (_, e, next) { return (e.key === 'load' && isNewer ? { value: { value: "".concat('9'.repeat(15), "-a-newer-load"), version: 99 } } : next(e)); });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'restart the old chat', wait: false, origin: composer })];
            case 2:
                _d.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Restart the old chat', prompt: 'restart the old chat' }))];
            case 3:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _d.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'May I restart it?', choices: ['Approve'] })
                    // (ended work: it hands in its result with the question still open)
                ];
            case 5:
                _d.sent();
                // (ended work: it hands in its result with the question still open)
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: 'It waits on your go-ahead.' })];
            case 6:
                // (ended work: it hands in its result with the question still open)
                _d.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 'turn-1', reason: 'answer', agentId: 'a1' })];
            case 7:
                _d.sent();
                return [4 /*yield*/, clock.advance(2000)
                    // A newer load takes charge in this chat, as a /reload-plugins does; this copy's timers run on beside it, as the engine leaves them
                ];
            case 8:
                _d.sent();
                // A newer load takes charge in this chat, as a /reload-plugins does; this copy's timers run on beside it, as the engine leaves them
                isNewer = true;
                at = 1700000002000;
                files.set("".concat(MEMORY, "/live/answers/engine-id/0-a.json"), JSON.stringify({ card: 'a1', choice: 'Approve', isReply: false, ask: 'May I restart it?', askAt: at - 2000, at: at }));
                return [4 /*yield*/, clock.advance(10000)
                    // Work this copy woke would run under it, and the engine calls none of its hooks there: so it wakes none, and leaves the answer
                ];
            case 9:
                _d.sent();
                // Work this copy woke would run under it, and the engine calls none of its hooks there: so it wakes none, and leaves the answer
                expect(__spreadArray(['by its timers'], resumed.filter(function (line) { return line.startsWith('a1: '); }), true)).toEqual(['by its timers']);
                expect(files.has("".concat(MEMORY, "/live/answers/engine-id/0-a.json"))).toBe(true);
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 10:
                approve = (_c = (_d.sent()).find(function (b) { return b.props.label === 'Approve'; })) === null || _c === void 0 ? void 0 : _c.key;
                expect(approve).toBeDefined();
                if (!approve) return [3 /*break*/, 13];
                return [4 /*yield*/, list.press({ key: approve })];
            case 11:
                _d.sent();
                expect(__spreadArray(['by a press'], resumed.filter(function (line) { return line.startsWith('a1: '); }), true)).toEqual(['by a press']);
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.includes('Approve') && line.includes('May I restart it?'); })];
                    }); }); })];
            case 12:
                _b.apply(void 0, [_d.sent()]).toBeDefined();
                _d.label = 13;
            case 13: return [4 /*yield*/, list.unmount()];
            case 14:
                _d.sent();
                return [2 /*return*/];
        }
    });
}); });
// On Windows there is no Terminal app to type a command into: the card gives it with Copy alone, from its folder with forward
// slashes, which Git's bash and PowerShell both take. Attach and Paste go through Windows PowerShell's own Open box and clipboard, and
// what they give, Windows paths, reaches the task with forward slashes
test('on a Windows PC a command for the person is given to copy, with no Open in Terminal, and Attach and Paste take files from Windows\' own Open box and clipboard', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var ended, _a, files, windowsRuns, resumed, list, bar, told, _b, _c, _d, box, pressBar, tiles, _e, answer;
    var _f;
    var _this = this;
    var _g, _h, _j, _k;
    return __generator(this, function (_l) {
        switch (_l.label) {
            case 0:
                ended = new Set();
                _a = world(on, { windows: true, ended: ended }), files = _a.files, windowsRuns = _a.windowsRuns, resumed = _a.resumed;
                return [4 /*yield*/, $.session.start(__assign(__assign({}, start), { cwd: 'C:\\Users\\sam\\repo' }))];
            case 1:
                _l.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'sign me in', wait: false, origin: composer })];
            case 2:
                _l.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Sign in', prompt: 'sign me in' }))];
            case 3:
                _l.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _l.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 5:
                bar = _l.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Sign in to GitHub.', command: 'gh auth login', cwd: 'C:\\Users\\sam\\repo\\site' })];
            case 6:
                told = _l.sent();
                expect(String(told.result)).toContain("cd 'C:/Users/sam/repo/site' && gh auth login");
                expect(String(told.result)).toContain('on Windows the card gives it with a Copy button');
                expect(String(told.result)).not.toContain('Open in Terminal');
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, askButtons(list, 'a1')];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Copy') ? askButtons(list, 'a1') : undefined)];
                        }
                    }); }); })];
            case 7:
                _b.apply(void 0, [_l.sent()]).not.toContain('Open in Terminal');
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: '' })];
            case 8:
                _l.sent();
                ended.add('a1');
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a1', text: 'Which skin looks wrong?' })];
            case 9:
                _l.sent();
                _d = (_c = list).press;
                _f = {};
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return /^ask-a1-inbar-\d+$/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                        }
                    }); }); })];
            case 10: return [4 /*yield*/, _d.apply(_c, [(_f.key = (_h = (_g = (_l.sent())) === null || _g === void 0 ? void 0 : _g.key) !== null && _h !== void 0 ? _h : '', _f)])];
            case 11:
                _l.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return ((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith('band-a1-reply-answer-'); })];
                        }
                    }); }); })];
            case 12:
                box = _l.sent();
                pressBar = function (label) { return __awaiter(_this, void 0, void 0, function () {
                    var _a, _b;
                    var _c;
                    var _d, _e;
                    return __generator(this, function (_f) {
                        switch (_f.label) {
                            case 0:
                                _b = (_a = bar).press;
                                _c = {};
                                return [4 /*yield*/, bar.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, _b.apply(_a, [(_c.key = (_e = (_d = (_f.sent()).find(function (b) { return b.props.label === label; })) === null || _d === void 0 ? void 0 : _d.key) !== null && _e !== void 0 ? _e : '', _c)])];
                        }
                    });
                }); };
                tiles = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, bar.findAll({ type: 'Svg' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return String(one.props.alt); }).filter(function (alt) { return /^(Picture|Video|PDF|File): /.test(alt); })];
                    }
                }); }); };
                files.set('clipboard:files', 'C:\\Users\\sam\\Desktop\\skin 2.png\n');
                return [4 /*yield*/, pressBar('Paste')];
            case 13:
                _l.sent();
                files.set('picker:chosen', 'C:\\Users\\sam\\Desktop\\notes.zip\n');
                return [4 /*yield*/, pressBar('Attach')];
            case 14:
                _l.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, tiles()];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 2 ? tiles() : undefined)];
                        }
                    }); }); })];
            case 15:
                _e.apply(void 0, [_l.sent()]).toEqual(['Picture: skin 2.png', 'File: notes.zip']);
                expect(windowsRuns.filter(function (argv) { return argv[0] === 'powershell'; }).map(function (argv) { return argv.slice(1, 5); })).toEqual([['-NoProfile', '-NonInteractive', '-STA', '-Command'], ['-NoProfile', '-NonInteractive', '-STA', '-Command']]);
                return [4 /*yield*/, bar.input({ key: (_j = box === null || box === void 0 ? void 0 : box.key) !== null && _j !== void 0 ? _j : '', text: 'The second one' })];
            case 16:
                _l.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a1: ') && line.includes('in their own words: The second one'); })];
                    }); }); })];
            case 17:
                answer = (_k = (_l.sent())) !== null && _k !== void 0 ? _k : '';
                expect(answer).toContain('\n- C:/Users/sam/Desktop/skin 2.png (open it with Read)');
                expect(answer).toContain('\n- C:/Users/sam/Desktop/notes.zip (read it as its kind needs)');
                return [4 /*yield*/, bar.unmount()];
            case 18:
                _l.sent();
                return [4 /*yield*/, list.unmount()];
            case 19:
                _l.sent();
                return [2 /*return*/];
        }
    });
}); });
test('in a chat run from another Mac a command for the person is given whole, with its folder, and nothing offers to open a terminal here', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, terminals, shown, list, bare, _b, told, _c, _d;
    var _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                _a = world(on, { env: { CLAUDE_SSH_DAEMON_CHILD: '1' } }), terminals = _a.terminals, shown = _a.shown;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _f.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'sign me in', wait: false, origin: composer })];
            case 2:
                _f.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Sign in', prompt: 'sign me in' }))];
            case 3:
                _f.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))
                    // A relative path with no folder named is not shown: it would be typed somewhere else, where it does not exist
                ];
            case 4:
                list = _f.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Run the release.', command: 'mods/codopus/bin/release' })];
            case 5:
                bare = _f.sent();
                expect(String(bare.result)).toContain('Not shown');
                _b = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'Run the release.' })];
            case 6:
                _b.apply(void 0, [_f.sent()]).toBeUndefined();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a1', text: 'Sign in to GitHub.', command: 'gh auth login', cwd: '/repo/site' })];
            case 7:
                told = _f.sent();
                expect(String(told.result)).toContain("cd '/repo/site' && gh auth login");
                expect(String(told.result)).not.toContain('Open in Terminal');
                expect(String(told.result)).toContain('nothing opens a terminal here');
                _c = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: "cd '/repo/site' && gh auth login" })];
            case 8:
                _c.apply(void 0, [(_e = (_f.sent())) === null || _e === void 0 ? void 0 : _e.props.mono]).toBe(true);
                _d = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 9:
                _d.apply(void 0, [(_f.sent()).find(function (b) { return b.props.label === 'Open in Terminal'; })]).toBeUndefined();
                expect(terminals).toEqual([]);
                expect(shown.some(function (argv) { return String(argv[1]).endsWith('/open.command'); })).toBe(false);
                return [4 /*yield*/, list.unmount()];
            case 10:
                _f.sent();
                return [2 /*return*/];
        }
    });
}); });
// A press on an ask draws the card answered from the press itself: its buttons and box go in the press's own drawing, before the
// answer is written to the card's file or reaches the work
var askScene = function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var w, hold, fails, list, key, answers;
    var _this = this;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                w = world(on);
                fails = 0;
                on('state.set', function (_, e, next) { return __awaiter(_this, void 0, void 0, function () {
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                if (e.key !== 'todos')
                                    return [2 /*return*/, next(e)
                                        // Refused, as a write another copy beat would be, again and again: the card's file is never written
                                    ];
                                // Refused, as a write another copy beat would be, again and again: the card's file is never written
                                if (fails > 0) {
                                    fails -= 1;
                                    return [2 /*return*/, { value: { isSet: false, version: -1 } }];
                                }
                                if (!hold) return [3 /*break*/, 2];
                                return [4 /*yield*/, hold];
                            case 1:
                                _a.sent();
                                _a.label = 2;
                            case 2: return [2 /*return*/, next(e)];
                        }
                    });
                }); });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _a.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'release it', wait: false, origin: composer })];
            case 2:
                _a.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Ship the branch', prompt: 'ship it' }))];
            case 3:
                _a.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _a.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Release the branch?', choices: ['Release it', 'Fix it first'] })];
            case 5:
                _a.sent();
                key = function (label) { return __awaiter(_this, void 0, void 0, function () {
                    var _a;
                    var _this = this;
                    var _b, _c;
                    return __generator(this, function (_d) {
                        switch (_d.label) {
                            case 0:
                                _a = String;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                                            case 1: return [2 /*return*/, (_a.sent()).find(function (b) { return b.props.label === label; })];
                                        }
                                    }); }); })];
                            case 1: return [2 /*return*/, _a.apply(void 0, [(_c = (_b = (_d.sent())) === null || _b === void 0 ? void 0 : _b.key) !== null && _c !== void 0 ? _c : ''])];
                        }
                    });
                }); };
                answers = function () { return w.appended.filter(function (line) { return line.startsWith('a1: ') && line.includes('in answer to your question'); }); };
                return [2 /*return*/, __assign(__assign({}, w), { list: list, key: key, answers: answers, holdWrites: function (until) { return void (hold = until); }, failWrites: function (n) { return void (fails = n); }, freeWrites: function () { return void (hold = undefined); } })];
        }
    });
}); };
test("a press on an ask shows it answered in the press's own drawing, before the answer is written, with no buttons or box left", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var s, release, free, pressing, _a, _b, _c, _d, _e, _f, line;
    var _this = this;
    var _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0: return [4 /*yield*/, askScene($, on)];
            case 1:
                s = _j.sent();
                return [4 /*yield*/, s.key('Release it')];
            case 2:
                release = _j.sent();
                free = function () { return undefined; };
                s.holdWrites(new Promise(function (done) { return (free = done); }));
                pressing = s.list.press({ key: release });
                // The card's file is not yet written: the card says what was pressed, and nothing is left to press
                _a = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, s.list.find({ type: 'Text', text: '✓ You answered “Release it”' })];
                    }); }); })];
            case 3:
                // The card's file is not yet written: the card says what was pressed, and nothing is left to press
                _a.apply(void 0, [(_g = (_j.sent())) === null || _g === void 0 ? void 0 : _g.props.dimColor]).toBe(true);
                _b = expect;
                return [4 /*yield*/, s.list.findAll({ type: 'Button' })];
            case 4:
                _b.apply(void 0, [(_j.sent()).some(function (b) { var _a; return String((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith('ask-a1-'); })]).toBe(false);
                _c = expect;
                return [4 /*yield*/, s.list.findAll({ type: 'Input' })];
            case 5:
                _c.apply(void 0, [(_j.sent()).some(function (one) { var _a; return /-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })]).toBe(false);
                _d = expect;
                return [4 /*yield*/, s.list.find({ type: 'Text', text: 'Question' })];
            case 6:
                _d.apply(void 0, [_j.sent()]).toBeUndefined();
                _e = expect;
                return [4 /*yield*/, s.list.find({ type: 'Text', text: 'Release the branch?' })];
            case 7:
                _e.apply(void 0, [(_h = (_j.sent())) === null || _h === void 0 ? void 0 : _h.props.dimColor]).toBe(true);
                expect(s.answers()).toEqual([]);
                s.freeWrites();
                free();
                return [4 /*yield*/, pressing];
            case 8:
                _j.sent();
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (s.answers().length ? s.answers() : undefined)];
                    }); }); })];
            case 9:
                _f.apply(void 0, [_j.sent()]).toHaveLength(1);
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, s.list.find({ type: 'Text', text: /^✓ You answered “Release it”/ })];
                    }); }); })];
            case 10:
                line = _j.sent();
                expect([line === null || line === void 0 ? void 0 : line.text, line === null || line === void 0 ? void 0 : line.props.dimColor, line === null || line === void 0 ? void 0 : line.props.color]).toEqual(['✓ You answered “Release it”', true, undefined]);
                return [2 /*return*/];
        }
    });
}); });
test('an answer that could not be written says so on the card and puts its buttons back; pressed again it goes', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var s, order, _a, release, _b, _c, _d, again, _e, _f;
    var _this = this;
    var _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0: return [4 /*yield*/, askScene($, on)
                // Another work asks after it: newer, it goes under
            ];
            case 1:
                s = _h.sent();
                // Another work asks after it: newer, it goes under
                return [4 /*yield*/, s.clock.advance(1000)];
            case 2:
                // Another work asks after it: newer, it goes under
                _h.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Draw the logo', prompt: 'draw it' }))];
            case 3:
                _h.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a2', text: 'Which logo?', choices: ['Round', 'Square'] })];
            case 4:
                _h.sent();
                order = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, s.list.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return one.text; }).filter(function (text) { return text === 'Which logo?' || text === 'Release the branch?'; })];
                    }
                }); }); };
                _a = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, order()];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 2 ? order() : undefined)];
                        }
                    }); }); })];
            case 5:
                _a.apply(void 0, [_h.sent()]).toEqual(['Release the branch?', 'Which logo?']);
                return [4 /*yield*/, s.key('Release it')];
            case 6:
                release = _h.sent();
                return [4 /*yield*/, s.clock.advance(1000)];
            case 7:
                _h.sent();
                s.failWrites(1000);
                return [4 /*yield*/, s.list.press({ key: release }).catch(function () { return undefined; })];
            case 8:
                _h.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, s.list.find({ type: 'Text', text: "Couldn't send “Release it” · press it again" })];
                    }); }); })];
            case 9:
                _b.apply(void 0, [(_g = (_h.sent())) === null || _g === void 0 ? void 0 : _g.props.dimColor]).toBe(true);
                _c = expect;
                return [4 /*yield*/, s.list.find({ type: 'Text', text: /^✓ You answered/ })];
            case 10:
                _c.apply(void 0, [_h.sent()]).toBeUndefined();
                expect(s.answers()).toEqual([]);
                // Its ask back, the card keeps its ask's place above the newer one: a failed press never moves it
                _d = expect;
                return [4 /*yield*/, order()];
            case 11:
                // Its ask back, the card keeps its ask's place above the newer one: a failed press never moves it
                _d.apply(void 0, [_h.sent()]).toEqual(['Release the branch?', 'Which logo?']);
                // Its buttons are back, and a press now answers it
                s.failWrites(0);
                return [4 /*yield*/, s.key('Release it')];
            case 12:
                again = _h.sent();
                expect(again).not.toBe('');
                return [4 /*yield*/, s.list.press({ key: again })];
            case 13:
                _h.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (s.answers().length ? s.answers() : undefined)];
                    }); }); })];
            case 14:
                _e.apply(void 0, [_h.sent()]).toHaveLength(1);
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, s.list.find({ type: 'Text', text: '✓ You answered “Release it”' })];
                    }); }); })];
            case 15:
                _f.apply(void 0, [_h.sent()]).toBeDefined();
                return [2 /*return*/];
        }
    });
}); });
test('two presses on an ask, the second on the drawing before the first was taken, send one answer', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var s, release, other, free, first, second, third, _a;
    var _this = this;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, askScene($, on)];
            case 1:
                s = _b.sent();
                return [4 /*yield*/, s.key('Release it')];
            case 2:
                release = _b.sent();
                return [4 /*yield*/, s.key('Fix it first')];
            case 3:
                other = _b.sent();
                free = function () { return undefined; };
                s.holdWrites(new Promise(function (done) { return (free = done); }));
                first = s.list.press({ key: release });
                second = s.list.press({ key: other }).catch(function () { return undefined; });
                third = s.list.press({ key: release }).catch(function () { return undefined; });
                s.freeWrites();
                free();
                return [4 /*yield*/, Promise.all([first, second, third])];
            case 4:
                _b.sent();
                _a = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (s.answers().length ? s.answers() : undefined)];
                    }); }); })];
            case 5:
                _a.apply(void 0, [_b.sent()]).toHaveLength(1);
                expect(s.answers()[0]).toContain('pressed "Release it"');
                return [4 /*yield*/, new Promise(function (done) { return setTimeout(done, 50); })];
            case 6:
                _b.sent();
                expect(s.answers()).toHaveLength(1);
                return [2 /*return*/];
        }
    });
}); });
// What the panel reads, written in a minute, and how many seconds of it the panel was drawn afresh in: each one the app builds whole
// again, under the pointer
var watchWrites = function (on) {
    var writes = {};
    var counting = { isOn: false };
    on('ui.invalidate', function (_, e, next) { var _a; return ((counting.isOn && (writes.invalidate = ((_a = writes.invalidate) !== null && _a !== void 0 ? _a : 0) + 1)), next(e)); });
    on('state.set', function (_, e, next) {
        var _a, _b, _c, _d;
        var key = (_c = (_a = e.key) !== null && _a !== void 0 ? _a : (_b = e.ref) === null || _b === void 0 ? void 0 : _b.key) !== null && _c !== void 0 ? _c : Object.keys(e).join(',');
        if (counting.isOn)
            writes[key] = ((_d = writes[key]) !== null && _d !== void 0 ? _d : 0) + 1;
        return next(e);
    });
    return { writes: writes, counting: counting };
};
test('with work running and nothing new, the panel is drawn afresh only every ten seconds and nothing it reads is written over with the same: the 15 Nov hover that flickered each second', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var clock, _a, writes, counting, list, drawings, i, _b, _c, _d, _e, _f;
    var _g, _h, _j;
    return __generator(this, function (_k) {
        switch (_k.label) {
            case 0:
                clock = world(on).clock;
                _a = watchWrites(on), writes = _a.writes, counting = _a.counting;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _k.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'check the ears', wait: false, origin: composer })];
            case 2:
                _k.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'check the ears' }))];
            case 3:
                _k.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _k.sent();
                return [4 /*yield*/, clock.advance(2000)];
            case 5:
                _k.sent();
                counting.isOn = true;
                drawings = new Set();
                i = 0;
                _k.label = 6;
            case 6:
                if (!(i < 60)) return [3 /*break*/, 10];
                return [4 /*yield*/, clock.advance(1000)];
            case 7:
                _k.sent();
                _c = (_b = drawings).add;
                _e = (_d = JSON).stringify;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 8:
                (_c.apply(_b, [_e.apply(_d, [(_k.sent()).map(function (one) { return one.text; })])]));
                _k.label = 9;
            case 9:
                i++;
                return [3 /*break*/, 6];
            case 10:
                // Nothing the panel reads is written: the times move by the mod's own call, every ten seconds
                expect({ tick: (_g = writes.tick) !== null && _g !== void 0 ? _g : 0, todos: (_h = writes.todos) !== null && _h !== void 0 ? _h : 0 }).toEqual({ tick: 0, todos: 0 });
                expect((_j = writes.invalidate) !== null && _j !== void 0 ? _j : 0).toBeLessThanOrEqual(7);
                expect(drawings.size).toBeLessThanOrEqual(7);
                expect(drawings.size).toBeGreaterThanOrEqual(5);
                // Anything new still shows at once
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n1', agentId: 'a1', text: 'I am looking at the left ear.' })];
            case 11:
                // Anything new still shows at once
                _k.sent();
                _f = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'I am looking at the left ear.' })];
            case 12:
                _f.apply(void 0, [_k.sent()]).toBeDefined();
                return [4 /*yield*/, list.unmount()];
            case 13:
                _k.sent();
                return [2 /*return*/];
        }
    });
}); });
test('with nothing running the panel is not drawn again at all, so what is under the pointer stays as it is and a press reaches it', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var clock, _a, writes, counting, list, i;
    var _b, _c, _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                clock = world(on).clock;
                _a = watchWrites(on), writes = _a.writes, counting = _a.counting;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _e.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'check the ears', wait: false, origin: composer })];
            case 2:
                _e.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'check the ears' }))];
            case 3:
                _e.sent();
                return [4 /*yield*/, $.turn.complete({ answer: 'Ears checked.', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', agentId: 'a1' })];
            case 4:
                _e.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 5:
                list = _e.sent();
                return [4 /*yield*/, clock.advance(120000)];
            case 6:
                _e.sent();
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 7:
                _e.sent();
                counting.isOn = true;
                i = 0;
                _e.label = 8;
            case 8:
                if (!(i < 60)) return [3 /*break*/, 12];
                return [4 /*yield*/, clock.advance(1000)];
            case 9:
                _e.sent();
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 10:
                (_e.sent());
                _e.label = 11;
            case 11:
                i++;
                return [3 /*break*/, 8];
            case 12:
                expect((_b = writes.invalidate) !== null && _b !== void 0 ? _b : 0).toBe(0);
                expect({ tick: (_c = writes.tick) !== null && _c !== void 0 ? _c : 0, todos: (_d = writes.todos) !== null && _d !== void 0 ? _d : 0 }).toEqual({ tick: 0, todos: 0 });
                return [4 /*yield*/, list.unmount()];
            case 13:
                _e.sent();
                return [2 /*return*/];
        }
    });
}); });
test('while the person uses the panel its running times stand still, and move again once they stop; an ask that comes meanwhile shows at once', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var clock, _a, writes, counting, list, title, tall, still, _b, _c, i, _d, _e, _f, _g, _h, _j, _k, _l, _m, i, _o, asked, _p, _q, _r, _s, _t, _u, _v;
    var _w;
    var _this = this;
    var _x, _y, _z, _0;
    return __generator(this, function (_1) {
        switch (_1.label) {
            case 0:
                clock = world(on).clock;
                _a = watchWrites(on), writes = _a.writes, counting = _a.counting;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _1.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'two pieces of work', wait: false, origin: composer })];
            case 2:
                _1.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'check the ears' }))];
            case 3:
                _1.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the nose', prompt: 'nose' }))
                    // (scrolled down: at the top only the running times stand still)
                ];
            case 4:
                _1.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { scroll: { offset: 20, bodyRows: 50 } }), surface: 'desktop' }))
                    // The list was 140 rows long a moment ago, as the app said on a scroll then
                ];
            case 5:
                list = _1.sent();
                // The list was 140 rows long a moment ago, as the app said on a scroll then
                return [4 /*yield*/, $.ui.scroll({ component: 'Pane', requestId: LIST.requestId, offset: 20, by: 1, bodyRows: 50, contentRows: 140, origin: { kind: 'person' } }).catch(function () { return undefined; })];
            case 6:
                // The list was 140 rows long a moment ago, as the app said on a scroll then
                _1.sent();
                return [4 /*yield*/, clock.advance(12000)];
            case 7:
                _1.sent();
                return [4 /*yield*/, list.findAll({ type: 'Text' })
                    // A press in the panel: drawn once for what it did, then still while the person is at it
                ];
            case 8:
                _1.sent();
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 9:
                title = (_1.sent()).find(function (b) { var _a; return ((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith('open-'); });
                expect(title).toBeDefined();
                return [4 /*yield*/, list.press({ key: (_x = title === null || title === void 0 ? void 0 : title.key) !== null && _x !== void 0 ? _x : '' })];
            case 10:
                _1.sent();
                return [4 /*yield*/, list.findAll({ type: 'Text' })
                    // Scrolled down by the person, who sees rows 20 to 70 of a list the app says is 90 rows tall: drawn at its own height, never held
                    // taller, whatever the list once was or the app says (16 Nov: held at its longest moment, it left blank space under three cards;
                    // 19 Nov: held at the bottom of the view, it left blank under the list after an answer)
                ];
            case 11:
                _1.sent();
                // Scrolled down by the person, who sees rows 20 to 70 of a list the app says is 90 rows tall: drawn at its own height, never held
                // taller, whatever the list once was or the app says (16 Nov: held at its longest moment, it left blank space under three cards;
                // 19 Nov: held at the bottom of the view, it left blank under the list after an answer)
                return [4 /*yield*/, $.ui.scroll({ component: 'Pane', requestId: LIST.requestId, offset: 20, by: 20, bodyRows: 50, contentRows: 90, origin: { kind: 'person' } }).catch(function () { return undefined; })];
            case 12:
                // Scrolled down by the person, who sees rows 20 to 70 of a list the app says is 90 rows tall: drawn at its own height, never held
                // taller, whatever the list once was or the app says (16 Nov: held at its longest moment, it left blank space under three cards;
                // 19 Nov: held at the bottom of the view, it left blank under the list after an answer)
                _1.sent();
                tall = function () { return __awaiter(_this, void 0, void 0, function () { var _a; var _b, _c; return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            _a = Number;
                            return [4 /*yield*/, list.find({ type: 'Box' })];
                        case 1: return [2 /*return*/, _a.apply(void 0, [(_c = (_b = (_d.sent())) === null || _b === void 0 ? void 0 : _b.props.minHeight) !== null && _c !== void 0 ? _c : 0])];
                    }
                }); }); };
                counting.isOn = true;
                _c = (_b = JSON).stringify;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 13:
                still = _c.apply(_b, [(_1.sent()).map(function (one) { return one.text; })]);
                // Work writes a line and new work starts while the person is at it: nothing above the pointer moves (16 Nov, the button under it
                // moved by up to 184 px as cards grew and shrank)
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n1', agentId: 'a1', text: 'Halfway through the ears.' })];
            case 14:
                // Work writes a line and new work starts while the person is at it: nothing above the pointer moves (16 Nov, the button under it
                // moved by up to 184 px as cards grew and shrank)
                _1.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the chin', prompt: 'chin' }))];
            case 15:
                _1.sent();
                i = 0;
                _1.label = 16;
            case 16:
                if (!(i < 13)) return [3 /*break*/, 20];
                return [4 /*yield*/, clock.advance(1000)];
            case 17:
                _1.sent();
                _d = expect;
                _f = (_e = JSON).stringify;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 18:
                (_d.apply(void 0, [_f.apply(_e, [(_1.sent()).map(function (one) { return one.text; })])]).toBe(still));
                _1.label = 19;
            case 19:
                i++;
                return [3 /*break*/, 16];
            case 20: 
            // An ask comes: shown at once all the same
            return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a2', text: 'May I go on?', choices: ['Approve'] })];
            case 21:
                // An ask comes: shown at once all the same
                _1.sent();
                _g = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'May I go on?' })];
            case 22:
                _g.apply(void 0, [_1.sent()]).toBeDefined();
                _h = expect;
                return [4 /*yield*/, tall()];
            case 23:
                _h.apply(void 0, [_1.sent()]).toBe(50);
                _k = (_j = list).press;
                _w = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 24: 
            // Answered there, scrolled down and in use, with cards above and below it: the card closes up at once under its grey line, and
            // no empty space is left in it or under the list at any moment after (19 Nov, Dima's screenshot: a working card's "✓ You
            // answered" with a pane's height of blank under it)
            return [4 /*yield*/, _k.apply(_j, [(_w.key = (_z = (_y = (_1.sent()).find(function (b) { return b.props.label === 'Approve'; })) === null || _y === void 0 ? void 0 : _y.key) !== null && _z !== void 0 ? _z : '', _w)])];
            case 25:
                // Answered there, scrolled down and in use, with cards above and below it: the card closes up at once under its grey line, and
                // no empty space is left in it or under the list at any moment after (19 Nov, Dima's screenshot: a working card's "✓ You
                // answered" with a pane's height of blank under it)
                _1.sent();
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You answered “Approve”' })];
                    }); }); })];
            case 26:
                _l.apply(void 0, [_1.sent()]).toBeDefined();
                _m = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: 'May I go on?' })];
            case 27:
                _m.apply(void 0, [(_0 = (_1.sent())) === null || _0 === void 0 ? void 0 : _0.props.dimColor]).toBe(true);
                i = 0;
                _1.label = 28;
            case 28:
                if (!(i < 4)) return [3 /*break*/, 32];
                _o = expect;
                return [4 /*yield*/, emptySpace(list, 50)];
            case 29:
                _o.apply(void 0, [_1.sent()]).toEqual([]);
                return [4 /*yield*/, clock.advance(1000)];
            case 30:
                (_1.sent());
                _1.label = 31;
            case 31:
                i++;
                return [3 /*break*/, 28];
            case 32:
                _q = (_p = JSON).stringify;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 33:
                asked = _q.apply(_p, [(_1.sent()).map(function (one) { return one.text; })]);
                return [4 /*yield*/, clock.advance(30000)];
            case 34:
                _1.sent();
                _r = expect;
                _t = (_s = JSON).stringify;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 35:
                _r.apply(void 0, [_t.apply(_s, [(_1.sent()).map(function (one) { return one.text; })])]).not.toBe(asked);
                // with what came meanwhile, and its own height again
                _u = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Check the chin' })];
                    }); }); })];
            case 36:
                // with what came meanwhile, and its own height again
                _u.apply(void 0, [_1.sent()]).toBeDefined();
                _v = expect;
                return [4 /*yield*/, tall()];
            case 37:
                _v.apply(void 0, [_1.sent()]).toBe(50);
                return [4 /*yield*/, list.unmount()];
            case 38:
                _1.sent();
                return [2 /*return*/];
        }
    });
}); });
// One line of pictures for a pane: the app asks for the panel with the view at the top and scrolled down in turn as a card changes
// its height, and each once kept a picture of its own age
test('a card never goes back to an older picture once a newer one was shown, however the view moves between the top and scrolled down, and its answered question leaves no space: the 19 Nov card that "went big, then small, then big again" after Release it, and the space after Release it', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, appended, clock, DOWN, TOP, pane, viewAt, card, release, _b, _c, _d, answered, _e, now, _i, _f, where, _g, later, _h, _j, where, _k, STAGES, stageNow, seen, look, _l, _m, _o, i;
    var _p;
    var _this = this;
    var _q, _r, _s;
    return __generator(this, function (_t) {
        switch (_t.label) {
            case 0:
                _a = world(on), files = _a.files, appended = _a.appended, clock = _a.clock;
                files.set('/repo/wt/.release', 'mods/codopus/bin/release');
                files.set('git:top', '/repo/wt');
                files.set('git:branch', 'fix-nose');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _t.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'fix the nose', wait: false, origin: composer })];
            case 2:
                _t.sent();
                return [4 /*yield*/, $.agent.spawn(__assign({}, spawn))];
            case 3:
                _t.sent();
                DOWN = __assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { scroll: { offset: 6, bodyRows: 20 } }), surface: 'desktop' });
                TOP = __assign(__assign({}, LIST), { surface: 'desktop' });
                return [4 /*yield*/, $.ui.mount(DOWN)
                    // (the app asks for the same pane again with the view elsewhere)
                ];
            case 4:
                pane = _t.sent();
                viewAt = function (where) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.unmount()];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, $.ui.mount(where)];
                        case 2: return [2 /*return*/, ((pane = _a.sent()))];
                    }
                }); }); };
                card = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return one.text; }).filter(function (text) { return !/Codopus|^v\d|chat/.test(text !== null && text !== void 0 ? text : ''); })];
                    }
                }); }); };
                return [4 /*yield*/, $.ui.scroll({ component: 'Pane', requestId: LIST.requestId, offset: 6, by: 1, bodyRows: 20, contentRows: 40, origin: { kind: 'person' } }).catch(function () { return undefined; })];
            case 5:
                _t.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__todo', tool_use_id: 't1', agentId: 'a1', item: 'Ask you before releasing', state: 'doing' })];
            case 6:
                _t.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n1', agentId: 'a1', text: 'Built and tested.' })];
            case 7:
                _t.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Release the nose fix?', details: 'It straightens the nose.', choices: ['Release it'], release: '/repo/wt' })];
            case 8:
                _t.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, pane.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (b) { return b.props.label === 'Release it'; })];
                        }
                    }); }); })];
            case 9:
                release = _t.sent();
                return [4 /*yield*/, clock.advance(4000)];
            case 10:
                _t.sent();
                return [4 /*yield*/, pane.press({ key: (_q = release === null || release === void 0 ? void 0 : release.key) !== null && _q !== void 0 ? _q : '' })];
            case 11:
                _t.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.includes('pressed "Release it"'); })];
                    }); }); })];
            case 12:
                _b.apply(void 0, [_t.sent()]).toBeDefined();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, pane.find({ type: 'Text', text: '✓ You answered “Release it”' })];
                    }); }); })];
            case 13:
                _c.apply(void 0, [_t.sent()]).toBeDefined();
                // with no space held under it
                _d = expect;
                return [4 /*yield*/, emptySpace(pane, 20)];
            case 14:
                // with no space held under it
                _d.apply(void 0, [_t.sent()]).toEqual([]);
                return [4 /*yield*/, clock.advance(1000)];
            case 15:
                _t.sent();
                return [4 /*yield*/, card()];
            case 16:
                answered = _t.sent();
                expect(answered).toContain('Built and tested.');
                // The task carries on while the person is still at the panel: its last to-do is ticked, so its card gets shorter
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__todo', tool_use_id: 't2', agentId: 'a1', item: 'Ask you before releasing', state: 'done' })];
            case 17:
                // The task carries on while the person is still at the panel: its last to-do is ticked, so its card gets shorter
                _t.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n2', agentId: 'a1', text: 'Releasing the nose fix.' })
                    // Scrolled down and in use, the picture on screen stays as it was
                ];
            case 18:
                _t.sent();
                // Scrolled down and in use, the picture on screen stays as it was
                _e = expect;
                return [4 /*yield*/, card()];
            case 19:
                // Scrolled down and in use, the picture on screen stays as it was
                _e.apply(void 0, [_t.sent()]).toEqual(answered);
                // The view comes to the top, as when the list gets shorter under it: the card as it is now
                return [4 /*yield*/, viewAt(TOP)];
            case 20:
                // The view comes to the top, as when the list gets shorter under it: the card as it is now
                _t.sent();
                return [4 /*yield*/, card()];
            case 21:
                now = _t.sent();
                expect(now).toContain('Releasing the nose fix.');
                expect(now).not.toContain('Ask you before releasing');
                _i = 0, _f = [DOWN, TOP, DOWN];
                _t.label = 22;
            case 22:
                if (!(_i < _f.length)) return [3 /*break*/, 26];
                where = _f[_i];
                return [4 /*yield*/, viewAt(where)];
            case 23:
                _t.sent();
                _g = expect;
                return [4 /*yield*/, card()];
            case 24:
                (_g.apply(void 0, [_t.sent()]).toEqual(now));
                _t.label = 25;
            case 25:
                _i++;
                return [3 /*break*/, 22];
            case 26: return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n3', agentId: 'a1', text: 'Released as 1.2.3' })];
            case 27:
                _t.sent();
                return [4 /*yield*/, viewAt(TOP)];
            case 28:
                _t.sent();
                return [4 /*yield*/, card()];
            case 29:
                later = _t.sent();
                expect(later).toContain('Released as 1.2.3');
                _h = 0, _j = [DOWN, TOP, DOWN];
                _t.label = 30;
            case 30:
                if (!(_h < _j.length)) return [3 /*break*/, 34];
                where = _j[_h];
                return [4 /*yield*/, viewAt(where)];
            case 31:
                _t.sent();
                _k = expect;
                return [4 /*yield*/, card()];
            case 32:
                (_k.apply(void 0, [_t.sent()]).toEqual(later));
                _t.label = 33;
            case 33:
                _h++;
                return [3 /*break*/, 30];
            case 34: 
            // The same through the rest of its life: handed in it is Delivered, Mark as done turns it green where it stands, and it then goes
            // under Done. Each of those is seen once, in that order, wherever the view is when the panel is asked for
            return [4 /*yield*/, steps($, 1, 'claude-fable-5-2', 'a1')];
            case 35:
                // The same through the rest of its life: handed in it is Delivered, Mark as done turns it green where it stands, and it then goes
                // under Done. Each of those is seen once, in that order, wherever the view is when the panel is asked for
                _t.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: 'Released as 1.2.3.' })];
            case 36:
                _t.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 'turn-a1', reason: 'answer', agentId: 'a1' })];
            case 37:
                _t.sent();
                STAGES = ['working', 'delivered', 'done', 'finished'];
                stageNow = function () { return __awaiter(_this, void 0, void 0, function () {
                    var words;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, card()];
                            case 1:
                                words = (_a.sent()).join(' | ');
                                return [2 /*return*/, words.includes('◐ Delivered') ? 'delivered' : words.includes('✓ Done') ? 'done' : words.includes('Releas') ? 'working' : 'finished'];
                        }
                    });
                }); };
                seen = [];
                look = function () { return __awaiter(_this, void 0, void 0, function () {
                    var _i, _a, where, _b, _c;
                    return __generator(this, function (_d) {
                        switch (_d.label) {
                            case 0:
                                _i = 0, _a = [TOP, DOWN, TOP, DOWN];
                                _d.label = 1;
                            case 1:
                                if (!(_i < _a.length)) return [3 /*break*/, 5];
                                where = _a[_i];
                                return [4 /*yield*/, viewAt(where)];
                            case 2:
                                _d.sent();
                                _c = (_b = seen).push;
                                return [4 /*yield*/, stageNow()];
                            case 3:
                                (_c.apply(_b, [_d.sent()]));
                                _d.label = 4;
                            case 4:
                                _i++;
                                return [3 /*break*/, 1];
                            case 5: return [2 /*return*/];
                        }
                    });
                }); };
                return [4 /*yield*/, look()];
            case 38:
                _t.sent();
                expect(seen.at(-1)).toBe('delivered');
                _m = (_l = pane).press;
                _p = {};
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 39: return [4 /*yield*/, _m.apply(_l, [(_p.key = (_s = (_r = (_t.sent()).find(function (b) { return b.props.label === 'Mark as done'; })) === null || _r === void 0 ? void 0 : _r.key) !== null && _s !== void 0 ? _s : '', _p)])];
            case 40:
                _t.sent();
                _o = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, stageNow()];
                            case 1: return [2 /*return*/, ((_a.sent()) === 'done' ? true : undefined)];
                        }
                    }); }); })];
            case 41:
                _o.apply(void 0, [_t.sent()]).toBe(true);
                i = 0;
                _t.label = 42;
            case 42:
                if (!(i < 6)) return [3 /*break*/, 46];
                return [4 /*yield*/, look()];
            case 43:
                _t.sent();
                return [4 /*yield*/, clock.advance(500)];
            case 44:
                (_t.sent());
                _t.label = 45;
            case 45:
                i += 1;
                return [3 /*break*/, 42];
            case 46:
                expect(seen.at(-1)).toBe('finished');
                expect(seen.map(function (stage) { return STAGES.indexOf(stage); })).toEqual(__spreadArray([], seen.map(function (stage) { return STAGES.indexOf(stage); }), true).sort(function (x, y) { return x - y; }));
                expect(__spreadArray([], new Set(seen), true)).toEqual(['delivered', 'done', 'finished']);
                return [4 /*yield*/, pane.unmount()];
            case 47:
                _t.sent();
                return [2 /*return*/];
        }
    });
}); });
test('with only a Details tab in front, or the Servers tab open, the mod still asks for no more than a drawing every ten seconds', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var live, clock, _a, writes, counting, list, details, servers, i;
    var _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                live = [{ id: 'codopus', isShown: true, isPlaced: true }, { id: 'servers', isShown: true, isPlaced: true }];
                clock = world(on, { live: live }).clock;
                _a = watchWrites(on), writes = _a.writes, counting = _a.counting;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'check the ears', wait: false, origin: composer })];
            case 2:
                _d.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'check the ears' }))];
            case 3:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _d.sent();
                return [4 /*yield*/, clock.advance(2000)];
            case 5:
                _d.sent();
                return [4 /*yield*/, list.unmount()];
            case 6:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: 'desktop' }))];
            case 7:
                details = _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'servers', props: __assign(__assign({}, LIST.props), { title: 'Servers' }), surface: 'desktop' }))];
            case 8:
                servers = _d.sent();
                return [4 /*yield*/, clock.advance(2000)];
            case 9:
                _d.sent();
                counting.isOn = true;
                i = 0;
                _d.label = 10;
            case 10:
                if (!(i < 60)) return [3 /*break*/, 14];
                return [4 /*yield*/, clock.advance(1000)];
            case 11:
                _d.sent();
                return [4 /*yield*/, details.findAll({ type: 'Text' })];
            case 12:
                (_d.sent());
                _d.label = 13;
            case 13:
                i++;
                return [3 /*break*/, 10];
            case 14:
                expect((_b = writes.invalidate) !== null && _b !== void 0 ? _b : 0).toBeLessThanOrEqual(7);
                expect((_c = writes.tick) !== null && _c !== void 0 ? _c : 0).toBe(0);
                return [4 /*yield*/, Promise.all([details.unmount(), servers.unmount()])];
            case 15:
                _d.sent();
                return [2 /*return*/];
        }
    });
}); });
test("the panel's recorder writes nothing unless switched on, and switched on writes the drawings, focus and typing as counts, never a letter typed, and switches itself off", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, clock, files, list, box, recorded, _b, _c, _d, _e, _i, _f, text_1, _g, _h, path, text, events, _j, _k, typed, bar, barBox, open, _l, _m, _o, typed, _p, _q, second, barEvents, _r, _s, typed;
    var _t, _u, _v, _w;
    var _this = this;
    var _x, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8;
    return __generator(this, function (_9) {
        switch (_9.label) {
            case 0:
                _a = world(on), clock = _a.clock, files = _a.files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _9.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'check the ears', wait: false, origin: composer })];
            case 2:
                _9.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'check the ears' }))];
            case 3:
                _9.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Which ear first?' })];
            case 4:
                _9.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 5:
                list = _9.sent();
                box = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return /-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                recorded = function () { return __spreadArray([], files.keys(), true).filter(function (path) { return path.includes('/panel-record/'); }); };
                return [4 /*yield*/, clock.advance(3000)];
            case 6:
                _9.sent();
                _c = (_b = list).input;
                _t = {};
                return [4 /*yield*/, box()];
            case 7: return [4 /*yield*/, _c.apply(_b, [(_t.key = (_y = (_x = (_9.sent())) === null || _x === void 0 ? void 0 : _x.key) !== null && _y !== void 0 ? _y : '', _t.text = 'Zebra quartz 7731', _t.kind = 'change', _t)])];
            case 8:
                _9.sent();
                return [4 /*yield*/, clock.advance(3000)];
            case 9:
                _9.sent();
                expect(recorded()).toEqual([]);
                // A switch left from long ago starts nothing, and goes
                files.set("".concat(MEMORY, "/record-panel.on"), '');
                return [4 /*yield*/, clock.advance(3000)];
            case 10:
                _9.sent();
                _e = (_d = list).input;
                _u = {};
                return [4 /*yield*/, box()];
            case 11: return [4 /*yield*/, _e.apply(_d, [(_u.key = (_0 = (_z = (_9.sent())) === null || _z === void 0 ? void 0 : _z.key) !== null && _0 !== void 0 ? _0 : '', _u.text = 'Zebra quartz 7731 more', _u.kind = 'change', _u)])];
            case 12:
                _9.sent();
                return [4 /*yield*/, clock.advance(7000)];
            case 13:
                _9.sent();
                expect(recorded()).toEqual([]);
                expect(files.has("".concat(MEMORY, "/record-panel.on"))).toBe(false);
                files.set("".concat(MEMORY, "/record-panel.on"), '');
                files.set("mtime:".concat(MEMORY, "/record-panel.on"), String(1700000016000));
                return [4 /*yield*/, clock.advance(3000)];
            case 14:
                _9.sent();
                return [4 /*yield*/, box()
                    // (the switch is looked for beside the drawing that found the look due, never before it: the recording begins a moment after)
                ];
            case 15:
                _9.sent();
                // (the switch is looked for beside the drawing that found the look due, never before it: the recording begins a moment after)
                return [4 /*yield*/, list.redraw()];
            case 16:
                // (the switch is looked for beside the drawing that found the look due, never before it: the recording begins a moment after)
                _9.sent();
                return [4 /*yield*/, clock.advance(100)];
            case 17:
                _9.sent();
                _i = 0, _f = ['Q', 'Qu', 'Quiet lynx 4419'];
                _9.label = 18;
            case 18:
                if (!(_i < _f.length)) return [3 /*break*/, 22];
                text_1 = _f[_i];
                _h = (_g = list).input;
                _v = {};
                return [4 /*yield*/, box()];
            case 19: return [4 /*yield*/, _h.apply(_g, [(_v.key = (_2 = (_1 = (_9.sent())) === null || _1 === void 0 ? void 0 : _1.key) !== null && _2 !== void 0 ? _2 : '', _v.text = text_1, _v.kind = 'change', _v)])];
            case 20:
                _9.sent();
                _9.label = 21;
            case 21:
                _i++;
                return [3 /*break*/, 18];
            case 22: return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n1', agentId: 'a1', text: 'Looking at the left ear.' })];
            case 23:
                _9.sent();
                return [4 /*yield*/, clock.advance(200000)];
            case 24:
                _9.sent();
                return [4 /*yield*/, box()];
            case 25:
                _9.sent();
                return [4 /*yield*/, clock.advance(3000)];
            case 26:
                _9.sent();
                path = recorded()[0];
                text = (_3 = files.get(path !== null && path !== void 0 ? path : '')) !== null && _3 !== void 0 ? _3 : '';
                events = text.trim().split('\n').map(function (line) { return JSON.parse(line); });
                expect(events.some(function (one) { return one.ev === 'render'; })).toBe(true);
                // The reply box is found in the drawing, by its key and where it sits among the drawing's elements
                expect(events.some(function (one) { var _a; return (_a = one.inputs) === null || _a === void 0 ? void 0 : _a.some(function (input) { return /-reply-/.test(input.key); }); })).toBe(true);
                expect(events.filter(function (one) { return one.ev === 'input'; }).map(function (one) { return one.count; })).toEqual([1, 2, 3]);
                for (_j = 0, _k = ['Quiet', 'lynx', '4419', 'Zebra', 'quartz', '7731', 'Qu"']; _j < _k.length; _j++) {
                    typed = _k[_j];
                    expect(text.includes(typed)).toBe(false);
                }
                expect(files.has("".concat(MEMORY, "/record-panel.on"))).toBe(false);
                // The bar above the prompt, where the desktop's reply box is drawn, is recorded the same way: its drawings with the box in them,
                // typing there as counts, and the panel's drawings beside it, which hold no reply box
                files.set("".concat(MEMORY, "/record-panel.on"), '');
                files.set("mtime:".concat(MEMORY, "/record-panel.on"), String(clock.now()));
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 27:
                bar = _9.sent();
                barBox = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, bar.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return /-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                return [4 /*yield*/, clock.advance(3000)];
            case 28:
                _9.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (b) { return b.props.label === 'Answer in words'; })];
                        }
                    }); }); })];
            case 29:
                open = _9.sent();
                return [4 /*yield*/, list.press({ key: (_4 = open === null || open === void 0 ? void 0 : open.key) !== null && _4 !== void 0 ? _4 : '' })];
            case 30:
                _9.sent();
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, barBox()];
                    }); }); })];
            case 31:
                _l.apply(void 0, [_9.sent()]).toBeDefined();
                return [4 /*yield*/, box()];
            case 32:
                _9.sent();
                _m = 0, _o = ['M', 'Mo', 'Mossy heron 2203'];
                _9.label = 33;
            case 33:
                if (!(_m < _o.length)) return [3 /*break*/, 37];
                typed = _o[_m];
                _q = (_p = bar).input;
                _w = {};
                return [4 /*yield*/, barBox()];
            case 34: return [4 /*yield*/, _q.apply(_p, [(_w.key = (_6 = (_5 = (_9.sent())) === null || _5 === void 0 ? void 0 : _5.key) !== null && _6 !== void 0 ? _6 : '', _w.text = typed, _w.kind = 'change', _w)])];
            case 35:
                _9.sent();
                _9.label = 36;
            case 36:
                _m++;
                return [3 /*break*/, 33];
            case 37: return [4 /*yield*/, clock.advance(200000)];
            case 38:
                _9.sent();
                return [4 /*yield*/, barBox()];
            case 39:
                _9.sent();
                return [4 /*yield*/, clock.advance(3000)];
            case 40:
                _9.sent();
                second = (_8 = files.get((_7 = recorded().find(function (one) { return one !== path; })) !== null && _7 !== void 0 ? _7 : '')) !== null && _8 !== void 0 ? _8 : '';
                barEvents = second.trim().split('\n').filter(Boolean).map(function (line) { return JSON.parse(line); });
                expect(barEvents.some(function (one) { var _a; return one.ev === 'render' && one.component === 'AbovePrompt' && ((_a = one.inputs) === null || _a === void 0 ? void 0 : _a.some(function (input) { return /^band-.*-reply-/.test(input.key); })); })).toBe(true);
                expect(barEvents.filter(function (one) { return one.ev === 'input' && one.site === 'bar'; }).map(function (one) { return one.count; })).toEqual([1, 2, 3]);
                expect(barEvents.some(function (one) { var _a; return one.ev === 'render' && one.component === 'Pane' && ((_a = one.inputs) === null || _a === void 0 ? void 0 : _a.some(function (input) { return /-reply-/.test(input.key); })); })).toBe(false);
                for (_r = 0, _s = ['Mossy', 'heron', '2203']; _r < _s.length; _r++) {
                    typed = _s[_r];
                    expect(second.includes(typed)).toBe(false);
                }
                return [4 /*yield*/, bar.unmount()];
            case 41:
                _9.sent();
                return [4 /*yield*/, list.unmount()];
            case 42:
                _9.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a reply never waits behind a long command: one that may run for minutes is refused with the same call to send in the background, a wait for the person is refused, and a reply given while a short one is held open is taken at once', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, keep, settle, clock, held, files, list, _i, _b, _c, n, description, r, _d, _e, _f, n, description, wait, _loop_3, _g, _h, _j, id, more, _k, _l, _m, id, more, r, box, _o, _p, _q, _r, _, e_2_1, _s;
    var _this = this;
    var _t, e_2, _u, _v;
    var _w, _x, _y, _z, _0;
    return __generator(this, function (_1) {
        switch (_1.label) {
            case 0:
                _a = world(on), keep = _a.keep, settle = _a.settle, clock = _a.clock, held = _a.held, files = _a.files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _1.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'try the reply box', wait: false, origin: composer })];
            case 2:
                _1.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Reply box that never drags the panel', prompt: 'try the reply box' }))];
            case 3:
                _1.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _1.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Try the new reply box and tell me how it feels.', choices: ['It feels right', 'Still wrong'] })
                    // Waits that only mention the person, or come with no question open, are no waits for them
                ];
            case 5:
                _1.sent();
                _i = 0, _b = ['Wait for the preview to come up, then open it for you (30 s)', 'Wait until the page has loaded for you to see', 'Wait for your answer key upload to finish', 'Poll your decision tree training (about 1 min)', 'Wait for your CT scans to download'].entries();
                _1.label = 6;
            case 6:
                if (!(_i < _b.length)) return [3 /*break*/, 9];
                _c = _b[_i], n = _c[0], description = _c[1];
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: "ok".concat(n), agentId: 'a1', command: 'true', description: description })];
            case 7:
                r = (_1.sent());
                expect(r.deny).toBeUndefined();
                _1.label = 8;
            case 8:
                _i++;
                return [3 /*break*/, 6];
            case 9:
                _d = 0, _e = ['Wait for you to try the panel (up to 9 min)', 'Wait for your reply (up to 9 min)', 'Waiting on your answer to the release'].entries();
                _1.label = 10;
            case 10:
                if (!(_d < _e.length)) return [3 /*break*/, 13];
                _f = _e[_d], n = _f[0], description = _f[1];
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: "w".concat(n), agentId: 'a1', command: 'hold record', description: description, timeout: 600000 })];
            case 11:
                wait = (_1.sent());
                expect(wait.deny).toContain('End your step now');
                _1.label = 12;
            case 12:
                _d++;
                return [3 /*break*/, 10];
            case 13:
                expect(held.has('record')).toBe(false);
                // A build, render, browser run or download asking for a longer time limit, or a script of its own asking for one, whatever it
                // prints of how far it is (19 Nov: told to print progress before it could start held open, a wait counted seconds), is
                // refused with the same call to send in the background, never changed on its way (auto mode refuses a call a hook changed after it
                // reviewed it: 484 calls on 16-17 Nov); sent so, it runs as written
                files.set('/repo/sort.py', 'for i, f in enumerate(fs):\n  print(f"progress: {i}/{len(fs)} scans", flush=True)\n');
                _loop_3 = function (id, more) {
                    var r, sent;
                    return __generator(this, function (_2) {
                        switch (_2.label) {
                            case 0: return [4 /*yield*/, $.tool.call(__assign({ tool: 'Bash', tool_use_id: id, agentId: 'a1' }, more))];
                            case 1:
                                r = (_2.sent());
                                expect([id, r.deny]).toEqual([id, expect.stringContaining('Send the same call again with `run_in_background: true` and nothing else changed')]);
                                expect(r.deny).toContain('replies reach you while it runs');
                                expect(__spreadArray([], held.keys(), true).some(function (key) { return key.startsWith(id); })).toBe(false);
                                return [4 /*yield*/, $.tool.call(__assign(__assign({ tool: 'Bash', tool_use_id: "".concat(id, "b"), agentId: 'a1' }, more), { run_in_background: true }))];
                            case 2:
                                sent = (_2.sent());
                                expect([id, sent.deny, (_w = sent.result) === null || _w === void 0 ? void 0 : _w.backgroundTaskId]).toEqual([id, undefined, "bg-".concat(id, "b")]);
                                return [2 /*return*/];
                        }
                    });
                };
                _g = 0, _h = [['s1', { timeout: 600000, command: "/p/mods/codopus/bin/turn 'npm run build'", description: 'Run the build' }], ['s5', { timeout: 600000, command: 'curl -L -o scans.zip https://example.com/scans.zip', description: 'Get the scans' }], ['s7', { timeout: 600000, command: 'python3 /repo/sort.py', description: 'Run the sorting of the scans' }]];
                _1.label = 14;
            case 14:
                if (!(_g < _h.length)) return [3 /*break*/, 17];
                _j = _h[_g], id = _j[0], more = _j[1];
                return [5 /*yield**/, _loop_3(id, more)];
            case 15:
                _1.sent();
                _1.label = 16;
            case 16:
                _g++;
                return [3 /*break*/, 14];
            case 17:
                _k = 0, _l = [['q1', { timeout: 600000, command: 'git push', description: 'Push the branch' }], ['q2', { timeout: 300000, command: 'bash mods/codopus/bin/run-it.test.sh', description: 'Run the runner test' }], ['q3', { timeout: 600000, command: 'rg -n nose /repo', description: 'Look for the nose' }]];
                _1.label = 18;
            case 18:
                if (!(_k < _l.length)) return [3 /*break*/, 21];
                _m = _l[_k], id = _m[0], more = _m[1];
                return [4 /*yield*/, $.tool.call(__assign({ tool: 'Bash', tool_use_id: id, agentId: 'a1' }, more))];
            case 19:
                r = (_1.sent());
                expect([id, r.deny, (_x = r.result) === null || _x === void 0 ? void 0 : _x.backgroundTaskId]).toEqual([id, undefined, undefined]);
                _1.label = 20;
            case 20:
                _k++;
                return [3 /*break*/, 18];
            case 21:
                // A short one is held open as asked; a reply given meanwhile is taken at once, and the card says it in one grey line
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'b1', agentId: 'a1', command: 'hold build', description: 'Run the build' }));
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, held.get('build')];
                    }); }); })];
            case 22:
                _1.sent();
                return [4 /*yield*/, clock.advance(70000)];
            case 23:
                _1.sent();
                return [4 /*yield*/, list.findAll({ type: 'Input' })];
            case 24:
                box = (_1.sent()).find(function (one) { var _a; return /-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); });
                return [4 /*yield*/, list.input({ key: (_y = box === null || box === void 0 ? void 0 : box.key) !== null && _y !== void 0 ? _y : '', text: 'Yep, looks good' })];
            case 25:
                _1.sent();
                _o = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You answered “Yep, looks good”' })];
                    }); }); })];
            case 26:
                _o.apply(void 0, [(_z = (_1.sent())) === null || _z === void 0 ? void 0 : _z.props.dimColor]).toBe(true);
                (_0 = held.get('build')) === null || _0 === void 0 ? void 0 : _0('built');
                _1.label = 27;
            case 27:
                _1.trys.push([27, 32, 33, 38]);
                _p = true, _q = __asyncValues($.turn.step({ turnId: 'turn-2', index: 0, model: 'claude-opus-5-5', messageCount: 2, agentId: 'a1' }));
                _1.label = 28;
            case 28: return [4 /*yield*/, _q.next()];
            case 29:
                if (!(_r = _1.sent(), _t = _r.done, !_t)) return [3 /*break*/, 31];
                _v = _r.value;
                _p = false;
                _ = _v;
                void _;
                _1.label = 30;
            case 30:
                _p = true;
                return [3 /*break*/, 28];
            case 31: return [3 /*break*/, 38];
            case 32:
                e_2_1 = _1.sent();
                e_2 = { error: e_2_1 };
                return [3 /*break*/, 38];
            case 33:
                _1.trys.push([33, , 36, 37]);
                if (!(!_p && !_t && (_u = _q.return))) return [3 /*break*/, 35];
                return [4 /*yield*/, _u.call(_q)];
            case 34:
                _1.sent();
                _1.label = 35;
            case 35: return [3 /*break*/, 37];
            case 36:
                if (e_2) throw e_2.error;
                return [7 /*endfinally*/];
            case 37: return [7 /*endfinally*/];
            case 38:
                _s = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '✓ You answered “Yep, looks good”' })];
                    }); }); })];
            case 39:
                _s.apply(void 0, [_1.sent()]).toBeDefined();
                return [4 /*yield*/, settle()];
            case 40:
                _1.sent();
                return [2 /*return*/];
        }
    });
}); });
test("where the bar above the prompt takes a box, a card's answers end with Answer in words, which opens the one box in that bar and never in the panel or its Details, whose window the app drags to a box that holds the cursor (15 Nov); Close takes it away with what was typed kept; one box at a time; Message on a Done card opens the same box, and what is sent from it starts that task again; nothing is ever put into the chat's own box", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, appended, clock, files, keep, resumed, stopped, submitted, filled, list, details, boxesIn, says, labelled, OPEN, CLOSE, _b, _c, bar, _d, _e, _f, _g, term, _h, _j, _k, _l, _m, _o, shape, _p, _q, _r, _s, boxNumber, numbered, _t, _u, _v, _w, _x, MARK, isShow, scrolled, _y, _z, _0, _1, barDrawings, growing, drawnBefore, typed, _i, _2, _3, n, line, _4, _5, _6, drawnAfter, _7, _8, n, _9, keyBox, _10, _11, first, _12, _13, _14, _15, _16, _17, _18, _19, _20, _21, _22, _23, _24, _25, _26, _27, _28, _29, _30, _31, _32, _33, _34, _35, _36, _37, _38, _39, _40, _41, _42, _43, _44, _45, _46, _47, _48, _49, _50, _51, _52, _53, folded, _54, _55, _56, _57, _58, _59, _60, _61, unfolded, _62, _63, _64, _65, _66, surveyed, _67, again, _68, _69, _70, _71, typedIn, _72, _73, _74, _75, _76, _77, second, _78, _79, _80, _81, _82, _83, _84, _85, _86, _87, _88, _89, _90, _91, _92, _93, _94, _95, _96, _97, _98, _99, shut, five, _100, _101, _102, n, text, _103, _104, _105, _106, _107, _108, _109, key, _110, _111, top, _112, _113, changeBox, changes, toldOfChange, wasSubmitted, _114, _115, _116, opened, _117, _118, _119, _120, _121, _122, _123, _124, again2, sentAt, _125, _126, _127, _128, _129, _, e_3_1, _130, _131, _132, atWork, _133, footOf, _134, _135, _136, view3, viewBox, _137, _138, heads, _139, viewTexts, _140, _141, _142, _143, _144, viewNumber, _145, _146, viewNumbered, _147, _148, n, _149, notes, _150, _151, pasteTile, _152, _153, book, _154, _155, _156, _157, _158, _159, _160, _161, _162, _163, _164, _165, chips, _166, _167, _168, _169, _170, _171, wasStopped, _172, _173, _174, now, _175, _176, _177, _178, _179, _, e_4_1, _180, _181, _182, _183, _184, _185, _186, _187, _188, stopsBefore, _189, _190, _191, _192, _193, resumedBefore, _194, _195, _196, _197;
    var _198, _199, _200, _201, _202, _203, _204, _205, _206, _207, _208, _209, _210, _211, _212, _213, _214, _215, _216, _217, _218, _219, _220, _221, _222, _223, _224, _225, _226, _227, _228, _229, _230, _231, _232, _233, _234, _235;
    var _this = this;
    var _236, e_3, _237, _238, _239, e_4, _240, _241;
    var _242, _243, _244, _245, _246, _247, _248, _249, _250, _251, _252, _253, _254, _255, _256, _257, _258, _259, _260, _261, _262, _263, _264, _265, _266, _267, _268, _269, _270, _271, _272, _273, _274, _275, _276, _277, _278, _279, _280, _281, _282, _283, _284, _285, _286, _287, _288, _289, _290, _291, _292, _293, _294, _295, _296, _297, _298, _299, _300, _301, _302, _303, _304, _305, _306, _307, _308, _309, _310, _311, _312, _313, _314, _315, _316, _317, _318, _319, _320, _321, _322, _323, _324, _325, _326, _327, _328, _329, _330, _331, _332, _333, _334, _335, _336, _337, _338, _339, _340, _341, _342, _343, _344, _345, _346, _347, _348, _349;
    return __generator(this, function (_350) {
        switch (_350.label) {
            case 0:
                _a = world(on, { panes: ['codopus'] }), appended = _a.appended, clock = _a.clock, files = _a.files, keep = _a.keep, resumed = _a.resumed, stopped = _a.stopped, submitted = _a.submitted;
                filled = [];
                on('prompt.fill', function (_, e) { return (filled.push(e.text), { isFilled: true }); });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _350.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'check the ears', wait: false, origin: composer })];
            case 2:
                _350.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the ears', prompt: 'check the ears' }))];
            case 3:
                _350.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Which ear first?', choices: ['Left', 'Right'] })];
            case 4:
                _350.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 5:
                list = _350.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: 'desktop' }))];
            case 6:
                details = _350.sent();
                boxesIn = function (site) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, site.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return /-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                says = function (site, text) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, site.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).some(function (one) { var _a; return text.test((_a = one.text) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                labelled = function (site, label) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, site.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { return b.props.label === label; })];
                    }
                }); }); };
                OPEN = 'Answer in words';
                CLOSE = 'Close';
                // A surface whose bar was never drawn keeps the card's own box: a reply in words can always be typed somewhere
                _b = expect;
                return [4 /*yield*/, boxesIn(list)];
            case 7:
                // A surface whose bar was never drawn keeps the card's own box: a reply in words can always be typed somewhere
                _b.apply(void 0, [(_350.sent()).length]).toBe(1);
                _c = expect;
                return [4 /*yield*/, labelled(list, OPEN)];
            case 8:
                _c.apply(void 0, [(_350.sent()).length]).toBe(0);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 9:
                bar = _350.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, boxesIn(list)];
                            case 1:
                                _a = (_b.sent()).length === 0;
                                if (!_a) return [3 /*break*/, 3];
                                return [4 /*yield*/, boxesIn(details)];
                            case 2:
                                _a = (_b.sent()).length === 0;
                                _b.label = 3;
                            case 3: return [2 /*return*/, (_a ? true : undefined)];
                        }
                    }); }); })];
            case 10:
                _d.apply(void 0, [_350.sent()]).toBe(true);
                _e = expect;
                return [4 /*yield*/, boxesIn(bar)];
            case 11:
                _e.apply(void 0, [(_350.sent()).length]).toBe(0);
                _f = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 12:
                _f.apply(void 0, [(_350.sent()).map(function (b) { return String(b.props.label); }).filter(function (label) { return ['Left', 'Right', OPEN].includes(label); })]).toEqual(['Left', 'Right', OPEN]);
                _g = expect;
                return [4 /*yield*/, labelled(details, OPEN)];
            case 13:
                _g.apply(void 0, [(_350.sent()).length]).toBe(1);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'terminal' }))];
            case 14:
                term = _350.sent();
                _h = expect;
                return [4 /*yield*/, boxesIn(term)];
            case 15:
                _h.apply(void 0, [(_350.sent()).length]).toBe(1);
                _j = expect;
                return [4 /*yield*/, labelled(term, OPEN)];
            case 16:
                _j.apply(void 0, [(_350.sent()).length]).toBe(0);
                return [4 /*yield*/, term.unmount()
                    // Pressed: one box, in the bar, under one line that names the work it goes to, with what Enter does, Send and Close; the card
                    // offers to close it
                ];
            case 17:
                _350.sent();
                _l = (_k = list).press;
                _198 = {};
                return [4 /*yield*/, labelled(list, OPEN)];
            case 18: 
            // Pressed: one box, in the bar, under one line that names the work it goes to, with what Enter does, Send and Close; the card
            // offers to close it
            return [4 /*yield*/, _l.apply(_k, [(_198.key = (_243 = (_242 = (_350.sent())[0]) === null || _242 === void 0 ? void 0 : _242.key) !== null && _243 !== void 0 ? _243 : '', _198)])];
            case 19:
                // Pressed: one box, in the bar, under one line that names the work it goes to, with what Enter does, Send and Close; the card
                // offers to close it
                _350.sent();
                _m = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(bar)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 20:
                _m.apply(void 0, [_350.sent()]).toBe(true);
                _o = expect;
                return [4 /*yield*/, oneBox(bar)];
            case 21:
                _o.apply(void 0, [_350.sent()]).toEqual({ head: '↳ Your answer to “Check the ears”', fields: ['Type your answer'], enter: SENDS, buttons: ['Send', 'Close'] });
                shape = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, bar.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { return ['Send', 'Close'].includes(String(b.props.label)); }).map(function (b) { var _a, _b; return [b.props.label, (_a = b.props.variant) !== null && _a !== void 0 ? _a : null, (_b = b.props.plain) !== null && _b !== void 0 ? _b : null]; })];
                    }
                }); }); };
                _p = expect;
                return [4 /*yield*/, shape()];
            case 22:
                _p.apply(void 0, [_350.sent()]).toEqual([['Send', 'primary', null], ['Close', null, true]]);
                // and Send is the only send: a submitLabel on the box is drawn by the desktop app as a second, small send button beside it
                // (17 Nov, the person: "there are two send buttons. Can you remove the small send button and just keep the big one?")
                _q = expect;
                _r = 'submitLabel';
                return [4 /*yield*/, boxesIn(bar)];
            case 23:
                // and Send is the only send: a submitLabel on the box is drawn by the desktop app as a second, small send button beside it
                // (17 Nov, the person: "there are two send buttons. Can you remove the small send button and just keep the big one?")
                _q.apply(void 0, [_r in ((_245 = (_244 = (_350.sent())[0]) === null || _244 === void 0 ? void 0 : _244.props) !== null && _245 !== void 0 ? _245 : {})]).toBe(false);
                // Four lines tall (17 Nov, the person: "the text box is usually very small")
                _s = expect;
                return [4 /*yield*/, boxesIn(bar)];
            case 24:
                // Four lines tall (17 Nov, the person: "the text box is usually very small")
                _s.apply(void 0, [(_246 = (_350.sent())[0]) === null || _246 === void 0 ? void 0 : _246.props.rows]).toBe(4);
                boxNumber = function () { return __awaiter(_this, void 0, void 0, function () {
                    var found, walk, _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                walk = function (node) {
                                    var _a, _b, _c;
                                    if (Array.isArray(node))
                                        return void node.forEach(walk);
                                    if (!node || typeof node !== 'object')
                                        return;
                                    var one = node;
                                    if (one.type === 'Input' && /-reply-/.test((_b = (_a = one.props) === null || _a === void 0 ? void 0 : _a.key) !== null && _b !== void 0 ? _b : ''))
                                        found = (_c = one.press) === null || _c === void 0 ? void 0 : _c.handle;
                                    walk(one.children);
                                };
                                _a = walk;
                                return [4 /*yield*/, bar.drawn()];
                            case 1:
                                _a.apply(void 0, [_b.sent()]);
                                return [2 /*return*/, found];
                        }
                    });
                }); };
                return [4 /*yield*/, boxNumber()];
            case 25:
                numbered = _350.sent();
                expect(numbered).toBeDefined();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n1', agentId: 'a1', text: 'Looking at the left ear now' })];
            case 26:
                _350.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__todo', tool_use_id: 'n2', agentId: 'a1', item: 'Look at the left ear', state: 'doing' })];
            case 27:
                _350.sent();
                return [4 /*yield*/, clock.advance(1500)];
            case 28:
                _350.sent();
                _t = expect;
                return [4 /*yield*/, boxNumber()];
            case 29:
                _t.apply(void 0, [_350.sent()]).toBe(numbered);
                _u = expect;
                return [4 /*yield*/, boxesIn(list)];
            case 30:
                _v = (_350.sent()).length;
                return [4 /*yield*/, boxesIn(details)];
            case 31:
                _u.apply(void 0, [_v + (_350.sent()).length]).toBe(0);
                _w = expect;
                return [4 /*yield*/, labelled(list, CLOSE)];
            case 32:
                _w.apply(void 0, [(_350.sent()).length]).toBe(1);
                _x = expect;
                return [4 /*yield*/, labelled(list, OPEN)];
            case 33:
                _x.apply(void 0, [(_350.sent()).length]).toBe(0);
                MARK = /^● 1 waiting/;
                isShow = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, labelled(bar, 'Show')];
                        case 1: return [2 /*return*/, (_a.sent()).length > 0];
                    }
                }); }); };
                scrolled = function (offset) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.unmount()];
                        case 1:
                            _a.sent();
                            return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { scroll: { offset: offset, bodyRows: 20 } }), surface: 'desktop' }))];
                        case 2: return [2 /*return*/, ((list = _a.sent()))];
                    }
                }); }); };
                return [4 /*yield*/, scrolled(40)];
            case 34:
                _350.sent();
                _y = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, isShow()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })];
            case 35:
                _y.apply(void 0, [_350.sent()]).toBe(true);
                _z = expect;
                return [4 /*yield*/, bar.find({ type: 'Text', text: MARK })];
            case 36:
                _z.apply(void 0, [_350.sent()]).toBeDefined();
                return [4 /*yield*/, scrolled(0)];
            case 37:
                _350.sent();
                _0 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, isShow()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 38:
                _0.apply(void 0, [_350.sent()]).toBe(true);
                _1 = expect;
                return [4 /*yield*/, bar.find({ type: 'Text', text: MARK })];
            case 39:
                _1.apply(void 0, [_350.sent()]).toBeDefined();
                // Typed in, line after line, while work runs: the bar is never asked for again until the typing stops. The app builds every
                // drawing it is given anew, the box under the cursor too, whose blue ring then fades in again, so a bar drawn again as the box
                // grew a line, or given again as it was for each redraw that work writing its cards asked for, flashed as the person typed (17 Nov,
                // the person: "it starts jittering and flashing blue, not blue, blue, not blue"). The box stays four lines, its text scrolling
                // within, and the same box
                files.set("".concat(MEMORY, "/record-panel.on"), '');
                files.set("mtime:".concat(MEMORY, "/record-panel.on"), String(clock.now()));
                return [4 /*yield*/, clock.advance(2100)];
            case 40:
                _350.sent();
                barDrawings = function () { return __awaiter(_this, void 0, void 0, function () {
                    var path;
                    var _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, clock.advance(2100)];
                            case 1:
                                _b.sent();
                                path = __spreadArray([], files.keys(), true).find(function (one) { return one.includes('/panel-record/'); });
                                return [2 /*return*/, ((_a = files.get(path !== null && path !== void 0 ? path : '')) !== null && _a !== void 0 ? _a : '').trim().split('\n').filter(Boolean).map(function (line) { return JSON.parse(line); }).filter(function (one) { return one.ev === 'render' && one.component === 'AbovePrompt'; }).length];
                        }
                    });
                }); };
                return [4 /*yield*/, boxesIn(bar)];
            case 41:
                growing = (_350.sent())[0];
                return [4 /*yield*/, bar.input({ key: (_247 = growing === null || growing === void 0 ? void 0 : growing.key) !== null && _247 !== void 0 ? _247 : '', text: 'The left.', kind: 'change' })];
            case 42:
                _350.sent();
                return [4 /*yield*/, barDrawings()];
            case 43:
                drawnBefore = _350.sent();
                typed = 'The left.';
                _i = 0, _2 = ['Then the right.', 'Then both, side by side.', 'a long line that wraps '.repeat(30), 'And the scans.', 'Thanks.'].entries();
                _350.label = 44;
            case 44:
                if (!(_i < _2.length)) return [3 /*break*/, 50];
                _3 = _2[_i], n = _3[0], line = _3[1];
                typed = "".concat(typed, "\n").concat(line);
                return [4 /*yield*/, bar.input({ key: (_248 = growing === null || growing === void 0 ? void 0 : growing.key) !== null && _248 !== void 0 ? _248 : '', text: typed, kind: 'change' })];
            case 45:
                _350.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: "t".concat(n), agentId: 'a1', text: "Step ".concat(n, " of the ears") })];
            case 46:
                _350.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__todo', tool_use_id: "u".concat(n), agentId: 'a1', item: "Look at scan ".concat(n), state: 'doing' })];
            case 47:
                _350.sent();
                return [4 /*yield*/, clock.advance(700)];
            case 48:
                _350.sent();
                _350.label = 49;
            case 49:
                _i++;
                return [3 /*break*/, 44];
            case 50:
                _4 = expect;
                return [4 /*yield*/, barDrawings()];
            case 51:
                _4.apply(void 0, [_350.sent()]).toBe(drawnBefore);
                _5 = expect;
                return [4 /*yield*/, boxesIn(bar)];
            case 52:
                _5.apply(void 0, [(_249 = (_350.sent())[0]) === null || _249 === void 0 ? void 0 : _249.props.rows]).toBe(4);
                _6 = expect;
                return [4 /*yield*/, boxesIn(bar)];
            case 53:
                _6.apply(void 0, [(_250 = (_350.sent())[0]) === null || _250 === void 0 ? void 0 : _250.key]).toBe(growing === null || growing === void 0 ? void 0 : growing.key);
                // Half a minute after the last letter the hold ends by itself, as the app may say nothing when the cursor leaves: what was put
                // off is drawn then, once. A letter typed holds it again at once
                return [4 /*yield*/, clock.advance(31000)];
            case 54:
                // Half a minute after the last letter the hold ends by itself, as the app may say nothing when the cursor leaves: what was put
                // off is drawn then, once. A letter typed holds it again at once
                _350.sent();
                return [4 /*yield*/, barDrawings()];
            case 55:
                drawnAfter = _350.sent();
                expect(drawnAfter).toBeGreaterThan(drawnBefore);
                return [4 /*yield*/, bar.input({ key: (_251 = growing === null || growing === void 0 ? void 0 : growing.key) !== null && _251 !== void 0 ? _251 : '', text: "".concat(typed, " More."), kind: 'change' })];
            case 56:
                _350.sent();
                _7 = 0, _8 = [1, 2, 3];
                _350.label = 57;
            case 57:
                if (!(_7 < _8.length)) return [3 /*break*/, 61];
                n = _8[_7];
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: "s".concat(n), agentId: 'a1', text: "Later step ".concat(n) })];
            case 58:
                _350.sent();
                return [4 /*yield*/, clock.advance(5000)];
            case 59:
                _350.sent();
                _350.label = 60;
            case 60:
                _7++;
                return [3 /*break*/, 57];
            case 61:
                _9 = expect;
                return [4 /*yield*/, barDrawings()];
            case 62:
                _9.apply(void 0, [_350.sent()]).toBe(drawnAfter);
                // What newly waits on the person still shows at once: a key box asked for meanwhile is in the panel within a second or two
                void keep($.tool.call({ tool: 'Bash', tool_use_id: 'run-k', agentId: 'a1', command: 'hold /plug/codopus/bin/secret GITHUB_TOKEN here deploy' }));
                keyBox = '7c1e2d3c-4b5a-4987-a654-3210fedcba98';
                files.set("".concat(MEMORY, "/boxes/").concat(keyBox, ".json"), JSON.stringify({ id: keyBox, kind: 'secret', name: 'GITHUB_TOKEN', chat: 'engine-id', at: clock.now() }));
                return [4 /*yield*/, clock.advance(2000)];
            case 63:
                _350.sent();
                _10 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: GITHUB_ASKED })];
                    }); }); })];
            case 64:
                _10.apply(void 0, [_350.sent()]).toBeDefined();
                files.delete("".concat(MEMORY, "/boxes/").concat(keyBox, ".json"));
                return [4 /*yield*/, clock.advance(2000)];
            case 65:
                _350.sent();
                _11 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: GITHUB_ASKED })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 66:
                _11.apply(void 0, [_350.sent()]).toBe(true);
                return [4 /*yield*/, boxesIn(bar)];
            case 67:
                first = (_350.sent())[0];
                return [4 /*yield*/, bar.input({ key: (_252 = first === null || first === void 0 ? void 0 : first.key) !== null && _252 !== void 0 ? _252 : '', text: 'The left, but ke', kind: 'change' })];
            case 68:
                _350.sent();
                return [4 /*yield*/, clock.advance(6000)];
            case 69:
                _350.sent();
                _12 = expect;
                return [4 /*yield*/, boxesIn(bar)];
            case 70:
                _12.apply(void 0, [(_253 = (_350.sent())[0]) === null || _253 === void 0 ? void 0 : _253.key]).toBe(first === null || first === void 0 ? void 0 : first.key);
                _13 = expect;
                return [4 /*yield*/, boxesIn(bar)];
            case 71:
                _13.apply(void 0, [(_255 = (_254 = (_350.sent())[0]) === null || _254 === void 0 ? void 0 : _254.props.value) !== null && _255 !== void 0 ? _255 : '']).toBe('');
                // A letter typed holds the bar as drawn for as long as the box may hold the cursor, past the half minute typing holds the
                // panel: the panel scrolled meanwhile draws nothing new under the cursor. Five minutes after the last letter it is drawn again
                return [4 /*yield*/, scrolled(40)];
            case 72:
                // A letter typed holds the bar as drawn for as long as the box may hold the cursor, past the half minute typing holds the
                // panel: the panel scrolled meanwhile draws nothing new under the cursor. Five minutes after the last letter it is drawn again
                _350.sent();
                return [4 /*yield*/, clock.advance(31000)];
            case 73:
                _350.sent();
                _14 = expect;
                return [4 /*yield*/, isShow()];
            case 74:
                _14.apply(void 0, [_350.sent()]).toBe(false);
                _15 = expect;
                return [4 /*yield*/, boxesIn(bar)];
            case 75:
                _15.apply(void 0, [(_256 = (_350.sent())[0]) === null || _256 === void 0 ? void 0 : _256.key]).toBe(first === null || first === void 0 ? void 0 : first.key);
                return [4 /*yield*/, clock.advance(270000)];
            case 76:
                _350.sent();
                return [4 /*yield*/, scrolled(0)];
            case 77:
                _350.sent();
                return [4 /*yield*/, scrolled(40)];
            case 78:
                _350.sent();
                _16 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, isShow()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })];
            case 79:
                _16.apply(void 0, [_350.sent()]).toBe(true);
                return [4 /*yield*/, scrolled(0)
                    // Closed from the bar: the box is gone and the card offers it again; opened again, what was typed is back
                ];
            case 80:
                _350.sent();
                _18 = (_17 = bar).press;
                _199 = {};
                return [4 /*yield*/, labelled(bar, 'Close')];
            case 81: 
            // Closed from the bar: the box is gone and the card offers it again; opened again, what was typed is back
            return [4 /*yield*/, _18.apply(_17, [(_199.key = (_258 = (_257 = (_350.sent())[0]) === null || _257 === void 0 ? void 0 : _257.key) !== null && _258 !== void 0 ? _258 : '', _199)])];
            case 82:
                // Closed from the bar: the box is gone and the card offers it again; opened again, what was typed is back
                _350.sent();
                _19 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(bar)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 0 ? true : undefined)];
                        }
                    }); }); })];
            case 83:
                _19.apply(void 0, [_350.sent()]).toBe(true);
                _20 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labelled(list, OPEN)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 84:
                _20.apply(void 0, [_350.sent()]).toBe(true);
                _21 = expect;
                return [4 /*yield*/, labelled(list, CLOSE)];
            case 85:
                _21.apply(void 0, [(_350.sent()).length]).toBe(0);
                _23 = (_22 = list).press;
                _200 = {};
                return [4 /*yield*/, labelled(list, OPEN)];
            case 86: return [4 /*yield*/, _23.apply(_22, [(_200.key = (_260 = (_259 = (_350.sent())[0]) === null || _259 === void 0 ? void 0 : _259.key) !== null && _260 !== void 0 ? _260 : '', _200)])];
            case 87:
                _350.sent();
                _24 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, boxesIn(bar)];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())[0]) === null || _a === void 0 ? void 0 : _a.props.value) === 'The left, but ke' ? true : undefined)];
                        }
                    }); }); })];
            case 88:
                _24.apply(void 0, [_350.sent()]).toBe(true);
                _26 = (_25 = list).press;
                _201 = {};
                return [4 /*yield*/, labelled(list, CLOSE)];
            case 89: 
            // Closed from the card, the same
            return [4 /*yield*/, _26.apply(_25, [(_201.key = (_262 = (_261 = (_350.sent())[0]) === null || _261 === void 0 ? void 0 : _261.key) !== null && _262 !== void 0 ? _262 : '', _201)])];
            case 90:
                // Closed from the card, the same
                _350.sent();
                _27 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(bar)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 0 ? true : undefined)];
                        }
                    }); }); })];
            case 91:
                _27.apply(void 0, [_350.sent()]).toBe(true);
                _29 = (_28 = list).press;
                _202 = {};
                return [4 /*yield*/, labelled(list, OPEN)];
            case 92: return [4 /*yield*/, _29.apply(_28, [(_202.key = (_264 = (_263 = (_350.sent())[0]) === null || _263 === void 0 ? void 0 : _263.key) !== null && _264 !== void 0 ? _264 : '', _202)])];
            case 93:
                _350.sent();
                _30 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(bar)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 94:
                _30.apply(void 0, [_350.sent()]).toBe(true);
                // A second piece of work asks while the box is open: the box stays the first card's, and the newer card offers its own
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Sort the invoices', prompt: 'sort the invoices' }))];
            case 95:
                // A second piece of work asks while the box is open: the box stays the first card's, and the newer card offers its own
                _350.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a2', text: 'Which month?', choices: ['October', 'November'] })];
            case 96:
                _350.sent();
                _31 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, labelled(list, OPEN)];
                            case 1:
                                _a = (_b.sent()).length === 1;
                                if (!_a) return [3 /*break*/, 3];
                                return [4 /*yield*/, labelled(list, CLOSE)];
                            case 2:
                                _a = (_b.sent()).length === 1;
                                _b.label = 3;
                            case 3: return [2 /*return*/, (_a ? true : undefined)];
                        }
                    }); }); })];
            case 97:
                _31.apply(void 0, [_350.sent()]).toBe(true);
                _32 = expect;
                return [4 /*yield*/, says(bar, /^↳ Your answer to “Check the ears”$/)];
            case 98:
                _32.apply(void 0, [_350.sent()]).toBe(true);
                _34 = (_33 = list).press;
                _203 = {};
                return [4 /*yield*/, labelled(list, OPEN)];
            case 99: 
            // Opened on the newer card it is that card's, empty; opened on the first again, its half-typed reply is back
            return [4 /*yield*/, _34.apply(_33, [(_203.key = (_266 = (_265 = (_350.sent())[0]) === null || _265 === void 0 ? void 0 : _265.key) !== null && _266 !== void 0 ? _266 : '', _203)])];
            case 100:
                // Opened on the newer card it is that card's, empty; opened on the first again, its half-typed reply is back
                _350.sent();
                _35 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, says(bar, /^↳ Your answer to “Sort the invoices”$/)];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })];
            case 101:
                _35.apply(void 0, [_350.sent()]).toBe(true);
                _36 = expect;
                return [4 /*yield*/, boxesIn(bar)];
            case 102:
                _36.apply(void 0, [(_350.sent()).length]).toBe(1);
                _37 = expect;
                return [4 /*yield*/, boxesIn(bar)];
            case 103:
                _37.apply(void 0, [(_268 = (_267 = (_350.sent())[0]) === null || _267 === void 0 ? void 0 : _267.props.value) !== null && _268 !== void 0 ? _268 : '']).toBe('');
                _39 = (_38 = list).press;
                _204 = {};
                return [4 /*yield*/, labelled(list, OPEN)];
            case 104: return [4 /*yield*/, _39.apply(_38, [(_204.key = (_270 = (_269 = (_350.sent())[0]) === null || _269 === void 0 ? void 0 : _269.key) !== null && _270 !== void 0 ? _270 : '', _204)])];
            case 105:
                _350.sent();
                _40 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, says(bar, /^↳ Your answer to “Check the ears”$/)];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })];
            case 106:
                _40.apply(void 0, [_350.sent()]).toBe(true);
                _41 = expect;
                return [4 /*yield*/, boxesIn(bar)];
            case 107:
                _41.apply(void 0, [(_271 = (_350.sent())[0]) === null || _271 === void 0 ? void 0 : _271.props.value]).toBe('The left, but ke');
                _43 = (_42 = bar).input;
                _205 = {};
                return [4 /*yield*/, boxesIn(bar)];
            case 108: 
            // Sent from the bar with its Send button: it reaches the work in the person's own words, and the box goes with the ask, on to no
            // other card
            return [4 /*yield*/, _43.apply(_42, [(_205.key = (_273 = (_272 = (_350.sent())[0]) === null || _272 === void 0 ? void 0 : _272.key) !== null && _273 !== void 0 ? _273 : '', _205.text = 'The left, but keep the scan', _205.kind = 'change', _205)])];
            case 109:
                // Sent from the bar with its Send button: it reaches the work in the person's own words, and the box goes with the ask, on to no
                // other card
                _350.sent();
                _45 = (_44 = bar).press;
                _206 = {};
                return [4 /*yield*/, labelled(bar, 'Send')];
            case 110: return [4 /*yield*/, _45.apply(_44, [(_206.key = (_275 = (_274 = (_350.sent())[0]) === null || _274 === void 0 ? void 0 : _274.key) !== null && _275 !== void 0 ? _275 : '', _206)])];
            case 111:
                _350.sent();
                _46 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('in their own words: The left, but keep the scan'); })];
                    }); }); })];
            case 112:
                _46.apply(void 0, [_350.sent()]).toBeDefined();
                _47 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(bar)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 0 ? true : undefined)];
                        }
                    }); }); })];
            case 113:
                _47.apply(void 0, [_350.sent()]).toBe(true);
                _48 = expect;
                return [4 /*yield*/, labelled(list, OPEN)];
            case 114:
                _48.apply(void 0, [(_350.sent()).length]).toBe(1);
                // The bar folded by the person with a reply half typed in it: nothing of the bar is on screen, so the card has its own box
                // again, with what was typed, and offers no box elsewhere
                // (pressed once the card has stood still for a moment: the question answered above it went, and a press just then is held back)
                return [4 /*yield*/, clock.advance(2000)];
            case 115:
                // The bar folded by the person with a reply half typed in it: nothing of the bar is on screen, so the card has its own box
                // again, with what was typed, and offers no box elsewhere
                // (pressed once the card has stood still for a moment: the question answered above it went, and a press just then is held back)
                _350.sent();
                _50 = (_49 = list).press;
                _207 = {};
                return [4 /*yield*/, labelled(list, OPEN)];
            case 116: return [4 /*yield*/, _50.apply(_49, [(_207.key = (_277 = (_276 = (_350.sent())[0]) === null || _276 === void 0 ? void 0 : _276.key) !== null && _277 !== void 0 ? _277 : '', _207)])];
            case 117:
                _350.sent();
                _51 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(bar)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 118:
                _51.apply(void 0, [_350.sent()]).toBe(true);
                _53 = (_52 = bar).input;
                _208 = {};
                return [4 /*yield*/, boxesIn(bar)];
            case 119: return [4 /*yield*/, _53.apply(_52, [(_208.key = (_279 = (_278 = (_350.sent())[0]) === null || _278 === void 0 ? void 0 : _278.key) !== null && _279 !== void 0 ? _279 : '', _208.text = 'Nov', _208.kind = 'change', _208)])];
            case 120:
                _350.sent();
                return [4 /*yield*/, bar.unmount()];
            case 121:
                _350.sent();
                return [4 /*yield*/, clock.advance(2000)];
            case 122:
                _350.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { props: __assign(__assign({}, BAND.props), { isCollapsed: true }), surface: 'desktop' }))];
            case 123:
                folded = _350.sent();
                _54 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, boxesIn(list)];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())[0]) === null || _a === void 0 ? void 0 : _a.props.value) === 'Nov' ? true : undefined)];
                        }
                    }); }); })];
            case 124:
                _54.apply(void 0, [_350.sent()]).toBe(true);
                // The card's own box is the block's one field: a box of lines too, which sends by itself, with no Send button beside it
                _55 = expect;
                return [4 /*yield*/, boxesIn(list)];
            case 125:
                // The card's own box is the block's one field: a box of lines too, which sends by itself, with no Send button beside it
                _55.apply(void 0, [(_280 = (_350.sent())[0]) === null || _280 === void 0 ? void 0 : _280.props.rows]).toBe(4);
                _56 = expect;
                return [4 /*yield*/, boxesIn(list)];
            case 126:
                _56.apply(void 0, [(_281 = (_350.sent())[0]) === null || _281 === void 0 ? void 0 : _281.props.placeholder]).toBe(OPEN);
                _57 = expect;
                return [4 /*yield*/, boxesIn(list)];
            case 127:
                _57.apply(void 0, [(_282 = (_350.sent())[0]) === null || _282 === void 0 ? void 0 : _282.props.submitLabel]).toBe('Send');
                _58 = expect;
                return [4 /*yield*/, labelled(list, 'Send')];
            case 128:
                _58.apply(void 0, [(_350.sent()).length]).toBe(0);
                _59 = expect;
                return [4 /*yield*/, boxesIn(folded)];
            case 129:
                _60 = (_350.sent()).length;
                return [4 /*yield*/, labelled(list, OPEN)];
            case 130:
                _61 = _60 + (_350.sent()).length;
                return [4 /*yield*/, labelled(list, CLOSE)];
            case 131:
                _59.apply(void 0, [_61 + (_350.sent()).length]).toBe(0);
                // Unfolded: the box does not open by itself; the card offers it again
                return [4 /*yield*/, folded.unmount()];
            case 132:
                // Unfolded: the box does not open by itself; the card offers it again
                _350.sent();
                return [4 /*yield*/, clock.advance(2000)];
            case 133:
                _350.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 134:
                unfolded = _350.sent();
                _62 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, labelled(list, OPEN)];
                            case 1:
                                _a = (_b.sent()).length === 1;
                                if (!_a) return [3 /*break*/, 3];
                                return [4 /*yield*/, boxesIn(list)];
                            case 2:
                                _a = (_b.sent()).length === 0;
                                _b.label = 3;
                            case 3: return [2 /*return*/, (_a ? true : undefined)];
                        }
                    }); }); })];
            case 135:
                _62.apply(void 0, [_350.sent()]).toBe(true);
                _63 = expect;
                return [4 /*yield*/, boxesIn(unfolded)];
            case 136:
                _63.apply(void 0, [(_350.sent()).length]).toBe(0);
                _65 = (_64 = list).press;
                _209 = {};
                return [4 /*yield*/, labelled(list, OPEN)];
            case 137: 
            // One of the app's surveys in the bar while the box is open: the box has no place there, and the card has its own again, with
            // what was typed
            return [4 /*yield*/, _65.apply(_64, [(_209.key = (_284 = (_283 = (_350.sent())[0]) === null || _283 === void 0 ? void 0 : _283.key) !== null && _284 !== void 0 ? _284 : '', _209)])];
            case 138:
                // One of the app's surveys in the bar while the box is open: the box has no place there, and the card has its own again, with
                // what was typed
                _350.sent();
                _66 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, boxesIn(unfolded)];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())[0]) === null || _a === void 0 ? void 0 : _a.props.value) === 'Nov' ? true : undefined)];
                        }
                    }); }); })];
            case 139:
                _66.apply(void 0, [_350.sent()]).toBe(true);
                return [4 /*yield*/, unfolded.unmount()];
            case 140:
                _350.sent();
                return [4 /*yield*/, clock.advance(2000)];
            case 141:
                _350.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { props: __assign(__assign({}, BAND.props), { hasSurvey: true }), surface: 'desktop' }))];
            case 142:
                surveyed = _350.sent();
                _67 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, boxesIn(list)];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())[0]) === null || _a === void 0 ? void 0 : _a.props.value) === 'Nov' ? true : undefined)];
                        }
                    }); }); })];
            case 143:
                _67.apply(void 0, [_350.sent()]).toBe(true);
                return [4 /*yield*/, surveyed.unmount()];
            case 144:
                _350.sent();
                return [4 /*yield*/, clock.advance(2000)
                    // The bar back and the box opened, a reply half typed: a new question from the same work goes beside the one the box is for, and
                    // the box stays as it is, with what was typed. Only the person closes or moves it (16 Nov)
                ];
            case 145:
                _350.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 146:
                again = _350.sent();
                _68 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labelled(list, OPEN)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 147:
                _68.apply(void 0, [_350.sent()]).toBe(true);
                _70 = (_69 = list).press;
                _210 = {};
                return [4 /*yield*/, labelled(list, OPEN)];
            case 148: return [4 /*yield*/, _70.apply(_69, [(_210.key = (_286 = (_285 = (_350.sent())[0]) === null || _285 === void 0 ? void 0 : _285.key) !== null && _286 !== void 0 ? _286 : '', _210)])];
            case 149:
                _350.sent();
                _71 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, boxesIn(again)];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())[0]) === null || _a === void 0 ? void 0 : _a.props.value) === 'Nov' ? true : undefined)];
                        }
                    }); }); })];
            case 150:
                _71.apply(void 0, [_350.sent()]).toBe(true);
                return [4 /*yield*/, boxesIn(again)];
            case 151:
                typedIn = (_350.sent())[0];
                return [4 /*yield*/, again.input({ key: (_287 = typedIn === null || typedIn === void 0 ? void 0 : typedIn.key) !== null && _287 !== void 0 ? _287 : '', text: 'Nov 20', kind: 'change' })];
            case 152:
                _350.sent();
                return [4 /*yield*/, clock.advance(2000)
                    // Closed and opened again on its question, what was typed is still there
                ];
            case 153:
                _350.sent();
                _73 = (_72 = list).press;
                _211 = {};
                return [4 /*yield*/, labelled(list, CLOSE)];
            case 154: 
            // Closed and opened again on its question, what was typed is still there
            return [4 /*yield*/, _73.apply(_72, [(_211.key = (_289 = (_288 = (_350.sent())[0]) === null || _288 === void 0 ? void 0 : _288.key) !== null && _289 !== void 0 ? _289 : '', _211)])];
            case 155:
                // Closed and opened again on its question, what was typed is still there
                _350.sent();
                _74 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(again)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 0 ? true : undefined)];
                        }
                    }); }); })];
            case 156:
                _74.apply(void 0, [_350.sent()]).toBe(true);
                _76 = (_75 = list).press;
                _212 = {};
                return [4 /*yield*/, labelled(list, OPEN)];
            case 157: return [4 /*yield*/, _76.apply(_75, [(_212.key = (_291 = (_290 = (_350.sent())[0]) === null || _290 === void 0 ? void 0 : _290.key) !== null && _291 !== void 0 ? _291 : '', _212)])];
            case 158:
                _350.sent();
                _77 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, boxesIn(again)];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())[0]) === null || _a === void 0 ? void 0 : _a.props.value) === 'Nov 20' ? true : undefined)];
                        }
                    }); }); })];
            case 159:
                _77.apply(void 0, [_350.sent()]).toBe(true);
                return [4 /*yield*/, boxesIn(again)];
            case 160:
                second = (_350.sent())[0];
                return [4 /*yield*/, clock.advance(2000)];
            case 161:
                _350.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k3', agentId: 'a2', text: 'Which year?', choices: ['2025', '2026'] })];
            case 162:
                _350.sent();
                _78 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Which year?' })];
                    }); }); })];
            case 163:
                _78.apply(void 0, [_350.sent()]).toBeDefined();
                _79 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Text', text: 'Which month?' })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 164:
                _79.apply(void 0, [_350.sent()]).toBe(true);
                _80 = expect;
                return [4 /*yield*/, boxesIn(again)];
            case 165:
                _80.apply(void 0, [(_350.sent()).map(function (one) { return [one.key, one.props.value]; })]).toEqual([[second === null || second === void 0 ? void 0 : second.key, 'Nov 20']]);
                return [4 /*yield*/, again.input({ key: (_292 = second === null || second === void 0 ? void 0 : second.key) !== null && _292 !== void 0 ? _292 : '', text: '2026' })];
            case 166:
                _350.sent();
                _81 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a2: ') && line.includes('in their own words: 2026'); })];
                    }); }); })];
            case 167:
                _81.apply(void 0, [_350.sent()]).toContain('("Which year?")');
                _82 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(again)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 0 ? true : undefined)];
                        }
                    }); }); })];
            case 168:
                _82.apply(void 0, [_350.sent()]).toBe(true);
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k3c', agentId: 'a2', text: '' })];
            case 169:
                _350.sent();
                return [4 /*yield*/, clock.advance(2000)];
            case 170:
                _350.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k4', agentId: 'a2', text: 'Which day?', choices: ['Monday', 'Friday'] })];
            case 171:
                _350.sent();
                _83 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labelled(list, OPEN)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 172:
                _83.apply(void 0, [_350.sent()]).toBe(true);
                _84 = expect;
                return [4 /*yield*/, boxesIn(again)];
            case 173:
                _85 = (_350.sent()).length;
                return [4 /*yield*/, labelled(list, CLOSE)];
            case 174:
                _84.apply(void 0, [_85 + (_350.sent()).length]).toBe(0);
                _87 = (_86 = list).press;
                _213 = {};
                return [4 /*yield*/, labelled(list, OPEN)];
            case 175: 
            // A button pressed on the card with the box open answers it, and the box leaves the bar with the ask
            return [4 /*yield*/, _87.apply(_86, [(_213.key = (_294 = (_293 = (_350.sent())[0]) === null || _293 === void 0 ? void 0 : _293.key) !== null && _294 !== void 0 ? _294 : '', _213)])];
            case 176:
                // A button pressed on the card with the box open answers it, and the box leaves the bar with the ask
                _350.sent();
                _88 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(again)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 177:
                _88.apply(void 0, [_350.sent()]).toBe(true);
                _90 = (_89 = list).press;
                _214 = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 178: return [4 /*yield*/, _90.apply(_89, [(_214.key = (_296 = (_295 = (_350.sent()).find(function (b) { return b.props.label === 'Monday'; })) === null || _295 === void 0 ? void 0 : _295.key) !== null && _296 !== void 0 ? _296 : '', _214)])];
            case 179:
                _350.sent();
                _91 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a2: ') && line.includes('"Monday"'); })];
                    }); }); })];
            case 180:
                _91.apply(void 0, [_350.sent()]).toBeDefined();
                _92 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(again)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 0 ? true : undefined)];
                        }
                    }); }); })];
            case 181:
                _92.apply(void 0, [_350.sent()]).toBe(true);
                // The work taking its question back while the box is open and typed in: the box leaves the bar within a second or so, as the bar
                // held for the box is looked at once a second (the same as a card stopped or answered elsewhere)
                return [4 /*yield*/, clock.advance(2000)];
            case 182:
                // The work taking its question back while the box is open and typed in: the box leaves the bar within a second or so, as the bar
                // held for the box is looked at once a second (the same as a card stopped or answered elsewhere)
                _350.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k5', agentId: 'a2', text: 'Which hour?', choices: ['9', '10'] })];
            case 183:
                _350.sent();
                _93 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, labelled(list, OPEN)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 184:
                _93.apply(void 0, [_350.sent()]).toBe(true);
                _95 = (_94 = list).press;
                _215 = {};
                return [4 /*yield*/, labelled(list, OPEN)];
            case 185: return [4 /*yield*/, _95.apply(_94, [(_215.key = (_298 = (_297 = (_350.sent())[0]) === null || _297 === void 0 ? void 0 : _297.key) !== null && _298 !== void 0 ? _298 : '', _215)])];
            case 186:
                _350.sent();
                _96 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(again)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 187:
                _96.apply(void 0, [_350.sent()]).toBe(true);
                _98 = (_97 = again).input;
                _216 = {};
                return [4 /*yield*/, boxesIn(again)];
            case 188: return [4 /*yield*/, _98.apply(_97, [(_216.key = (_300 = (_299 = (_350.sent())[0]) === null || _299 === void 0 ? void 0 : _299.key) !== null && _300 !== void 0 ? _300 : '', _216.text = 'Nine', _216.kind = 'change', _216)])];
            case 189:
                _350.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k6', agentId: 'a2', text: '' })];
            case 190:
                _350.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 191:
                _350.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 192:
                _350.sent();
                _99 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxesIn(again)];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 0 ? true : undefined)];
                        }
                    }); }); })];
            case 193:
                _99.apply(void 0, [_350.sent()]).toBe(true);
                // The card's own box, the bar folded, stays four lines as it is typed in, and is a new empty one once a reply was sent and the
                // work asks anew
                return [4 /*yield*/, again.unmount()];
            case 194:
                // The card's own box, the bar folded, stays four lines as it is typed in, and is a new empty one once a reply was sent and the
                // work asks anew
                _350.sent();
                return [4 /*yield*/, clock.advance(2000)];
            case 195:
                _350.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { props: __assign(__assign({}, BAND.props), { isCollapsed: true }), surface: 'desktop' }))];
            case 196:
                shut = _350.sent();
                five = 'one\ntwo\nthree\nfour\nfive';
                _100 = 0, _101 = [[7, 'Which minute?'], [8, 'Which second?']];
                _350.label = 197;
            case 197:
                if (!(_100 < _101.length)) return [3 /*break*/, 209];
                _102 = _101[_100], n = _102[0], text = _102[1];
                return [4 /*yield*/, clock.advance(2000)];
            case 198:
                _350.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: "k".concat(n), agentId: 'a2', text: text, choices: ['Now', 'Later'] })];
            case 199:
                _350.sent();
                _103 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; var _c, _d; return __generator(this, function (_e) {
                        switch (_e.label) {
                            case 0: return [4 /*yield*/, boxesIn(list)];
                            case 1:
                                _b = (_e.sent()).length === 1;
                                if (!_b) return [3 /*break*/, 3];
                                return [4 /*yield*/, boxesIn(list)];
                            case 2:
                                _b = ((_c = (_e.sent())[0]) === null || _c === void 0 ? void 0 : _c.props.rows) === 4;
                                _e.label = 3;
                            case 3:
                                _a = _b;
                                if (!_a) return [3 /*break*/, 5];
                                return [4 /*yield*/, boxesIn(list)];
                            case 4:
                                _a = !((_d = (_e.sent())[0]) === null || _d === void 0 ? void 0 : _d.props.value);
                                _e.label = 5;
                            case 5: return [2 /*return*/, (_a ? true : undefined)];
                        }
                    }); }); })];
            case 200:
                _103.apply(void 0, [_350.sent()]).toBe(true);
                _105 = (_104 = list).input;
                _217 = {};
                return [4 /*yield*/, boxesIn(list)];
            case 201: return [4 /*yield*/, _105.apply(_104, [(_217.key = (_302 = (_301 = (_350.sent())[0]) === null || _301 === void 0 ? void 0 : _301.key) !== null && _302 !== void 0 ? _302 : '', _217.text = five, _217.kind = 'change', _217)])];
            case 202:
                _350.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 203:
                _350.sent();
                _106 = expect;
                return [4 /*yield*/, boxesIn(list)];
            case 204:
                _106.apply(void 0, [(_303 = (_350.sent())[0]) === null || _303 === void 0 ? void 0 : _303.props.rows]).toBe(4);
                _108 = (_107 = list).input;
                _218 = {};
                return [4 /*yield*/, boxesIn(list)];
            case 205: return [4 /*yield*/, _108.apply(_107, [(_218.key = (_305 = (_304 = (_350.sent())[0]) === null || _304 === void 0 ? void 0 : _304.key) !== null && _305 !== void 0 ? _305 : '', _218.text = five, _218)])];
            case 206:
                _350.sent();
                _109 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a2: ') && line.includes('in their own words: one\ntwo'); })];
                    }); }); })];
            case 207:
                _109.apply(void 0, [_350.sent()]).toBeDefined();
                _350.label = 208;
            case 208:
                _100++;
                return [3 /*break*/, 197];
            case 209:
                key = function (base) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (b) { var _a; return new RegExp("^".concat(base, "-\\d+$")).test((_a = b.key) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Trim the tail', prompt: 'trim the tail' }))];
            case 210:
                _350.sent();
                return [4 /*yield*/, $.turn.complete({ agentId: 'a3', answer: 'The tail is trimmed.', durationMs: 1, isAborted: false, turnId: 'c1', reason: 'answer' })];
            case 211:
                _350.sent();
                _110 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, key('dismiss-a3')];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 212:
                _110.apply(void 0, [_350.sent()]).toBeDefined();
                _111 = expect;
                return [4 /*yield*/, key('change-a3')];
            case 213:
                _111.apply(void 0, [_350.sent()]).toBeUndefined();
                return [4 /*yield*/, shut.unmount()];
            case 214:
                _350.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 215:
                top = _350.sent();
                _112 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, key('change-a3')];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 216:
                _112.apply(void 0, [(_306 = (_350.sent())) === null || _306 === void 0 ? void 0 : _306.props.label]).toBe('Give feedback');
                _113 = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 217:
                _113.apply(void 0, [(_350.sent()).map(function (b) { return String(b.key); }).filter(function (one) { return /^(change|dismiss)-a3-/.test(one); }).map(function (one) { return one.split('-')[0]; })]).toEqual(['change', 'dismiss']);
                changeBox = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, top.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return /-reply-change-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                changes = function () { return resumed.filter(function (line) { return line.includes('wrote to you from the card'); }); };
                toldOfChange = function () { return appended.filter(function (line) { return line.includes('wrote to the task'); }); };
                wasSubmitted = submitted.length;
                _114 = expect;
                return [4 /*yield*/, changeBox()];
            case 218:
                _114.apply(void 0, [_350.sent()]).toBeUndefined();
                _116 = (_115 = list).press;
                _219 = {};
                return [4 /*yield*/, key('change-a3')];
            case 219: return [4 /*yield*/, _116.apply(_115, [(_219.key = (_308 = (_307 = (_350.sent())) === null || _307 === void 0 ? void 0 : _307.key) !== null && _308 !== void 0 ? _308 : '', _219)])];
            case 220:
                _350.sent();
                return [4 /*yield*/, until(changeBox)];
            case 221:
                opened = _350.sent();
                expect(opened).toBeDefined();
                _117 = expect;
                return [4 /*yield*/, oneBox(top)];
            case 222:
                _117.apply(void 0, [_350.sent()]).toEqual({ head: '↳ Message to “Trim the tail”', fields: ['Type your message'], enter: SENDS, buttons: ['Send', 'Close'] });
                // Close closes it and sends nothing: the card is Done as it was, and the box opened again is empty
                return [4 /*yield*/, top.input({ key: (_309 = opened === null || opened === void 0 ? void 0 : opened.key) !== null && _309 !== void 0 ? _309 : '', text: 'Never mind this', kind: 'change' })];
            case 223:
                // Close closes it and sends nothing: the card is Done as it was, and the box opened again is empty
                _350.sent();
                _119 = (_118 = top).press;
                _220 = {};
                return [4 /*yield*/, labelled(top, CLOSE)];
            case 224: return [4 /*yield*/, _119.apply(_118, [(_220.key = (_311 = (_310 = (_350.sent())[0]) === null || _310 === void 0 ? void 0 : _310.key) !== null && _311 !== void 0 ? _311 : '', _220)])];
            case 225:
                _350.sent();
                _120 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, changeBox()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 226:
                _120.apply(void 0, [_350.sent()]).toBe(true);
                expect(changes()).toHaveLength(0);
                expect(toldOfChange()).toHaveLength(0);
                _121 = expect;
                return [4 /*yield*/, key('stop-a3')];
            case 227:
                if (!((_312 = _350.sent()) !== null && _312 !== void 0)) return [3 /*break*/, 228];
                _122 = _312;
                return [3 /*break*/, 230];
            case 228: return [4 /*yield*/, list.find({ type: 'Button', key: 'stop-a3' })];
            case 229:
                _122 = (_350.sent());
                _350.label = 230;
            case 230:
                _121.apply(void 0, [_122]).toBeUndefined();
                _124 = (_123 = list).press;
                _221 = {};
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, key('change-a3')];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 231: return [4 /*yield*/, _124.apply(_123, [(_221.key = (_314 = (_313 = (_350.sent())) === null || _313 === void 0 ? void 0 : _313.key) !== null && _314 !== void 0 ? _314 : '', _221)])];
            case 232:
                _350.sent();
                return [4 /*yield*/, until(changeBox)];
            case 233:
                again2 = _350.sent();
                expect(again2 === null || again2 === void 0 ? void 0 : again2.props.value).toBe('');
                sentAt = clock.now();
                return [4 /*yield*/, top.input({ key: (_315 = again2 === null || again2 === void 0 ? void 0 : again2.key) !== null && _315 !== void 0 ? _315 : '', text: 'Leave the tip longer' })];
            case 234:
                _350.sent();
                expect(clock.now()).toBe(sentAt);
                expect(changes()).toEqual(['a3: The person wrote to you from the card of your finished task, in their own words: Leave the tip longer\nYou had finished. Carry on with their words: tick or add to-dos for what they ask, do it, then hand back again with only what is new.']);
                expect(submitted).toHaveLength(wasSubmitted);
                expect(toldOfChange()).toEqual([expect.stringContaining('wrote to the task "Trim the tail" on its card: “Leave the tip longer”. The task has their words and carries on with them itself: start nothing for it.')]);
                _125 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Button', key: 'stop-a3' })];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 235:
                _125.apply(void 0, [_350.sent()]).toBeDefined();
                _126 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, changeBox()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 236:
                _126.apply(void 0, [_350.sent()]).toBe(true);
                _350.label = 237;
            case 237:
                _350.trys.push([237, 242, 243, 248]);
                _127 = true, _128 = __asyncValues($.turn.step({ turnId: 'turn-a3-0', index: 0, model: 'claude-opus-5-5', messageCount: 2, agentId: 'a3' }));
                _350.label = 238;
            case 238: return [4 /*yield*/, _128.next()];
            case 239:
                if (!(_129 = _350.sent(), _236 = _129.done, !_236)) return [3 /*break*/, 241];
                _238 = _129.value;
                _127 = false;
                _ = _238;
                void _;
                _350.label = 240;
            case 240:
                _127 = true;
                return [3 /*break*/, 238];
            case 241: return [3 /*break*/, 248];
            case 242:
                e_3_1 = _350.sent();
                e_3 = { error: e_3_1 };
                return [3 /*break*/, 248];
            case 243:
                _350.trys.push([243, , 246, 247]);
                if (!(!_127 && !_236 && (_237 = _128.return))) return [3 /*break*/, 245];
                return [4 /*yield*/, _237.call(_128)];
            case 244:
                _350.sent();
                _350.label = 245;
            case 245: return [3 /*break*/, 247];
            case 246:
                if (e_3) throw e_3.error;
                return [7 /*endfinally*/];
            case 247: return [7 /*endfinally*/];
            case 248: return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__todo', tool_use_id: 'td-a3', agentId: 'a3', item: 'Lengthen the tip', state: 'doing' })];
            case 249:
                _350.sent();
                _130 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, key('change-a3')];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 250:
                _130.apply(void 0, [(_316 = (_350.sent())) === null || _316 === void 0 ? void 0 : _316.props.label]).toBe('Message');
                _132 = (_131 = list).press;
                _222 = {};
                return [4 /*yield*/, key('change-a3')];
            case 251: return [4 /*yield*/, _132.apply(_131, [(_222.key = (_318 = (_317 = (_350.sent())) === null || _317 === void 0 ? void 0 : _317.key) !== null && _318 !== void 0 ? _318 : '', _222)])];
            case 252:
                _350.sent();
                return [4 /*yield*/, until(changeBox)];
            case 253:
                atWork = _350.sent();
                _133 = expect;
                return [4 /*yield*/, oneBox(top)];
            case 254:
                _133.apply(void 0, [_350.sent()]).toEqual({ head: '↳ Message to “Trim the tail”', fields: ['Type your message'], enter: SENDS, buttons: ['Send', 'Close'] });
                footOf = function (site, from) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, site.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { var _a; return String((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith(from); }).map(function (b) { return String(b.props.label); })];
                    }
                }); }); };
                _134 = expect;
                return [4 /*yield*/, footOf(top, 'band-box-')];
            case 255:
                _134.apply(void 0, [_350.sent()]).toEqual(['Attach', 'Paste', 'Stop', 'Stop and send', 'Send', 'Close']);
                return [4 /*yield*/, top.input({ key: (_319 = atWork === null || atWork === void 0 ? void 0 : atWork.key) !== null && _319 !== void 0 ? _319 : '', text: 'Keep the tuft' })];
            case 256:
                _350.sent();
                _135 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a3: ') && line.includes('wrote to you from your card, in their own words: Keep the tuft\n'); })];
                    }); }); })];
            case 257:
                _135.apply(void 0, [_350.sent()]).toBeDefined();
                expect(submitted).toHaveLength(wasSubmitted);
                _136 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, changeBox()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 258:
                _136.apply(void 0, [_350.sent()]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a3', surface: 'desktop' }))];
            case 259:
                view3 = _350.sent();
                viewBox = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, view3.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return /^details-a3-reply-change-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                _137 = expect;
                return [4 /*yield*/, until(viewBox)];
            case 260:
                _137.apply(void 0, [(_320 = (_350.sent())) === null || _320 === void 0 ? void 0 : _320.props.placeholder]).toBe('Type your message');
                _138 = expect;
                return [4 /*yield*/, viewBox()];
            case 261:
                _138.apply(void 0, [(_321 = (_350.sent())) === null || _321 === void 0 ? void 0 : _321.props.rows]).toBe(4);
                return [4 /*yield*/, view3.findAll({ type: 'Text' })];
            case 262:
                heads = (_350.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); });
                expect(heads.lastIndexOf('Message')).toBeGreaterThan(heads.indexOf('Conversation'));
                _139 = expect;
                return [4 /*yield*/, footOf(view3, 'details-a3-')];
            case 263:
                _139.apply(void 0, [_350.sent()]).toEqual(['Attach', 'Paste', 'Stop', 'Stop and send', 'Send']);
                viewTexts = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, view3.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                _140 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, viewTexts()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Not read yet') ? true : undefined)];
                        }
                    }); }); })];
            case 264:
                _140.apply(void 0, [_350.sent()]).toBe(true);
                _141 = expect;
                return [4 /*yield*/, viewTexts()];
            case 265:
                _141.apply(void 0, [_350.sent()]).toContain('Keep the tuft');
                _142 = expect;
                return [4 /*yield*/, viewTexts()];
            case 266:
                _142.apply(void 0, [(_350.sent()).some(function (text) { return text.startsWith('The task reads messages between its steps.'); })]).toBe(true);
                _143 = expect;
                return [4 /*yield*/, viewTexts()];
            case 267:
                _143.apply(void 0, [(_350.sent()).some(function (text) { return text.startsWith('✓ You wrote'); })]).toBe(false);
                _144 = expect;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 268:
                _144.apply(void 0, [(_350.sent()).some(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : '').includes('“Keep the tuft” · not read yet'); })]).toBe(true);
                viewNumber = function () { return __awaiter(_this, void 0, void 0, function () {
                    var found, walk, _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                walk = function (node) {
                                    var _a, _b, _c;
                                    if (Array.isArray(node))
                                        return void node.forEach(walk);
                                    if (!node || typeof node !== 'object')
                                        return;
                                    var one = node;
                                    if (one.type === 'Input' && /^details-a3-reply-/.test((_b = (_a = one.props) === null || _a === void 0 ? void 0 : _a.key) !== null && _b !== void 0 ? _b : ''))
                                        found = (_c = one.press) === null || _c === void 0 ? void 0 : _c.handle;
                                    walk(one.children);
                                };
                                _a = walk;
                                return [4 /*yield*/, view3.drawn()];
                            case 1:
                                _a.apply(void 0, [_b.sent()]);
                                return [2 /*return*/, found];
                        }
                    });
                }); };
                _146 = (_145 = view3).input;
                _223 = {};
                return [4 /*yield*/, viewBox()];
            case 269: return [4 /*yield*/, _146.apply(_145, [(_223.key = (_323 = (_322 = (_350.sent())) === null || _322 === void 0 ? void 0 : _322.key) !== null && _323 !== void 0 ? _323 : '', _223.text = 'Shorter ears', _223.kind = 'change', _223)])];
            case 270:
                _350.sent();
                return [4 /*yield*/, clock.advance(100)];
            case 271:
                _350.sent();
                return [4 /*yield*/, viewNumber()];
            case 272:
                viewNumbered = _350.sent();
                expect(viewNumbered).toBeDefined();
                _147 = 0, _148 = [1, 2, 3];
                _350.label = 273;
            case 273:
                if (!(_147 < _148.length)) return [3 /*break*/, 278];
                n = _148[_147];
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: "ve".concat(n), agentId: 'a3', text: "Ear step ".concat(n) })];
            case 274:
                _350.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__todo', tool_use_id: "vt".concat(n), agentId: 'a3', item: "Ear to-do ".concat(n), state: 'doing' })];
            case 275:
                _350.sent();
                return [4 /*yield*/, clock.advance(3000)];
            case 276:
                _350.sent();
                _350.label = 277;
            case 277:
                _147++;
                return [3 /*break*/, 273];
            case 278:
                _149 = expect;
                return [4 /*yield*/, viewNumber()];
            case 279:
                _149.apply(void 0, [_350.sent()]).toBe(viewNumbered);
                notes = "Meeting notes. ".concat('We agreed the scope and the dates. '.repeat(100));
                _151 = (_150 = view3).input;
                _224 = {};
                return [4 /*yield*/, viewBox()];
            case 280: return [4 /*yield*/, _151.apply(_150, [(_224.key = (_325 = (_324 = (_350.sent())) === null || _324 === void 0 ? void 0 : _324.key) !== null && _325 !== void 0 ? _325 : '', _224.text = "Shorter ears".concat(notes), _224.kind = 'change', _224)])];
            case 281:
                _350.sent();
                pasteTile = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, view3.findAll({ type: 'Svg' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return String(one.props.alt); }).find(function (alt) { return /: pasted-\d{1,2}-[A-Z][a-z]{2}-\d{2}\.\d{2}\.\d{2}\.md$/.test(alt); })];
                    }
                }); }); };
                _152 = expect;
                return [4 /*yield*/, until(pasteTile)];
            case 282:
                _152.apply(void 0, [_350.sent()]).toBeDefined();
                _153 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, viewBox()];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.value) === 'Shorter ears' ? true : undefined)];
                        }
                    }); }); })];
            case 283:
                _153.apply(void 0, [_350.sent()]).toBe(true);
                expect((_326 = __spreadArray([], files, true).find(function (_a) {
                    var path = _a[0];
                    return /\/attached\/pasted-[\w.-]+\.md$/.test(path);
                })) === null || _326 === void 0 ? void 0 : _326[1]).toBe("".concat(notes.trim(), "\n"));
                book = 'A long chapter, word after word. '.repeat(600);
                files.set('clipboard:text', book);
                return [4 /*yield*/, clock.advance(1000)];
            case 284:
                _350.sent();
                _155 = (_154 = view3).input;
                _225 = {};
                return [4 /*yield*/, viewBox()];
            case 285: return [4 /*yield*/, _155.apply(_154, [(_225.key = (_328 = (_327 = (_350.sent())) === null || _327 === void 0 ? void 0 : _327.key) !== null && _328 !== void 0 ? _328 : '', _225.text = "Shorter ears".concat(book).slice(0, 16384), _225.kind = 'change', _225)])];
            case 286:
                _350.sent();
                _156 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, __spreadArray([], files, true).find(function (_a) {
                                var path = _a[0], text = _a[1];
                                return /\/attached\/pasted-[\w.-]+\.md$/.test(path) && text === "".concat(book.trim(), "\n");
                            })];
                    }); }); })];
            case 287:
                _156.apply(void 0, [_350.sent()]).toBeDefined();
                _158 = (_157 = view3).press;
                _226 = {};
                return [4 /*yield*/, view3.findAll({ type: 'Button' })];
            case 288: return [4 /*yield*/, _158.apply(_157, [(_226.key = (_330 = (_329 = (_350.sent()).find(function (b) { var _a; return /-file-1-remove-/.test(String((_a = b.key) !== null && _a !== void 0 ? _a : '')); })) === null || _329 === void 0 ? void 0 : _329.key) !== null && _330 !== void 0 ? _330 : '', _226)])
                // Opened above the chat too, the box holds what was typed in the view
            ];
            case 289:
                _350.sent();
                _160 = (_159 = list).press;
                _227 = {};
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, key('change-a3')];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 290: 
            // Opened above the chat too, the box holds what was typed in the view
            return [4 /*yield*/, _160.apply(_159, [(_227.key = (_332 = (_331 = (_350.sent())) === null || _331 === void 0 ? void 0 : _331.key) !== null && _332 !== void 0 ? _332 : '', _227)])];
            case 291:
                // Opened above the chat too, the box holds what was typed in the view
                _350.sent();
                _161 = expect;
                return [4 /*yield*/, until(changeBox)];
            case 292:
                _161.apply(void 0, [(_333 = (_350.sent())) === null || _333 === void 0 ? void 0 : _333.props.value]).toBe('Shorter ears');
                _163 = (_162 = top).press;
                _228 = {};
                return [4 /*yield*/, labelled(top, CLOSE)];
            case 293: return [4 /*yield*/, _163.apply(_162, [(_228.key = (_335 = (_334 = (_350.sent())[0]) === null || _334 === void 0 ? void 0 : _334.key) !== null && _335 !== void 0 ? _335 : '', _228)])
                // Attach opens the computer's own file picker; what is picked shows under the box as tiles, each taken off with its ✕
            ];
            case 294:
                _350.sent();
                // Attach opens the computer's own file picker; what is picked shows under the box as tiles, each taken off with its ✕
                files.set('picker:chosen', '/Users/me/Desktop/ears.png\n/Users/me/Movies/ears.mov\n');
                _165 = (_164 = view3).press;
                _229 = {};
                return [4 /*yield*/, view3.findAll({ type: 'Button' })];
            case 295: return [4 /*yield*/, _165.apply(_164, [(_229.key = (_337 = (_336 = (_350.sent()).find(function (b) { return b.props.label === 'Attach'; })) === null || _336 === void 0 ? void 0 : _336.key) !== null && _337 !== void 0 ? _337 : '', _229)])];
            case 296:
                _350.sent();
                chips = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, view3.findAll({ type: 'Svg' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return String(one.props.alt); }).filter(function (alt) { return /^(Picture|Video): ears/.test(alt); })];
                    }
                }); }); };
                _166 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, chips()];
                            case 1:
                                if (!((_b.sent()).length === 2)) return [3 /*break*/, 3];
                                return [4 /*yield*/, chips()];
                            case 2:
                                _a = _b.sent();
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 297:
                _166.apply(void 0, [_350.sent()]).toEqual(['Picture: ears.png', 'Video: ears.mov']);
                _168 = (_167 = view3).press;
                _230 = {};
                return [4 /*yield*/, view3.findAll({ type: 'Button' })];
            case 298: 
            // (the paste's file is the first tile)
            return [4 /*yield*/, _168.apply(_167, [(_230.key = (_339 = (_338 = (_350.sent()).find(function (b) { var _a; return /-file-2-remove-/.test(String((_a = b.key) !== null && _a !== void 0 ? _a : '')); })) === null || _338 === void 0 ? void 0 : _338.key) !== null && _339 !== void 0 ? _339 : '', _230)])];
            case 299:
                // (the paste's file is the first tile)
                _350.sent();
                _169 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, chips()];
                            case 1:
                                if (!((_b.sent()).length === 1)) return [3 /*break*/, 3];
                                return [4 /*yield*/, chips()];
                            case 2:
                                _a = _b.sent();
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 300:
                _169.apply(void 0, [_350.sent()]).toEqual(['Picture: ears.png']);
                // A path dropped or typed into the box, a file on this computer, goes as a file too
                files.set('/Users/me/Desktop/ref shot.mov', 'x');
                _171 = (_170 = view3).input;
                _231 = {};
                return [4 /*yield*/, viewBox()];
            case 301: return [4 /*yield*/, _171.apply(_170, [(_231.key = (_341 = (_340 = (_350.sent())) === null || _340 === void 0 ? void 0 : _340.key) !== null && _341 !== void 0 ? _341 : '', _231.text = 'Shorter ears, like /Users/me/Desktop/ref\\ shot.mov', _231.kind = 'change', _231)])
                // Stop and send stops the task where it is and starts it again with the words and the files, each with how to open it; its card
                // stays at work all along
            ];
            case 302:
                _350.sent();
                wasStopped = stopped.length;
                _173 = (_172 = view3).press;
                _232 = {};
                return [4 /*yield*/, view3.findAll({ type: 'Button' })];
            case 303: return [4 /*yield*/, _173.apply(_172, [(_232.key = (_343 = (_342 = (_350.sent()).find(function (b) { return b.props.label === 'Stop and send'; })) === null || _342 === void 0 ? void 0 : _342.key) !== null && _343 !== void 0 ? _343 : '', _232)])];
            case 304:
                _350.sent();
                _174 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (stopped.length > wasStopped ? stopped.at(-1) : undefined)];
                    }); }); })];
            case 305:
                _174.apply(void 0, [_350.sent()]).toBe('a3');
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (line) { return line.startsWith('a3: ') && line.includes('stopped you to write to you from your card'); })];
                    }); }); })
                    // with the message it had not read yet before it, in the order sent: Claude Code would give that one only after it
                ];
            case 306:
                now = _350.sent();
                // with the message it had not read yet before it, in the order sent: Claude Code would give that one only after it
                expect(now).toContain('Their messages, in the order they sent them, in their own words:\n1. Keep the tuft\n2. Shorter ears, like /Users/me/Desktop/ref\\ shot.mov\n');
                expect(now).toContain('- /Users/me/Desktop/ears.png (open it with Read)');
                expect(now).toContain('- /Users/me/Desktop/ref shot.mov (take stills from it');
                expect(now).not.toContain('ears.mov');
                expect(now).toMatch(/\n- \/\S+\/attached\/pasted-[\w.-]+\.md \(read it as its kind needs\)/);
                expect(now).not.toContain('We agreed the scope');
                _175 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Button', key: 'stop-a3' })];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 307:
                _175.apply(void 0, [_350.sent()]).toBeDefined();
                _176 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; var _b; return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0: return [4 /*yield*/, chips()];
                            case 1:
                                _a = (_c.sent()).length === 0;
                                if (!_a) return [3 /*break*/, 3];
                                return [4 /*yield*/, viewBox()];
                            case 2:
                                _a = !((_b = (_c.sent())) === null || _b === void 0 ? void 0 : _b.props.value);
                                _c.label = 3;
                            case 3: return [2 /*return*/, (_a ? true : undefined)];
                        }
                    }); }); })];
            case 308:
                _176.apply(void 0, [_350.sent()]).toBe(true);
                _350.label = 309;
            case 309:
                _350.trys.push([309, 314, 315, 320]);
                _177 = true, _178 = __asyncValues($.turn.step({ turnId: 'turn-a3', index: 0, model: 'claude-opus-5-5', messageCount: 2, agentId: 'a3' }));
                _350.label = 310;
            case 310: return [4 /*yield*/, _178.next()];
            case 311:
                if (!(_179 = _350.sent(), _239 = _179.done, !_239)) return [3 /*break*/, 313];
                _241 = _179.value;
                _177 = false;
                _ = _241;
                void _;
                _350.label = 312;
            case 312:
                _177 = true;
                return [3 /*break*/, 310];
            case 313: return [3 /*break*/, 320];
            case 314:
                e_4_1 = _350.sent();
                e_4 = { error: e_4_1 };
                return [3 /*break*/, 320];
            case 315:
                _350.trys.push([315, , 318, 319]);
                if (!(!_177 && !_239 && (_240 = _178.return))) return [3 /*break*/, 317];
                return [4 /*yield*/, _240.call(_178)];
            case 316:
                _350.sent();
                _350.label = 317;
            case 317: return [3 /*break*/, 319];
            case 318:
                if (e_4) throw e_4.error;
                return [7 /*endfinally*/];
            case 319: return [7 /*endfinally*/];
            case 320:
                _180 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, viewTexts()];
                            case 1: return [2 /*return*/, ((_a.sent()).filter(function (text) { return text.startsWith('✓ Read '); }).length === 3 ? true : undefined)];
                        }
                    }); }); })];
            case 321:
                _180.apply(void 0, [_350.sent()]).toBe(true);
                _181 = expect;
                return [4 /*yield*/, viewTexts()];
            case 322:
                _181.apply(void 0, [(_350.sent()).some(function (text) { return /^✓ Read \d\d:\d\d · you stopped its step to send it$/.test(text); })]).toBe(true);
                _182 = expect;
                return [4 /*yield*/, viewTexts()];
            case 323:
                _182.apply(void 0, [_350.sent()]).not.toContain('Not read yet');
                // It finishes again, and can be asked for a change again
                return [4 /*yield*/, $.turn.complete({ agentId: 'a3', answer: 'The tip is longer now.', durationMs: 1, isAborted: false, turnId: 'c2', reason: 'answer' })];
            case 324:
                // It finishes again, and can be asked for a change again
                _350.sent();
                _183 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, key('change-a3')];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 325:
                _183.apply(void 0, [_350.sent()]).toBeDefined();
                // Done, its view keeps the box, with only Send: the message starts it again
                _184 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, footOf(view3, 'details-a3-')];
                            case 1: return [2 /*return*/, ((_a.sent()).join() === 'Attach,Paste,Send' ? true : undefined)];
                        }
                    }); }); })];
            case 326:
                // Done, its view keeps the box, with only Send: the message starts it again
                _184.apply(void 0, [_350.sent()]).toBe(true);
                _186 = (_185 = view3).input;
                _233 = {};
                return [4 /*yield*/, viewBox()];
            case 327: return [4 /*yield*/, _186.apply(_185, [(_233.key = (_345 = (_344 = (_350.sent())) === null || _344 === void 0 ? void 0 : _344.key) !== null && _345 !== void 0 ? _345 : '', _233.text = 'One more ear', _233)])];
            case 328:
                _350.sent();
                _187 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, changes().find(function (line) { return line.includes('in their own words: One more ear\n'); })];
                    }); }); })];
            case 329:
                _187.apply(void 0, [_350.sent()]).toBeDefined();
                // At work again, a plain Stop beside Stop and send stops it as the chat's own Stop does, with no message: its card is stopped by
                // the person, and the box stays, so words sent from it carry it on from where it stopped (24 Nov, the person: "Sending another
                // message is not a replacement for stopping")
                _188 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, footOf(view3, 'details-a3-')];
                            case 1: return [2 /*return*/, ((_a.sent()).join() === 'Attach,Paste,Stop,Stop and send,Send' ? true : undefined)];
                        }
                    }); }); })];
            case 330:
                // At work again, a plain Stop beside Stop and send stops it as the chat's own Stop does, with no message: its card is stopped by
                // the person, and the box stays, so words sent from it carry it on from where it stopped (24 Nov, the person: "Sending another
                // message is not a replacement for stopping")
                _188.apply(void 0, [_350.sent()]).toBe(true);
                stopsBefore = stopped.length;
                _190 = (_189 = view3).press;
                _234 = {};
                return [4 /*yield*/, view3.findAll({ type: 'Button' })];
            case 331: return [4 /*yield*/, _190.apply(_189, [(_234.key = (_347 = (_346 = (_350.sent()).find(function (b) { var _a; return /^details-a3-stop-/.test(String((_a = b.key) !== null && _a !== void 0 ? _a : '')); })) === null || _346 === void 0 ? void 0 : _346.key) !== null && _347 !== void 0 ? _347 : '', _234)])];
            case 332:
                _350.sent();
                _191 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (stopped.length > stopsBefore ? stopped.at(-1) : undefined)];
                    }); }); })];
            case 333:
                _191.apply(void 0, [_350.sent()]).toBe('a3');
                _192 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, view3.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, ((_a.sent()).some(function (b) { return b.props.label === 'Start again'; }) ? true : undefined)];
                        }
                    }); }); })];
            case 334:
                _192.apply(void 0, [_350.sent()]).toBe(true);
                _193 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, footOf(view3, 'details-a3-')];
                            case 1: return [2 /*return*/, ((_a.sent()).join() === 'Attach,Paste,Send' ? true : undefined)];
                        }
                    }); }); })];
            case 335:
                _193.apply(void 0, [_350.sent()]).toBe(true);
                resumedBefore = resumed.length;
                _195 = (_194 = view3).input;
                _235 = {};
                return [4 /*yield*/, viewBox()];
            case 336: return [4 /*yield*/, _195.apply(_194, [(_235.key = (_349 = (_348 = (_350.sent())) === null || _348 === void 0 ? void 0 : _348.key) !== null && _349 !== void 0 ? _349 : '', _235.text = 'Now the tail', _235)])];
            case 337:
                _350.sent();
                _196 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.slice(resumedBefore).find(function (line) { return line.startsWith('a3: ') && line.includes('stopped you, then wrote to you from your card, in their own words: Now the tail\n'); })];
                    }); }); })];
            case 338:
                _196.apply(void 0, [_350.sent()]).toBeDefined();
                _197 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.find({ type: 'Button', key: 'stop-a3' })];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 339:
                _197.apply(void 0, [_350.sent()]).toBeDefined();
                return [4 /*yield*/, view3.unmount()];
            case 340:
                _350.sent();
                expect(filled).toEqual([]);
                return [4 /*yield*/, Promise.all([list.unmount(), details.unmount(), top.unmount()])];
            case 341:
                _350.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a question nobody answers on its card is said again at 15 minutes and an hour, once each, and no more once answered; with each message of the person the chat reads what every card shows and is told never to remind them of it', SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, notified, clock, reminders, minutes, said, first, _b, _c, list, box;
    var _this = this;
    var _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                _a = world(on), notified = _a.notified, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _e.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'push the fix', wait: false, origin: composer })];
            case 2:
                _e.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Push the fix', prompt: 'push it' }))];
            case 3:
                _e.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__todo', tool_use_id: 't1', agentId: 'a1', item: 'Fix the scroll', state: 'done' })];
            case 4:
                _e.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__todo', tool_use_id: 't2', agentId: 'a1', item: 'Push it', state: 'doing' })];
            case 5:
                _e.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Sign in to GitHub in the browser pane.' })];
            case 6:
                _e.sent();
                reminders = function () { return notified.filter(function (line) { return line.startsWith('Push the fix still waits for you | Waiting '); }); };
                minutes = function (n) { return __awaiter(_this, void 0, void 0, function () {
                    var at;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                at = 0;
                                _a.label = 1;
                            case 1:
                                if (!(at < n)) return [3 /*break*/, 4];
                                return [4 /*yield*/, clock.advance(60000)];
                            case 2:
                                _a.sent();
                                _a.label = 3;
                            case 3:
                                at += 1;
                                return [3 /*break*/, 1];
                            case 4: return [2 /*return*/];
                        }
                    });
                }); };
                // 17 Nov: a sign-in sat unseen for hours, as only the first notification ever went
                return [4 /*yield*/, minutes(14)];
            case 7:
                // 17 Nov: a sign-in sat unseen for hours, as only the first notification ever went
                _e.sent();
                expect(reminders()).toEqual([]);
                return [4 /*yield*/, minutes(2)];
            case 8:
                _e.sent();
                expect(reminders()).toHaveLength(1);
                expect(reminders()[0]).toMatch(/^Push the fix still waits for you \| Waiting 1[56]m · Sign in to GitHub in the browser pane\.$/);
                return [4 /*yield*/, minutes(30)];
            case 9:
                _e.sent();
                expect(reminders()).toHaveLength(1);
                said = function (text) { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, $.prompt.submit({ text: text, wait: false, origin: composer })];
                        case 1: return [2 /*return*/, (_b = (_a = (_c.sent()).context) === null || _a === void 0 ? void 0 : _a.join('\n')) !== null && _b !== void 0 ? _b : ''];
                    }
                }); }); };
                return [4 /*yield*/, said('how is it going?')];
            case 10:
                first = _e.sent();
                expect(first).toContain('What the latest task cards show now, for when the person asks how things stand');
                expect(first).toMatch(/- "Push the fix" \(a1\): waiting for the person for 4\dm: Sign in to GitHub in the browser pane\./);
                // 27 Nov: every reply ended with "Still waiting on you: ..."; the person sees the waiting cards and is still deciding, so the chat is told never to remind them
                expect(first).toContain('Never remind the person of a card that waits for them');
                expect(first).not.toContain('end it with one short line');
                // Within the hour, with nothing on the cards changed, the chat is not told again
                _b = expect;
                return [4 /*yield*/, said('and the other one?')];
            case 11:
                // Within the hour, with nothing on the cards changed, the chat is not told again
                _b.apply(void 0, [_e.sent()]).not.toContain('What the latest task cards show');
                return [4 /*yield*/, minutes(16)];
            case 12:
                _e.sent();
                expect(reminders()).toHaveLength(2);
                // Answered, it is said no more, and the card reads as at work with its to-dos
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a1', text: '' })];
            case 13:
                // Answered, it is said no more, and the card reads as at work with its to-dos
                _e.sent();
                _c = expect;
                return [4 /*yield*/, said('ok')];
            case 14:
                _c.apply(void 0, [_e.sent()]).toMatch(/- "Push the fix" \(a1\): working, 1 of 2 to-dos done, doing "Push it"/);
                return [4 /*yield*/, minutes(200)];
            case 15:
                _e.sent();
                expect(reminders()).toHaveLength(2);
                // A reply in words that does not settle a new question starts its wait afresh: no reminder of the time before the reply
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k3', agentId: 'a1', text: 'Push to main or to a branch?', choices: ['Main', 'A branch'] })];
            case 16:
                // A reply in words that does not settle a new question starts its wait afresh: no reminder of the time before the reply
                _e.sent();
                return [4 /*yield*/, minutes(10)];
            case 17:
                _e.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 18:
                list = _e.sent();
                return [4 /*yield*/, list.findAll({ type: 'Input' })];
            case 19:
                box = (_e.sent()).find(function (one) { var _a; return /-reply-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); });
                return [4 /*yield*/, list.input({ key: (_d = box === null || box === void 0 ? void 0 : box.key) !== null && _d !== void 0 ? _d : '', text: 'What is the difference?' })];
            case 20:
                _e.sent();
                return [4 /*yield*/, list.unmount()];
            case 21:
                _e.sent();
                return [4 /*yield*/, $.turn.complete({ answer: 'Asked again.', durationMs: 1, isAborted: false, turnId: 'r1', reason: 'answer', agentId: 'a1' })];
            case 22:
                _e.sent();
                return [4 /*yield*/, minutes(8)];
            case 23:
                _e.sent();
                expect(notified.filter(function (line) { return line.includes('Push to main or to a branch?') && line.includes('still waits'); })).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
test("a task is told its topic, that topic's page and what git says of its repo now, with no word of them from the chat", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, told, guessed;
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                files = world(on).files;
                files.set("".concat(MEMORY, "/index.md"), '# Topics\n\nname | repo | session | state | summary\n\n- Nose work | /repo/nose |  | done: fitted | The nose of every head\n- Billing | /repo/pay |  | live | Invoices and cards\n');
                files.set("".concat(MEMORY, "/streams/nose-work.md"), '# Nose work\n\nMain is at 1.4.2.\n');
                files.set('git:releases', '2026-11-29\tHeads 1.4.5: noses fit\n2026-11-29\tHeads 1.4.4: ears\n2026-11-20\tHeads 1.4.3: eyes\n');
                files.set('git:newest', '2026-11-29\tMerge main\n');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _c.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'how many releases did the heads have', wait: false, origin: composer })
                    // Its instructions name the topic: its line, the repo as it is now, how far behind the page is, and the page whole
                ];
            case 2:
                _c.sent();
                // Its instructions name the topic: its line, the repo as it is now, how far behind the page is, and the page whole
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Count releases', prompt: 'Count the releases of Nose work for a post' }))];
            case 3:
                // Its instructions name the topic: its line, the repo as it is now, how far behind the page is, and the page whole
                _c.sent();
                told = (_a = prompts.at(-1)) !== null && _a !== void 0 ? _a : '';
                expect(told).toContain("- Your topic: Nose work | /repo/nose | done: fitted | ".concat(MEMORY, "/streams/nose-work.md. Record it under that name"));
                expect(told).toContain('  - /repo/nose: Heads 1.4.5 is the newest release on main, of 2026-11-29; 3 releases since 2026-11-20, 2 of them on 2026-11-29; the newest commit on main is of 2026-11-29: "Merge main".');
                expect(told).toContain('- Its page was last written at 1.4.2, 3 releases ago: where it differs');
                expect(told).toContain('The page of "Nose work", whole, so do not read it again:\n"""\n# Nose work\n\nMain is at 1.4.2.\n"""');
                // They name none: the topic its words are about is named for it to read, with the same lines of its repo
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Wrong cards', prompt: 'the invoices show the wrong cards' }))];
            case 4:
                // They name none: the topic its words are about is named for it to read, with the same lines of its repo
                _c.sent();
                guessed = (_b = prompts.at(-1)) !== null && _b !== void 0 ? _b : '';
                expect(guessed).toContain("- Your instructions name no topic. They seem to be about this one: read its page before you start, and record it under that name with `update` at the end.\n  - Billing | /repo/pay | live | ".concat(MEMORY, "/streams/billing.md"));
                expect(guessed).toContain('  - /repo/pay: Heads 1.4.5 is the newest release');
                expect(guessed).not.toContain('The page of');
                // What is online is fetched first, and what main gained since the topic's notes were last touched is said with who made it, so
                // a teammate's work the notes know nothing of is not missed; a topic with no notes, as Billing above, is told of none
                expect(files.get('git:fetched')).toBe('/repo/pay');
                expect(guessed).not.toContain('main gained');
                files.set("mtime:".concat(MEMORY, "/streams/nose-work.md"), String(Date.UTC(2026, 10, 20, 10)));
                files.set('git:since', '2026-11-29\tFix the bridge\tAda\n2026-11-29\tHeads 1.4.5: noses fit\tSam\n2026-11-28\tWiden nostrils\tAda\n');
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Nose again', prompt: 'Carry on with Nose work' }))];
            case 5:
                _c.sent();
                expect(files.get('git:fetched')).toBe('/repo/nose');
                expect(prompts.at(-1)).toContain('\n  Since this topic\'s notes were last touched, on 2026-11-20, main gained 3 commits (Ada 2, Sam 1), the newest of each: Ada "Fix the bridge", Sam "Heads 1.4.5: noses fit". The notes hold only what tasks here recorded');
                return [2 /*return*/];
        }
    });
}); });
test('a task is told what was set aside before in the area its words are about, and why', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                files = world(on).files;
                files.set("".concat(MEMORY, "/progress/areas.json"), JSON.stringify({ areas: [{ id: 'nose', name: 'Nose', goal: '', aim: 'A nose that fits side faces', next: [] }] }));
                files.set("".concat(MEMORY, "/progress/areas/nose.json"), JSON.stringify({ entries: [{ task: 'a0', title: 'Fix the nose', at: '2026-11-27T10:00:00Z', kind: 'aside', outcome: '', report: '', pictures: [], live: '', reason: 'The person set it aside' }] }));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _a.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'have another go at the nose', wait: false, origin: composer })];
            case 2:
                _a.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Nose again', prompt: 'the nose on side faces looks wrong' }))];
            case 3:
                _a.sent();
                expect(prompts.at(-1)).toContain('What the person set aside before in this area, kept as a data point: do not take it up again unless your instructions ask for it.\n- In Nose: "Fix the nose"');
                expect(prompts.at(-1)).toContain('set aside: The person set it aside');
                return [2 /*return*/];
        }
    });
}); });
test('a question stands alone, checked as the task asks it: the 7 Dec "Go with: 1 Jan creators connect again under Clipify Labs …?" that came as one line and two buttons, its reasons only in an earlier result', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var list, QUESTION, ABOUT, BUTTONS, ask, choices, thin, _i, _a, _b, n, _c, more, lacks, told, _d, _e, _f, _g, note, _h, _j, _k, _l, _m;
    var _this = this;
    return __generator(this, function (_o) {
        switch (_o.label) {
            case 0:
                // (the tests' other questions are a line each: here they are checked as a task's are)
                world(on, { env: { CODOPUS_ASKS: '' } });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _o.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'can the brands work go to main', wait: false, origin: composer })];
            case 2:
                _o.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the brands work', prompt: 'can the brands work go to main' }))];
            case 3:
                _o.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _o.sent();
                QUESTION = 'Move creators to the new payout account from 1 January?';
                ABOUT = 'What moving means: each of the 506 creators paid by bank fills in the payout form once more, and gets an account under the new company.\n\nWhy now: tax forms go out per company, so a January start keeps each year on one company.\n\nKey figures: creators are owed $51,806, of which $15,917 to the 120 who must connect again.';
                BUTTONS = '"Yes, that plan": I set the switch for 1 January and email the 120 creators.\n\nStart it now instead: the same steps from today; creators paid by both companies this year get two tax forms.';
                ask = function (n, more) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _a = String;
                            return [4 /*yield*/, $.tool.call(__assign({ tool: 'mcp__codopus__ask', tool_use_id: "q".concat(n), agentId: 'a1', text: QUESTION }, more))];
                        case 1: return [2 /*return*/, _a.apply(void 0, [(_b.sent()).result])];
                    }
                }); }); };
                choices = ['Yes, that plan', 'Start it now instead'];
                thin = [
                    [{ choices: choices }, 'this one carries no `details`'],
                    [{ choices: choices, details: 'It is the plan from my report.' }, 'letters of `details`, too few to say all of that (at least 300) and has no line in its `details` for the buttons "Yes, that plan", "Start it now instead"'],
                    [{ choices: choices, details: ABOUT }, 'this one has no line in its `details` for the buttons "Yes, that plan", "Start it now instead"'],
                    [{ choices: choices, details: "".concat(ABOUT, "\n\nYes, that plan: I set the switch.") }, 'this one has no line in its `details` for the button "Start it now instead"'],
                    [{}, 'this one carries no `details`'],
                    [{ details: 'Tell me which.' }, 'too few to say all of that (at least 120)'],
                ];
                _i = 0, _a = thin.entries();
                _o.label = 5;
            case 5:
                if (!(_i < _a.length)) return [3 /*break*/, 8];
                _b = _a[_i], n = _b[0], _c = _b[1], more = _c[0], lacks = _c[1];
                return [4 /*yield*/, ask(n, more)];
            case 6:
                told = _o.sent();
                expect([told.startsWith('Not shown: '), told.includes(lacks), told.includes('what is being decided and what it means; why you ask it now; the figures that matter')]).toEqual([true, true, true]);
                _o.label = 7;
            case 7:
                _i++;
                return [3 /*break*/, 5];
            case 8:
                _d = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: QUESTION })];
            case 9:
                _d.apply(void 0, [_o.sent()]).toBeUndefined();
                // With all of it, it is shown, whole, on the small card
                _e = expect;
                return [4 /*yield*/, ask(9, { choices: choices, details: "".concat(ABOUT, "\n\n").concat(BUTTONS) })];
            case 10:
                // With all of it, it is shown, whole, on the small card
                _e.apply(void 0, [_o.sent()]).toContain('Shown on your card with what it is about under it');
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Markdown', text: "".concat(ABOUT, "\n\n").concat(BUTTONS) })];
                    }); }); })];
            case 11:
                _f.apply(void 0, [_o.sent()]).toBeDefined();
                // One answered in words needs what it is about too, and no line for a button
                _g = expect;
                return [4 /*yield*/, ask(10, { details: ABOUT })];
            case 12:
                // One answered in words needs what it is about too, and no line for a button
                _g.apply(void 0, [_o.sent()]).toContain('Shown on your card');
                note = function (n, more) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _a = String;
                            return [4 /*yield*/, $.tool.call(__assign({ tool: 'mcp__codopus__note', tool_use_id: "n".concat(n), agentId: 'a1', text: 'The plan is ready.', questions: [QUESTION] }, more))];
                        case 1: return [2 /*return*/, _a.apply(void 0, [(_b.sent()).result])];
                    }
                }); }); };
                _h = expect;
                return [4 /*yield*/, note(1, { choices: choices })];
            case 13:
                _h.apply(void 0, [_o.sent()]).toContain('Not noted, and your questions not kept: ');
                _j = expect;
                return [4 /*yield*/, note(2, {})];
            case 14:
                _j.apply(void 0, [_o.sent()]).toContain('this one carries no `details`');
                // (one that reads as yes or no gets Yes and No, which its details then say)
                _k = expect;
                return [4 /*yield*/, note(3, { details: ABOUT })];
            case 15:
                // (one that reads as yes or no gets Yes and No, which its details then say)
                _k.apply(void 0, [_o.sent()]).toContain('has no line in its `details` for the buttons "Yes", "No"');
                _l = expect;
                return [4 /*yield*/, note(4, { choices: choices, details: "".concat(ABOUT, "\n\n").concat(BUTTONS) })];
            case 16:
                _l.apply(void 0, [_o.sent()]).toBe('Noted.');
                _m = expect;
                return [4 /*yield*/, note(5, { questions: [] })];
            case 17:
                _m.apply(void 0, [_o.sent()]).toBe('Noted.');
                return [4 /*yield*/, list.unmount()];
            case 18:
                _o.sent();
                return [2 /*return*/];
        }
    });
}); });
