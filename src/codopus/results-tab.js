// The Results tab and each result's own tab: the list, a result drawn whole, put away and brought back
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
// Message on a result: the box above the chat opens (openBar), and what is typed there goes to the result's own task
// while its card can be changed, else to a fresh task the panel starts itself, told the result by its path. Nothing is said in the chat
var CONTINUE_FROM = function (r, now, words) { return "Continue from the result \"".concat(r.title, "\" (").concat(dated(r.at, now), "), ").concat(reportPath(r), "/report.md: ").concat(words); };
// (on its way from the press's own hook, which waits for it before it sends what the press left to send: answersOnWay)
var continueFrom = function ($, id, words, files) {
    if (files === void 0) { files = []; }
    var run = continueNow($, id, words, files);
    answersOnWay.add(run);
    void run.finally(function () { return answersOnWay.delete(run); }).catch(function () { return undefined; });
    return run;
};
var continueNow = function ($_1, id_1, words_1) {
    var args_1 = [];
    for (var _i = 3; _i < arguments.length; _i++) {
        args_1[_i - 3] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, id_1, words_1], args_1, true), void 0, function ($, id, words, files) {
        var r, card, _a, text, _b, _c, _d;
        if (files === void 0) { files = []; }
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0: return [4 /*yield*/, ownReports($)];
                case 1:
                    r = (_e.sent()).find(function (one) { return one.id === id; });
                    if (!r || (!words.trim() && !files.length))
                        return [2 /*return*/];
                    if (!r.agent) return [3 /*break*/, 3];
                    return [4 /*yield*/, read($, todos)];
                case 2:
                    _a = (_e.sent()).find(function (one) { return one.id === r.agent && canChange(one); });
                    return [3 /*break*/, 4];
                case 3:
                    _a = undefined;
                    _e.label = 4;
                case 4:
                    card = _a;
                    if (card)
                        return [2 /*return*/, changeTask($, card.id, words.trim(), files)];
                    _b = "".concat;
                    _c = CONTINUE_FROM;
                    _d = [r];
                    return [4 /*yield*/, nowOf($)];
                case 5:
                    text = _b.apply("", [_c.apply(void 0, _d.concat([_e.sent(), words.trim() || '(no words, only the files below)']))]).concat(filesNote(files));
                    // (after the press's hook, which waits for this: a start from inside it waits on that hook for good)
                    void panelStart($, { fork: false, background: true, subagentType: 'codopus:task', description: cut(r.title, 60), prompt: named("{Name} wrote in the panel on a result whose task has ended. ".concat(text)) }, words.trim()).catch(function (err) { return log($, "result not continued: ".concat(String(err))); });
                    return [2 /*return*/];
            }
        });
    });
};
// ---- Reports in panes of their own: the list as "Reports", and each report opened as a pane titled with its name ----
// The list's pane; a report's pane is named after the report. At most this many reports are open as panes: opening one more
// closes the one opened longest ago
var REPORTS_PANE = 'reports';
var REPORTS_TITLE = 'Results';
var REPORT_PANES = 3;
// A pane's id is at most 64 letters, digits, '_' and '-': a longer one keeps its head and a mark of the whole, so two never meet
var paneOf = function (r) {
    var id = "report-".concat(r.id.replace(/[^A-Za-z0-9_-]/g, '-'));
    return id.length <= 64 ? id : "".concat(id.slice(0, 52), "-").concat(mark(r.id).replace(/\D/g, '').slice(-11));
};
// Which picture each open report shows, by its pane
var pictureAt = new Map();
// A number for what one pane's drawing shows, for its buttons' keys: it moves each time that drawing differs from the one before
var drawings = new Map();
var drawingMark = function (pane, shown) {
    var _a;
    var look = JSON.stringify(shown);
    var was = drawings.get(pane);
    if ((was === null || was === void 0 ? void 0 : was.look) === look)
        return String(was.n);
    // The first number of a load starts past any key an earlier load drew, so a pane that stayed up across a reload is taken afresh
    var n = ((_a = was === null || was === void 0 ? void 0 : was.n) !== null && _a !== void 0 ? _a : presses * 1000) + 1;
    drawings.set(pane, { look: look, n: n });
    return String(n);
};
var redraw = function ($) { return drawAgain($); };
// Opens a pane from a press, in front: the app leaves a pane already open where it is, behind another tab, so one open but not
// shown is opened again
// The tabs as the engine lists them, one word each: id, then s shown, f holding the keyboard, p drawn, for the log
var rosterOf = function (panes) {
    return panes.map(function (pane) { return "".concat(pane.id, ":").concat(pane.isShown ? 's' : '').concat(pane.isFocused ? 'f' : '').concat(pane.isPlaced ? 'p' : ''); }).join(' ') || 'none';
};
// A button's onPress runs with the handle of the drawing it sits in, which the engine never counts as the person asking: a narrow
// terminal (under 144 columns, a phone over ssh) left every tab a press opened undrawn, and the panel, opened again to take back the
// keys, vanished with it. So while a press of the mod's in the terminal is answered, a tab move is handed to that press's own
// `ui.press` hook (tabHooks), whose handle the engine counts as the person's, and done there
var tabMoves = tabMoveQueue();
var comingTab = function (opening) { return tabMoves.coming(opening); };
var front = function ($, id, title) { return __awaiter(_this, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (tabMoves.isPressing())
                    return [2 /*return*/, tabMoves.handOver({ kind: 'front', id: id, title: title })];
                return [4 /*yield*/, frontAsked($, id, title)];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// What a press's hook does with a move handed over, by its own handle
var runTabMove = function ($, move) { return (move.kind === 'front' ? frontAsked($, move.id, move.title) : backAsked($, move.id)); };
// Closing and opening a tab again to let go of the keys or bring it forward puts it last, so the panel could end up on the right of
// Stats or a Details tab. The panel is always the first tab: if another stands before it, every tab but the panel is closed and opened
// again in the order they stood, after it, the one asked for in front
var listFirst = function ($, front) { return __awaiter(_this, void 0, void 0, function () {
    var panes, _loop_1, _i, _a, pane;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
            case 1:
                panes = _b.sent();
                if (panes.findIndex(function (pane) { return pane.id === LIST; }) <= 0)
                    return [2 /*return*/];
                _loop_1 = function (pane) {
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0: return [4 /*yield*/, $.ui.close({ id: pane.id }).catch(function () { return undefined; })];
                            case 1:
                                _c.sent();
                                return [4 /*yield*/, (pane.id === front ? $.ui.open({ id: pane.id, title: pane.title, focus: true }) : $.ui.open({ id: pane.id, title: pane.title })).catch(function (err) { return log($, "".concat(pane.id, " not opened again: ").concat(String(err))); })];
                            case 2:
                                _c.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, _a = panes.filter(function (one) { return one.id !== LIST; });
                _b.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 5];
                pane = _a[_i];
                return [5 /*yield**/, _loop_1(pane)];
            case 3:
                _b.sent();
                _b.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5: return [2 /*return*/];
        }
    });
}); };
var frontAsked = function ($, id, title) { return __awaiter(_this, void 0, void 0, function () {
    var shown, _a, before, surfaces, _i, before_1, pane, list, was_1, isBlind, holding, _b, _loop_2, _c, holding_1, held_1, was, _d, opened, _e, _f, _g, _h, _j;
    var _this = this;
    return __generator(this, function (_k) {
        switch (_k.label) {
            case 0:
                shown = function () { return __awaiter(_this, void 0, void 0, function () { var _a; var _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _a = Boolean;
                            return [4 /*yield*/, $.ui.panes()];
                        case 1: return [2 /*return*/, _a.apply(void 0, [(_b = (_c.sent()).find(function (pane) { return pane.id === id; })) === null || _b === void 0 ? void 0 : _b.isShown])
                            // A press inside a tab gives that tab the keyboard, and the engine never shows a new tab over the one holding it: it waits on
                            // the screen to honour the open's focus, which a screen with a turn running or text in the box refuses (seen every press in a
                            // chat the app runs on another Mac over ssh). The tab holding the keyboard is closed and opened again first, so it lets go.
                            // The new tab opens behind it before that, so the sidebar always holds a tab: with none open it slid shut and open again
                            // In a chat the app runs on another Mac over ssh the engine has no surface to ask ("no-surface"): it lists the open tabs but
                            // says of none that it is shown, drawn or holding the keyboard, though the app draws them and one does hold it. There every
                            // other tab of the mod may be the one pressed in, so each is closed and opened again, in the order they stand. Elsewhere a
                            // roster that says nothing has nothing drawn, and is left alone
                            // (both asked at once: each trip to Claude's engine came before the tab opened)
                        ];
                    }
                }); }); };
                return [4 /*yield*/, Promise.all([$.ui.panes(), $.session.surfaces().catch(function () { return []; })])
                    // A terminal has one narrow row of tabs: every press opening a tab of its own crowded it past reading, and the panel, closed and
                    // opened again to let go of the keys, moved along it. There the panel stays first and one other tab is open beside it at a time
                ];
            case 1:
                _a = _k.sent(), before = _a[0], surfaces = _a[1];
                if (!(surfaces.length && surfaces.every(function (one) { return one === 'terminal'; }))) return [3 /*break*/, 12];
                _i = 0, before_1 = before;
                _k.label = 2;
            case 2:
                if (!(_i < before_1.length)) return [3 /*break*/, 5];
                pane = before_1[_i];
                if (!(pane.id !== LIST && pane.id !== id)) return [3 /*break*/, 4];
                return [4 /*yield*/, $.ui.close({ id: pane.id }).catch(function () { return undefined; })];
            case 3:
                _k.sent();
                _k.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5:
                list = before.find(function (pane) { return pane.id === LIST; });
                was_1 = before.find(function (pane) { return pane.id === id; });
                if (!((list === null || list === void 0 ? void 0 : list.isFocused) || (was_1 && !was_1.isShown))) return [3 /*break*/, 10];
                if (!was_1) return [3 /*break*/, 7];
                return [4 /*yield*/, $.ui.close({ id: id }).catch(function () { return undefined; })];
            case 6:
                _k.sent();
                _k.label = 7;
            case 7:
                if (!(list === null || list === void 0 ? void 0 : list.isFocused)) return [3 /*break*/, 10];
                return [4 /*yield*/, $.ui.close({ id: LIST }).catch(function () { return undefined; })];
            case 8:
                _k.sent();
                return [4 /*yield*/, $.ui.open({ id: LIST, title: LIST_TITLE, rows: PANEL_ROWS }).catch(function (err) { return log($, "panel not opened again: ".concat(String(err))); })];
            case 9:
                _k.sent();
                _k.label = 10;
            case 10: return [4 /*yield*/, $.ui.open({ id: id, title: title, focus: true })];
            case 11:
                _k.sent();
                return [2 /*return*/];
            case 12:
                isBlind = isRunFromAfar && before.length > 0 && !before.some(function (pane) { return pane.isPlaced || pane.isShown || pane.isFocused; });
                holding = before.filter(function (pane) { return (isBlind || pane.isFocused) && pane.id !== id; });
                if (!isBlind) return [3 /*break*/, 14];
                return [4 /*yield*/, log($, "front ".concat(id, ": the engine says no tab is shown or holding the keyboard; ").concat(holding.length, " other tabs closed and opened again first"))];
            case 13:
                _k.sent();
                _k.label = 14;
            case 14:
                _b = holding.length;
                if (!_b) return [3 /*break*/, 16];
                return [4 /*yield*/, $.ui.panes()];
            case 15:
                _b = !(_k.sent()).some(function (pane) { return pane.id === id; });
                _k.label = 16;
            case 16:
                if (!_b) return [3 /*break*/, 18];
                return [4 /*yield*/, $.ui.open({ id: id, title: title })];
            case 17:
                _k.sent();
                _k.label = 18;
            case 18:
                _loop_2 = function (held_1) {
                    return __generator(this, function (_l) {
                        switch (_l.label) {
                            case 0: return [4 /*yield*/, $.ui.close({ id: held_1.id }).catch(function () { return undefined; })];
                            case 1:
                                _l.sent();
                                return [4 /*yield*/, $.ui.open({ id: held_1.id, title: held_1.title }).catch(function (err) { return log($, "".concat(held_1.id, " not opened again: ").concat(String(err))); })];
                            case 2:
                                _l.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _c = 0, holding_1 = holding;
                _k.label = 19;
            case 19:
                if (!(_c < holding_1.length)) return [3 /*break*/, 22];
                held_1 = holding_1[_c];
                return [5 /*yield**/, _loop_2(held_1)];
            case 20:
                _k.sent();
                _k.label = 21;
            case 21:
                _c++;
                return [3 /*break*/, 19];
            case 22:
                if (!holding.length) return [3 /*break*/, 24];
                return [4 /*yield*/, $.ui.panes()];
            case 23:
                _d = _k.sent();
                return [3 /*break*/, 25];
            case 24:
                _d = before;
                _k.label = 25;
            case 25:
                was = (_d).find(function (pane) { return pane.id === id; });
                if (!(was && !was.isShown)) return [3 /*break*/, 27];
                return [4 /*yield*/, $.ui.close({ id: id }).catch(function () { return undefined; })];
            case 26:
                _k.sent();
                _k.label = 27;
            case 27: return [4 /*yield*/, $.ui.open({ id: id, title: title, focus: true })];
            case 28:
                opened = _k.sent();
                return [4 /*yield*/, listFirst($, id)];
            case 29:
                _k.sent();
                void watchTabs($, [id], 'it opened').catch(function () { return undefined; });
                if (!isRunFromAfar) return [3 /*break*/, 32];
                _e = log;
                _f = [$];
                _h = (_g = "front ".concat(id, ": ").concat(holding.length, " let go first; opened ").concat(opened.isPlaced ? 'drawn' : "undrawn (".concat(opened.reason, ")"), "; tabs ")).concat;
                _j = rosterOf;
                return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
            case 30: return [4 /*yield*/, _e.apply(void 0, _f.concat([_h.apply(_g, [_j.apply(void 0, [_k.sent()])])]))
                // The pane pressed in stays in front while its press runs: once it has run, the new pane is opened again, which brings it forward
                // Only where the surface says which pane it shows: a chat the app runs on another Mac over ssh says none is shown, ever, and there
                // this open from a timer, which no press asked for, left a tab the mod never drew in place of the one drawn (seen on the M4)
            ];
            case 31:
                _k.sent();
                _k.label = 32;
            case 32: return [4 /*yield*/, shown()];
            case 33:
                // The pane pressed in stays in front while its press runs: once it has run, the new pane is opened again, which brings it forward
                // Only where the surface says which pane it shows: a chat the app runs on another Mac over ssh says none is shown, ever, and there
                // this open from a timer, which no press asked for, left a tab the mod never drew in place of the one drawn (seen on the M4)
                if (!(_k.sent()))
                    $.clock.after(150, function () { return __awaiter(_this, void 0, void 0, function () {
                        var panes, mine, now;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, $.ui.panes()];
                                case 1:
                                    panes = _a.sent();
                                    mine = panes.find(function (pane) { return pane.id === id; });
                                    // Closed by the person meanwhile, already in front, or a screen that says nothing of what it shows: left as it is
                                    if (!mine || mine.isShown || !panes.some(function (pane) { return pane.isShown; }))
                                        return [2 /*return*/];
                                    return [4 /*yield*/, $.ui.close({ id: id }).catch(function () { return undefined; })];
                                case 2:
                                    _a.sent();
                                    return [4 /*yield*/, $.ui.open({ id: id, title: title, focus: true })];
                                case 3:
                                    _a.sent();
                                    return [4 /*yield*/, $.ui.panes()];
                                case 4:
                                    now = (_a.sent()).find(function (pane) { return pane.id === id; });
                                    return [4 /*yield*/, log($, "front ".concat(id, " again: shown ").concat(Boolean(now === null || now === void 0 ? void 0 : now.isShown), ", drawn ").concat(Boolean(now === null || now === void 0 ? void 0 : now.isPlaced)))];
                                case 5:
                                    _a.sent();
                                    return [2 /*return*/];
                            }
                        });
                    }); });
                return [2 /*return*/];
        }
    });
}); };
// A tab of the mod's own, other than the list, that is open and not drawn was left by an open no press asked for: it is closed, so
// the person never looks at an empty tab, and a press opens it again, drawn. Run as the mod loads and as the session starts
// Only while a surface places this chat's panes (one of them is drawn): with none attached every pane waits undrawn, rightly
var closeUndrawn = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var panes, _loop_3, _i, panes_1, pane;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
            case 1:
                panes = _b.sent();
                if (!panes.some(function (pane) { return pane.isPlaced; }))
                    return [2 /*return*/];
                _loop_3 = function (pane) {
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0:
                                if (pane.id === LIST || pane.isPlaced)
                                    return [2 /*return*/, "continue"];
                                return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
                            case 1:
                                // Read again just before: a press meanwhile may have opened it afresh, drawn
                                if (((_a = (_c.sent()).find(function (one) { return one.id === pane.id; })) === null || _a === void 0 ? void 0 : _a.isPlaced) !== false)
                                    return [2 /*return*/, "continue"];
                                return [4 /*yield*/, $.ui.close({ id: pane.id }).catch(function () { return undefined; })];
                            case 2:
                                _c.sent();
                                return [4 /*yield*/, log($, "undrawn tab ".concat(pane.id, " closed"))];
                            case 3:
                                _c.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, panes_1 = panes;
                _b.label = 2;
            case 2:
                if (!(_i < panes_1.length)) return [3 /*break*/, 5];
                pane = panes_1[_i];
                return [5 /*yield**/, _loop_3(pane)];
            case 3:
                _b.sent();
                _b.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5: return [2 /*return*/];
        }
    });
}); };
// A picture that is an SVG of the work's own is drawn as it is, when it is small enough to draw
var svgOf = function ($, path) { return __awaiter(_this, void 0, void 0, function () {
    var text;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, readOr($, path)];
            case 1:
                text = _a.sent();
                return [2 /*return*/, text.includes('<svg') && text.length <= SVG_CHARS ? { source: text, width: 0, height: 0 } : null];
        }
    });
}); };
var openReport = function ($, id) {
    presses += 1;
    void comingTab((function () { return __awaiter(_this, void 0, void 0, function () {
        var r, open, _i, _a, pane, kept, now;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, ownReports($)];
                case 1:
                    r = (_b.sent()).find(function (one) { return one.id === id; });
                    if (!r)
                        return [2 /*return*/];
                    // A report brought in by hand gets its small copies when it is first opened
                    return [4 /*yield*/, makeThumbs($, r).catch(function (err) { return log($, "small copies of report ".concat(id, " not made: ").concat(String(err))); })];
                case 2:
                    // A report brought in by hand gets its small copies when it is first opened
                    _b.sent();
                    return [4 /*yield*/, $.ui.panes()];
                case 3:
                    open = (_b.sent()).filter(function (pane) { return pane.id.startsWith('report-') && pane.id !== paneOf(r); });
                    _i = 0, _a = open.slice(0, Math.max(0, open.length - (REPORT_PANES - 1)));
                    _b.label = 4;
                case 4:
                    if (!(_i < _a.length)) return [3 /*break*/, 7];
                    pane = _a[_i];
                    return [4 /*yield*/, $.ui.close({ id: pane.id }).catch(function () { return undefined; })
                        // Its tab is named after it; rounds of one piece of work, which share a name, by their time too
                    ];
                case 5:
                    _b.sent();
                    _b.label = 6;
                case 6:
                    _i++;
                    return [3 /*break*/, 4];
                case 7: return [4 /*yield*/, ownReports($)];
                case 8:
                    kept = _b.sent();
                    return [4 /*yield*/, nowOf($)];
                case 9:
                    now = _b.sent();
                    return [4 /*yield*/, front($, paneOf(r), kept.some(function (one) { return one.id !== r.id && one.title === r.title; }) ? "".concat(cut(r.title, 22), " \u00B7 ").concat(time(r.at, now)) : cut(r.title, 30))
                        // The pressed row gets a new name, so the app does not hold the list where that button was
                    ];
                case 10:
                    _b.sent();
                    // The pressed row gets a new name, so the app does not hold the list where that button was
                    redraw($);
                    return [2 /*return*/];
            }
        });
    }); })()).catch(function (err) { return log($, "report ".concat(id, " not opened: ").concat(String(err))); });
};
// Puts a result away, or brings it back: its entry, every round of its work, leaves the list and the chat's note, nothing in it
// waits, and its open tabs close. The mark is kept beside each report; nothing is deleted or rewritten
var archiving = new Set();
var archiveReport = function ($, r, isArchived) {
    var entry = r.agent || r.id;
    if (archiving.has(entry))
        return;
    archiving.add(entry);
    presses += 1;
    void (function () { return __awaiter(_this, void 0, void 0, function () {
        var kept, rounds, now, _loop_4, _i, rounds_1, one, tabs_1, _a, _b, pane;
        var _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0: return [4 /*yield*/, ownReports($)];
                case 1:
                    kept = (_d.sent()).filter(function (one) { return Boolean(one.archived) !== isArchived; });
                    rounds = (_c = entriesOf(kept).find(function (entry) { return entry.some(function (one) { return one.id === r.id; }); })) !== null && _c !== void 0 ? _c : [];
                    return [4 /*yield*/, nowOf($)
                        // Each round is marked even when another's mark fails, so the press leaves as little half done as it can
                        // Brought back keeps when, so another Mac that has it put away follows the later of the two
                    ];
                case 2:
                    now = _d.sent();
                    _loop_4 = function (one) {
                        return __generator(this, function (_e) {
                            switch (_e.label) {
                                case 0: return [4 /*yield*/, markReport($, one, isArchived ? { archived: now } : { archived: undefined, broughtBack: now }).catch(function (err) { return log($, "result ".concat(one.id, " not ").concat(isArchived ? 'archived' : 'brought back', ": ").concat(String(err))); })
                                    // One brought back is listed in its place, even one that came after the list was opened
                                ];
                                case 1:
                                    _e.sent();
                                    return [2 /*return*/];
                            }
                        });
                    };
                    _i = 0, rounds_1 = rounds;
                    _d.label = 3;
                case 3:
                    if (!(_i < rounds_1.length)) return [3 /*break*/, 6];
                    one = rounds_1[_i];
                    return [5 /*yield**/, _loop_4(one)];
                case 4:
                    _d.sent();
                    _d.label = 5;
                case 5:
                    _i++;
                    return [3 /*break*/, 3];
                case 6:
                    // One brought back is listed in its place, even one that came after the list was opened
                    if (!isArchived && reportsListed.size)
                        reportsListed = new Set(__spreadArray(__spreadArray([], reportsListed, true), rounds.map(function (one) { return one.id; }), true));
                    if (!isArchived) return [3 /*break*/, 11];
                    tabs_1 = new Set(rounds.map(paneOf));
                    _a = 0;
                    return [4 /*yield*/, $.ui.panes()];
                case 7:
                    _b = (_d.sent()).filter(function (one) { return tabs_1.has(one.id); });
                    _d.label = 8;
                case 8:
                    if (!(_a < _b.length)) return [3 /*break*/, 11];
                    pane = _b[_a];
                    return [4 /*yield*/, $.ui.close({ id: pane.id }).catch(function () { return undefined; })];
                case 9:
                    _d.sent();
                    _d.label = 10;
                case 10:
                    _a++;
                    return [3 /*break*/, 8];
                case 11: return [2 /*return*/];
            }
        });
    }); })()
        .catch(function (err) { return log($, "result ".concat(r.id, " not ").concat(isArchived ? 'archived' : 'brought back', ": ").concat(String(err))); })
        .finally(function () { return (archiving.delete(entry), redraw($)); });
};
// The reports shown when the list was last opened from the Codopus pane. One that arrives while the person reads the list waits,
// counted in its heading, so no row moves under the pointer
var reportsListed = new Set();
// A subject in letters the slug drops stands alone, by its id
var subjectOf = function (r) { return slug(r.subject || r.title) || r.id; };
// One entry per piece of work, its newest report first and its earlier rounds after it. Rounds of one work are: the same work
// reporting again; work started from a report (its `from`); and reports on one subject whose titles lead with that subject. A report
// brought in by hand is an entry of its own unless one of these joins it
// (the grouping is kept by what it reads of each result, in the list's order, as places in the list: a drawing asks for it several
// times, and each list it is given is a new one)
var ENTRIES_HELD = 6;
var entriesHeld = new Map();
var entriesOf = function (list) {
    var _a, _b;
    var key = '';
    for (var _i = 0, list_1 = list; _i < list_1.length; _i++) {
        var r = list_1[_i];
        key += "".concat(r.id, "\n").concat((_a = r.agent) !== null && _a !== void 0 ? _a : '', "\n").concat((_b = r.from) !== null && _b !== void 0 ? _b : '', "\n").concat(r.subject, "\n").concat(r.title, "\n");
    }
    var held = entriesHeld.get(key);
    if (held)
        return heldIn(entriesHeld, key, held, ENTRIES_HELD).map(function (entry) { return entry.map(function (n) { return list[n]; }); });
    var head = new Map(list.map(function (r) { return [r.id, r.id]; }));
    var find = function (id) {
        var _a;
        var up = (_a = head.get(id)) !== null && _a !== void 0 ? _a : id;
        return up === id ? id : find(up);
    };
    var join = function (a, b) {
        var _a = [find(a), find(b)], x = _a[0], y = _a[1];
        if (x !== y)
            head.set(x, y);
    };
    var firsts = new Map();
    var by = function (key, r) { return (firsts.has(key) ? join(r.id, firsts.get(key)) : firsts.set(key, r.id)); };
    for (var _c = 0, list_2 = list; _c < list_2.length; _c++) {
        var r = list_2[_c];
        if (r.agent)
            by("agent:".concat(r.agent), r);
        if (r.from && head.has(r.from))
            join(r.id, r.from);
        var subject = slug(r.subject);
        if (subject && (slug(r.title) === subject || slug(r.title).startsWith("".concat(subject, "-"))))
            by("subject:".concat(subject), r);
    }
    var places = __spreadArray([], list.reduce(function (all, r, n) { var _a; return all.set(find(r.id), __spreadArray(__spreadArray([], ((_a = all.get(find(r.id))) !== null && _a !== void 0 ? _a : []), true), [n], false)); }, new Map()).values(), true);
    return heldIn(entriesHeld, key, places, ENTRIES_HELD).map(function (entry) { return entry.map(function (n) { return list[n]; }); });
};
// What a report waits on now: an earlier round's open items were asked again, or not, by its newest round
var newestOf = function (list) { return new Set(entriesOf(list).map(function (entry) { var _a; return (_a = entry[0]) === null || _a === void 0 ? void 0 : _a.id; })); };
// Words that say what a piece of work is about, for telling whether a brief that names a report goes on with that work
var aboutWords = function (text) { return new Set(slug(text).split('-').filter(function (word) { return word.length >= 4 && !['with', 'from', 'that', 'this', 'into', 'your', 'what', 'when', 'work'].includes(word); })); };
var openReports = function ($) {
    presses += 1;
    return comingTab((function () { return __awaiter(_this, void 0, void 0, function () {
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = Set.bind;
                    return [4 /*yield*/, ownReports($)];
                case 1:
                    reportsListed = new (_a.apply(Set, [void 0, (_b.sent()).map(function (r) { return r.id; })]))();
                    redraw($);
                    return [4 /*yield*/, front($, REPORTS_PANE, REPORTS_TITLE)];
                case 2:
                    _b.sent();
                    return [2 /*return*/];
            }
        });
    }); })());
};
var day = function (at, now) { var _a; return (_a = dated(at, now).split(',')[0]) !== null && _a !== void 0 ? _a : ''; };
var time = function (at, now) { var _a; return (day(at, now) === day(now, now) ? ((_a = dated(at, now).split(', ')[1]) !== null && _a !== void 0 ? _a : '') : dated(at, now)); };
// On the Codopus pane the reports are one small button. It sits on the line above the cards, beside the chat's own size, so
// nothing below it moves when a report arrives
var reportsButton = function ($, ui, all, isKeyed) {
    if (isKeyed === void 0) { isKeyed = false; }
    var Box = ui.Box, Button = ui.Button;
    var list = all.filter(function (r) { return !r.archived; });
    if (!list.length)
        return null;
    return (<Box key="reports-button" flexDirection="row" alignItems="center" gap={1} flexShrink={0}>
      <Button key={"reports-open-".concat(presses)} label={"Results ".concat(entriesOf(list).length)} hotkey={isKeyed ? 'r' : undefined} plain={isKeyed ? true : undefined} onPress={function () { return void openReports($).catch(function (err) { return log($, "reports not opened: ".concat(String(err))); }); }}/>
    </Box>);
};
// The list, one line a row: the title, when, and Archive at its right, a mark while it waits on the person. First what waits on
// the person, then the few newest, then the rest folded into one row, "Earlier N", and those put away into "Archived N". Rounds of
// one work are one row, its newest; the earlier rounds are listed inside its tab
var RECENT = 5;
var isEarlierOpen = false;
var isArchivedOpen = false;
// Unfolded, Earlier and Archived list this many rows at first and a row that shows as many more: a thousand results in one drawing
// were past what the app draws, and it showed "Nothing to show yet" (drawingFits). Fewer, while the drawing would not fit
var RESULTS_PAGE = 50;
var earlierMost = RESULTS_PAGE;
var archivedMost = RESULTS_PAGE;
// Each one page less, for a drawing that would not fit; false once both are at one page
var fewerResults = function () {
    if (earlierMost <= RESULTS_PAGE && archivedMost <= RESULTS_PAGE)
        return false;
    earlierMost = Math.max(RESULTS_PAGE, earlierMost - RESULTS_PAGE);
    archivedMost = Math.max(RESULTS_PAGE, archivedMost - RESULTS_PAGE);
    return true;
};
// When, as short as it fits its place: the time today, the day this year, the year before that
var when = function (at, now) { return (day(at, now) === day(now, now) ? time(at, now) : new Date(at).getFullYear() === new Date(now).getFullYear() ? day(at, now) : String(new Date(at).getFullYear())); };
var reportsView = function ($, ui, all, now, line, height) {
    if (height === void 0) { height = 0; }
    var Box = ui.Box, Button = ui.Button, Text = ui.Text;
    var list = all.filter(function (r) { return !r.archived; });
    var gone = entriesOf(all.filter(function (r) { return r.archived; }));
    // A new round of an entry already listed shows in its place; a new entry waits
    var shown = reportsListed.size ? entriesOf(list).filter(function (entry) { return entry.some(function (r) { return reportsListed.has(r.id); }); }).flat() : list;
    var entries = entriesOf(shown);
    var fresh = entriesOf(list).length - entries.length;
    var _a = [entries.slice(0, RECENT), entries.slice(RECENT)], recent = _a[0], earlier = _a[1];
    // The app keeps each button it drew by its key, with the handle of its first drawing; the engine gives every button a new handle
    // whenever anything in the drawing changes (a result arriving, a fold, a time). A key that stayed then pressed a dead handle and
    // nothing opened, press after press. So every key here carries a mark of what the drawing shows, which moves whenever it changes
    var gen = drawingMark(REPORTS_PANE, __spreadArray([presses, line, height, fresh, isEarlierOpen, isArchivedOpen, earlierMost, archivedMost, 'isTerminal' in ui, earlier.length, gone.length], [recent, isEarlierOpen ? earlier.slice(0, earlierMost) : [], isArchivedOpen ? gone.slice(0, archivedMost) : []].map(function (group) { return group.map(function (entry) { return (entry[0] ? "".concat(entry[0].id, "|").concat(entry[0].title, "|").concat(when(entry[0].at, now)) : ''); }); }), true));
    var fold = function (key, label, isOpen, onPress) { return (<Box key={key} flexDirection="row" gap={1} height={1} overflow="hidden" alignItems="flex-start" flexShrink={0}>
      {/* In the rows' title column */}
      <Box width={1} flexShrink={0}/>
      <Button key={"".concat(key, "-").concat(gen)} label={"".concat(isOpen ? '▾' : '▸', " ").concat(label)} plain dimColor onPress={function () { return void ((presses += 1), onPress(), redraw($)); }}/>
    </Box>); };
    // One row, one line: the title pressed opens it; when and Archive sit at the right, the same width on every row
    var rowNo = 0;
    var row = function (entry) {
        var r = entry[0];
        if (!r)
            return null;
        // In the terminal the first nine rows are numbered, and the number opens the result
        rowNo += 1;
        var digit = 'isTerminal' in ui && rowNo <= 9 ? String(rowNo) : undefined;
        return (<Box key={"entry-".concat(r.id)} flexDirection="row" alignItems="center" gap={2} height={1} overflow="hidden" flexShrink={0}>
        <Box flexDirection="row" alignItems="center" gap={1} flexGrow={1} flexShrink={1} minWidth={0}>
          {/* In the column the folded rows' labels start in */}
          <Box width={1} flexShrink={0}/>
          <Box flexGrow={1} flexShrink={1} minWidth={0} alignItems="flex-start">
            <Button key={"report-".concat(r.id, "-").concat(gen)} label={cut(r.title, line - (digit ? 25 : 22))} plain hotkey={digit} onPress={function () { return openReport($, r.id); }}/>
          </Box>
        </Box>
        <Box width={6} flexShrink={0} justifyContent="flex-end">
          <Text dimColor>{when(r.at, now)}</Text>
        </Box>
        <Button key={"archive-".concat(r.id, "-").concat(gen)} label="Archive" plain dimColor onPress={function () { return archiveReport($, r, true); }}/>
      </Box>);
    };
    var rows = function (group) { return (<Box flexDirection="column" flexShrink={0}>
      {group.map(row)}
    </Box>); };
    // Under a page of unfolded rows, the row that shows the next page
    var more = function (key, left, onPress) {
        return left > 0 ? (<Box key={key} flexDirection="row" gap={1} height={1} overflow="hidden" alignItems="flex-start" flexShrink={0}>
        <Box width={1} flexShrink={0}/>
        <Button key={"".concat(key, "-").concat(gen)} label={"Show ".concat(Math.min(RESULTS_PAGE, left), " more")} plain dimColor onPress={function () { return void ((presses += 1), onPress(), redraw($)); }}/>
      </Box>) : null;
    };
    return (<Box key="reports" flexDirection="column" gap={1} flexGrow={1}>
      <Box key="reports-head" flexDirection="row" alignItems="center" gap={2} backgroundColor={FILL} paddingX={2} paddingY={1} flexShrink={0}>
        <Box flexGrow={1} flexShrink={1} minWidth={0} flexDirection="row" alignItems="center" gap={1}>
          <Text bold>Results</Text>
          <Text dimColor>{"".concat(entries.length)}</Text>
        </Box>
        {fresh ? <Button key={"reports-fresh-".concat(gen)} label={"Show ".concat(fresh, " new ").concat(fresh === 1 ? 'result' : 'results')} onPress={function () { return void openReports($).catch(function (err) { return log($, "reports not opened: ".concat(String(err))); }); }}/> : null}
      </Box>
      {!shown.length && !gone.length ? <Text dimColor>No results yet.</Text> : null}
      {recent.length ? band(ui, 'reports-recent', 'Newest', '', rows(recent)) : null}
      {earlier.length || gone.length ? (<Box key="reports-folded" flexDirection="column" backgroundColor={FILL} paddingX={2} paddingY={1} flexShrink={0}>
          {earlier.length ? fold('earlier-fold', "Earlier ".concat(earlier.length), isEarlierOpen, function () { return ((isEarlierOpen = !isEarlierOpen), (earlierMost = RESULTS_PAGE)); }) : null}
          {earlier.length && isEarlierOpen ? rows(earlier.slice(0, earlierMost)) : null}
          {isEarlierOpen ? more('earlier-more', earlier.length - earlierMost, function () { return (earlierMost += RESULTS_PAGE); }) : null}
          {gone.length ? fold('archived-fold', "Archived ".concat(gone.length), isArchivedOpen, function () { return ((isArchivedOpen = !isArchivedOpen), (archivedMost = RESULTS_PAGE)); }) : null}
          {gone.length && isArchivedOpen
                ? gone.slice(0, archivedMost).map(function (entry) {
                    var r = entry[0];
                    if (!r)
                        return null;
                    return (<Box key={"archived-".concat(r.id)} flexDirection="row" alignItems="center" gap={2} height={1} overflow="hidden" flexShrink={0}>
                    <Box flexDirection="row" gap={1} flexGrow={1} flexShrink={1} minWidth={0} alignItems="flex-start">
                      <Box width={1} flexShrink={0}/>
                      <Button key={"report-".concat(r.id, "-").concat(gen)} label={cut(r.title, line - 24)} plain dimColor onPress={function () { return openReport($, r.id); }}/>
                    </Box>
                    <Box width={6} flexShrink={0} justifyContent="flex-end">
                      <Text dimColor>{when(r.at, now)}</Text>
                    </Box>
                    <Button key={"unarchive-".concat(r.id, "-").concat(gen)} label="Bring back" plain onPress={function () { return archiveReport($, r, false); }}/>
                  </Box>);
                })
                : null}
          {isArchivedOpen ? more('archived-more', gone.length - archivedMost, function () { return (archivedMost += RESULTS_PAGE); }) : null}
        </Box>) : null}
    </Box>);
};
// ---- A result at a glance (glance.tsx): its answer first, in the chat's Result box and at the top of its page ----
// Push it: the go-ahead its task asks for now, pressed as on its card; else the task is told to
var releaseAsk = function (card) { return (card && needsPerson(card) ? asksOf(card).find(function (ask) { var _a; return ask.release && ((_a = ask.choices) === null || _a === void 0 ? void 0 : _a[0]); }) : undefined); };
var pushResult = function ($_1, agent_1) {
    var args_1 = [];
    for (var _i = 2; _i < arguments.length; _i++) {
        args_1[_i - 2] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, agent_1], args_1, true), void 0, function ($, agent, report) {
        var card, ask, r;
        var _a;
        if (report === void 0) { report = ''; }
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    presses += 1;
                    return [4 /*yield*/, read($, todos)];
                case 1:
                    card = (_b.sent()).find(function (one) { return one.id === agent; });
                    ask = releaseAsk(card);
                    if (card && ((_a = ask === null || ask === void 0 ? void 0 : ask.choices) === null || _a === void 0 ? void 0 : _a[0]))
                        return [2 /*return*/, answerAsk($, card, ask.choices[0])];
                    return [4 /*yield*/, ownReports($)];
                case 2:
                    r = (_b.sent()).find(function (one) { return (report ? one.id === report : one.agent === agent); });
                    if (r)
                        return [2 /*return*/, continueFrom($, r.id, 'Push it')];
                    if (card && canChange(card))
                        return [2 /*return*/, changeTask($, agent, 'Push it')];
                    return [2 /*return*/];
            }
        });
    });
};
// Try it: a page in the browser beside the chat (a server on this Mac in its preview), else the system's; a file as files open
var tryResult = function ($, target, surface) { return __awaiter(_this, void 0, void 0, function () {
    var shown, opened;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                presses += 1;
                if (!/^https?:\/\//i.test(target)) return [3 /*break*/, 4];
                if (!(surface !== 'terminal' && !isRunFromAfar)) return [3 /*break*/, 3];
                return [4 /*yield*/, $.mcp.call('Claude_Browser', CURL_LOCAL.test(target) ? 'preview_start' : 'navigate', { url: target }).catch(function (err) { return ({ isError: true, content: [{ type: 'text', text: String(err) }] }); })];
            case 1:
                shown = _a.sent();
                if (!shown.isError)
                    return [2 /*return*/];
                return [4 /*yield*/, log($, "".concat(target, " not opened beside the chat: ").concat(cut(textOf(shown), 160)))];
            case 2:
                _a.sent();
                _a.label = 3;
            case 3: return [3 /*break*/, 5];
            case 4:
                if (RASTER.test(target) || /\.svg$/i.test(target))
                    return [2 /*return*/, showPicture($, target, '', '', surface)];
                _a.label = 5;
            case 5: return [4 /*yield*/, openOn($, target)];
            case 6:
                opened = _a.sent();
                if (!(opened.exitCode !== 0)) return [3 /*break*/, 8];
                return [4 /*yield*/, log($, "".concat(target, " not opened: ").concat(opened.stderr))];
            case 7:
                _a.sent();
                _a.label = 8;
            case 8: return [2 /*return*/];
        }
    });
}); };
// Its first picture under See it, from the copy its result kept, drawn large; nothing while that is made, drawn again once ready
var glancePic = function ($, g, r) { return __awaiter(_this, void 0, void 0, function () {
    var _loop_5, _i, _a, path, state_1;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _loop_5 = function (path) {
                    var kept, at, stat, large;
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0:
                                kept = r === null || r === void 0 ? void 0 : r.files.find(function (file) { return fileName(file) === fileName(path); });
                                at = kept && r ? "".concat(reportPath(r), "/").concat(kept) : path;
                                return [4 /*yield*/, $.fs.stat(at).catch(function () { return undefined; })];
                            case 1:
                                stat = _c.sent();
                                if ((stat === null || stat === void 0 ? void 0 : stat.kind) !== 'file')
                                    return [2 /*return*/, "continue"];
                                large = largeOf($, at, "".concat(at, ":").concat(stat.mtimeMs, ":").concat(stat.size));
                                return [2 /*return*/, { value: large ? { bands: large.bands, alt: fileName(at) } : undefined }];
                        }
                    });
                };
                _i = 0, _a = g.see;
                _b.label = 1;
            case 1:
                if (!(_i < _a.length)) return [3 /*break*/, 4];
                path = _a[_i];
                return [5 /*yield**/, _loop_5(path)];
            case 2:
                state_1 = _b.sent();
                if (typeof state_1 === "object")
                    return [2 /*return*/, state_1.value];
                _b.label = 3;
            case 3:
                _i++;
                return [3 /*break*/, 1];
            case 4: return [2 /*return*/, undefined];
        }
    });
}); };
// Opened folds of In full, by where they are drawn
var glanceOpen = new Set();
// Its presses (glanceActsOf)
var glanceActs = function ($, g, key, agent, card, made, onAsk, report, full) {
    var _a, _b, _c, _d;
    if (report === void 0) { report = ''; }
    var fail = function (err) { return void log($, "result press failed: ".concat(String(err))); };
    var isUp = Boolean(card && !card.parentId && stageOf([], card) === 'delivered' && !dismissedNow.has(agent));
    return glanceActsOf(g, (_b = (_a = releaseAsk(card)) === null || _a === void 0 ? void 0 : _a.choices) === null || _b === void 0 ? void 0 : _b[0], Boolean((_c = made === null || made === void 0 ? void 0 : made.code) === null || _c === void 0 ? void 0 : _c.count), Boolean(agent), glanceOpen.has(key), full, {
        open: function (target, surface) { return void tryResult($, target, surface).catch(fail); },
        push: function () { return void pushResult($, agent, report).catch(fail); },
        ask: onAsk,
        askLabel: ((_d = card === null || card === void 0 ? void 0 : card.questions) === null || _d === void 0 ? void 0 : _d.length) ? 'Reply' : '',
        talk: isUp && isMeeting ? function () { return void ((presses += 1), meetDelivery($, agent)); } : undefined,
        done: isUp ? function () { return void ((presses += 1), dismiss($, agent)); } : undefined,
        fold: function () { return void ((presses += 1), glanceOpen.has(key) ? glanceOpen.delete(key) : glanceOpen.add(key), redraw($)); },
    });
};
// How much of what the person asked a result shows at its top
var ASKED_SHOWN = 600;
var reportShown = function ($, ui, r, text, list, now, at, thumb, height, files, surface, glance) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
    if (height === void 0) { height = 0; }
    if (files === void 0) { files = { made: [] }; }
    if (surface === void 0) { surface = ''; }
    if (glance === void 0) { glance = {}; }
    var Box = ui.Box, Button = ui.Button, Markdown = ui.Markdown, Text = ui.Text;
    // A result that says what the person has, where it is and how to see it opens with that, the rest folded under In full
    var g = glanceOf(text);
    var fullKey = "page-".concat(r.id);
    var isFull = !g || glanceOpen.has(fullKey);
    var table = ui;
    // The other rounds of its work first, as the list shows them as one row; then what it started from or started, and the subject's others
    var rounds = ((_a = entriesOf(list.filter(function (one) { return Boolean(one.archived) === Boolean(r.archived); })).find(function (entry) { return entry.some(function (one) { return one.id === r.id; }); })) !== null && _a !== void 0 ? _a : []).filter(function (one) { return one.id !== r.id; });
    var others = list.filter(function (one) { return one.id !== r.id && !rounds.includes(one) && (one.id === r.from || one.from === r.id || subjectOf(one) === subjectOf(r)); });
    var kin = __spreadArray(__spreadArray([], rounds, true), others.slice(0, Math.max(0, 8 - rounds.length)), true);
    var pictures = r.files.map(function (file) { return ({ file: file, path: "".concat(reportPath(r), "/").concat(file), href: "file://".concat(encodeURI("".concat(reportPath(r), "/").concat(file))) }); });
    var how = function (one) {
        return [one.id === r.from ? 'this result came from it' : one.from === r.id ? 'came from this result' : rounds.includes(one) ? (one.at < r.at ? 'earlier result' : 'later result') : '', one.archived ? 'archived' : ''].filter(Boolean).join(' · ');
    };
    var pane = paneOf(r);
    // As in the list: each key carries a mark of what this drawing shows, so the app never keeps a button whose handle is gone
    var gen = drawingMark(pane, __spreadArray(__spreadArray(__spreadArray([presses, height, r, isFull, (_c = (_b = glance.pic) === null || _b === void 0 ? void 0 : _b.bands.length) !== null && _c !== void 0 ? _c : 0, (_e = (_d = releaseAsk(glance.card)) === null || _d === void 0 ? void 0 : _d.at) !== null && _e !== void 0 ? _e : 0, repliesInBar(surface), isBarOpen('continue', r.id), mark(text), at, JSON.stringify(files), __spreadArray([], openPiles, true).join(), facesMade, (_f = thumb === null || thumb === void 0 ? void 0 : thumb.source.length) !== null && _f !== void 0 ? _f : 0], pictures.map(function (one) { var _a; return (_a = pictureSaid.get(one.path)) !== null && _a !== void 0 ? _a : null; }), true), [dated(r.at, now), 'isTerminal' in ui], false), kin.map(function (one) { return "".concat(one.id, "|").concat(one.title, "|").concat(dated(one.at, now), "|").concat(how(one)); }), true));
    // Where pictures can be drawn, what the task made is tiles under the title, its pictures among them; the terminal keeps its rows
    var hasTiles = !('isTerminal' in ui) && Boolean(table.Svg) && (files.made.length > 0 || Boolean(files.code));
    var show = function (to) { var _a, _b; return void ((presses += 1), hasTiles ? void showPicture($, (_b = (_a = pictures[to]) === null || _a === void 0 ? void 0 : _a.path) !== null && _b !== void 0 ? _b : '', pane, '') : (pictureAt.set(pane, to), redraw($))); };
    // The picture drawn in the result itself: Previous and Next change it in place (6 Dec, the person: "reports should also contain
    // images properly, where you can actually see them inside the reports"), beside the tiles, whose press opens one in its own pane
    var step = function (to) { return void ((presses += 1), pictureAt.set(pane, to), redraw($)); };
    return (<Box key={"report-".concat(r.id)} flexDirection="column" gap={1} flexGrow={1}>
      {/* Archive at the head's right: pressed, the tab closes; one archived says so, with Bring back */}
      <Box key="report-head" flexDirection="row" alignItems="flex-start" gap={2} backgroundColor={FILL} paddingX={2} paddingY={1} flexShrink={0}>
        <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
          <Text bold wrap="wrap">{r.title}</Text>
          <Text dimColor wrap="wrap">{[dated(r.at, now), r.subject && slug(r.subject) !== slug(r.title) ? r.subject : '', r.archived ? 'archived' : ''].filter(Boolean).join(' · ')}</Text>
        </Box>
        <Button key={"report-archive-".concat(gen)} label={r.archived ? 'Bring back' : 'Archive'} onPress={function () { return archiveReport($, r, !r.archived); }}/>
      </Box>
      {/* What the person asked, in their own words, before anything the task says of it; then the answer, where it is, its picture
            and what can be done with it */}
      {r.asked || g
            ? band(ui, 'report-asked', r.asked ? 'You asked' : 'Result', '', <Box flexDirection="column" gap={1}>
              {r.asked ? <Text dimColor wrap="wrap">{"\u201C".concat(quoted(r.asked, ASKED_SHOWN), "\u201D")}</Text> : null}
              {g ? glanceDrawn(ui, fullKey, g, glance.pic, glanceActs($, g, fullKey, r.agent, glance.card, (_g = r.made) !== null && _g !== void 0 ? _g : files, function (to) { return (repliesInBar(to) ? openBar($, isBarOpen('continue', r.id) ? undefined : { kind: 'continue', id: r.id }, to) : undefined); }, r.id), gen, thisMac()) : null}
            </Box>)
            : null}
      {/* The rest of it, folded under In full */}
      {g ? (<Box key="report-fold" flexDirection="column" backgroundColor={FILL} paddingX={2} paddingY={1} flexShrink={0}>
          <Button key={"report-fold-".concat(gen)} label={"".concat(isFull ? '▾' : '▸', " In full")} plain onPress={function () { return void ((presses += 1), isFull ? glanceOpen.delete(fullKey) : glanceOpen.add(fullKey), redraw($)); }}/>
        </Box>) : null}
      {/* What its task made, right under its title: tiles side by side, each a press that opens it */}
      {isFull && hasTiles ? band(ui, 'report-files', 'Files', '', (_h = madeTiles($, ui, files, pane, "report-files-".concat(r.id), r.id, undefined, "-".concat(gen))) !== null && _h !== void 0 ? _h : <Box />) : null}
      {/* A result kept from before that still lists questions: its lines, as text, with nothing to press */}
      {isFull && waitsOf(r).length
            ? band(ui, 'report-ask', 'Questions it left', '', <Box flexDirection="column">
              {waitsOf(r).map(function (wait, index) { return (<Text key={"report-waited-".concat(index)} dimColor wrap="wrap">{wait.text}</Text>); })}
            </Box>)
            : null}
      {/* (no Summary: it said again the first lines of the whole result) */}
      {isFull && pictures.length && (!hasTiles || Boolean(thumb))
            ? band(ui, 'report-pictures', 'Pictures', 'isTerminal' in ui ? "".concat(pictures.length) : pictures.length > 1 ? "".concat(at + 1, " of ").concat(pictures.length) : '', 'isTerminal' in ui ? (
            // The terminal draws no picture: each is a row, numbered, whose press opens it where the person is
            <Box flexDirection="column">
                {pictures.map(function (one, n) { return (<Box key={"report-pic-".concat(n)} flexDirection="column">
                    <Button key={"report-pic-open-".concat(n, "-").concat(gen)} label={one.file} plain hotkey={n < 9 ? String(n + 1) : undefined} onPress={function (press) { return void showPicture($, one.path, '', '', press.surface); }}/>
                    {pictureSaidRow($, ui, "report-pic-said-".concat(n, "-").concat(gen), one.path)}
                  </Box>); })}
                <Text dimColor wrap="wrap">{termFrom ? 'Press a picture to send it to the device you’re using.' : 'Press a picture to open it.'}</Text>
              </Box>) : (<Box flexDirection="column" gap={1}>
              {thumb && table.Svg ? <table.Svg key={"report-picture-".concat(r.id, "-").concat(at)} source={thumb.source} alt={(_k = (_j = pictures[at]) === null || _j === void 0 ? void 0 : _j.file) !== null && _k !== void 0 ? _k : 'Picture'}/> : null}
              {/* Shown here, never handed to another app: that would take the person out of Claude and switch their desktop. Where the
                    picture cannot be drawn, its path is given as text */}
              <Text dimColor wrap="wrap">{thumb && table.Svg ? ((_m = (_l = pictures[at]) === null || _l === void 0 ? void 0 : _l.file) !== null && _m !== void 0 ? _m : '') : ((_p = (_o = pictures[at]) === null || _o === void 0 ? void 0 : _o.path) !== null && _p !== void 0 ? _p : '')}</Text>
              {pictures.length > 1 ? (<Box flexDirection="row" flexWrap="wrap" alignItems="center" gap={1}>
                  <Button key={"report-prev-".concat(gen)} label="Previous" onPress={function () { return step((at + pictures.length - 1) % pictures.length); }}/>
                  <Button key={"report-next-".concat(gen)} label="Next" onPress={function () { return step((at + 1) % pictures.length); }}/>
                </Box>) : null}
            </Box>))
            : null}
      {isFull ? band(ui, 'report-text', g ? 'The whole result' : 'In full', '', 
        // A link it names never leaves the app: one of its pictures is shown above, anything else stays as text
        <Box flexDirection="column" alignItems="flex-start" gap={1}>
          <Markdown key={"report-text-".concat(r.id)} text={text.length > REPORT_CHARS ? "".concat(text.slice(0, REPORT_CHARS), "\n\n\u2026") : text} onLinkPress={function (link) {
                var to = pictures.findIndex(function (one) { return link.href.endsWith("/".concat(fileName(one.file))) || link.href === one.path; });
                if (to >= 0)
                    show(to);
            }}/>
          {/* Each value in it to paste elsewhere, such as a link, a path or an id, is copied with one press */}
          {pasteRow($, ui, "report-".concat(r.id), text, '', 80, 8)}
        </Box>) : null}
      {band(ui, 'report-carry', 'Follow-up', '', <Box flexDirection="column" alignItems="flex-start" gap={1}>
          {/* Message opens the box above the chat; where that bar takes no box (the terminal), the one field is here */}
          {repliesInBar(surface) ? (<Button key={"report-carry-".concat(gen)} label={isBarOpen('continue', r.id) ? 'Close' : 'Message'} onPress={function (press) { return openBar($, isBarOpen('continue', r.id) ? undefined : { kind: 'continue', id: r.id }, press.surface); }}/>) : 'Input' in ui ? (<Box width="100%" flexDirection="column">
              <ui.Input key={"report-carry-reply-".concat(r.id, "-").concat((_q = replies.get(r.id)) !== null && _q !== void 0 ? _q : 0)} placeholder="Type your message" submitLabel="Send" onInput={function () { return holdTimes($); }} onSubmit={function (value) { var _a; return void (value.trim() && (replies.set(r.id, ((_a = replies.get(r.id)) !== null && _a !== void 0 ? _a : 0) + 1), freeTimes($), redraw($), continueFrom($, r.id, value).catch(function (err) { return log($, "message from a result not sent: ".concat(String(err))); }))); }}/>
            </Box>) : null}
          {kin.length ? (<Box flexDirection="column" alignItems="flex-start">
              {kin.map(function (one) { return (<Button key={"report-kin-".concat(one.id, "-").concat(gen)} label={[dated(one.at, now), one.title, how(one)].filter(Boolean).join(' · ')} plain dimColor onPress={function () { return openReport($, one.id); }}/>); })}
            </Box>) : null}
        </Box>)}
    </Box>);
};
