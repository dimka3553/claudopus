// The /codopus (and /claudopus) and /servers commands, and the panel's focus and close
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
var _this = this;
var panelOpened = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var opened;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, showPanel($)];
            case 1:
                opened = _a.sent();
                return [2 /*return*/, { text: opened.isPlaced ? 'Codopus opened its panel.' : nowhere('Codopus') }];
        }
    });
}); };
var commandHooks = function (on) {
    on('command.run', { command: 'codopus' }, function ($) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
        return [2 /*return*/, panelOpened($)];
    }); }); });
    // and by its name before Codopus, which people still type
    on('command.run', { command: 'claudopus' }, function ($) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
        return [2 /*return*/, panelOpened($)];
    }); }); });
    // A box the person moves the focus into holds the panel's drawing, so nothing is drawn under them as they start typing; the focus
    // moved by them anywhere else, or out of the pane, lets it go
    on('ui.focus', function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var pressesAt, isInBarBox, isInPaneBox, isBarButton, isTabButton, _a;
        var _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    pressesAt = pressNo;
                    isInBarBox = e.plugin === 'codopus' && isBarBox(e.element);
                    if (!(isInBarBox && (e.origin.kind === 'person' || barBoxAt === 0))) return [3 /*break*/, 2];
                    return [4 /*yield*/, nowOf($)
                        // and a Details tab its message box (messageBox), the same way
                    ];
                case 1:
                    barBoxAt = _d.sent();
                    _d.label = 2;
                case 2:
                    isInPaneBox = e.plugin === 'codopus' && isPaneBox(e.element);
                    if (!(isInPaneBox && (e.origin.kind === 'person' || paneBoxAt === 0))) return [3 /*break*/, 4];
                    return [4 /*yield*/, nowOf($)];
                case 3:
                    ((paneBoxAt = _d.sent()), (paneBoxIn = (_b = e.requestId) !== null && _b !== void 0 ? _b : ''));
                    _d.label = 4;
                case 4:
                    if (!(e.origin.kind === 'person' && (e.plugin === 'codopus' || e.plugin === undefined))) return [3 /*break*/, 11];
                    if (!(e.plugin === 'codopus')) return [3 /*break*/, 6];
                    return [4 /*yield*/, engage($)
                        // A button the person put the focus on holds the panel's drawing until it is pressed (PRESS_HOLD)
                    ];
                case 5:
                    _d.sent();
                    _d.label = 6;
                case 6:
                    // A button the person put the focus on holds the panel's drawing until it is pressed (PRESS_HOLD)
                    if (e.plugin === 'codopus' && isTypedBox(e.element))
                        holdTimes($);
                    else
                        freeTimes($);
                    isBarButton = e.plugin === 'codopus' && e.component === 'AbovePrompt' && barIds.get('desktop') === e.requestId && !isBarBox(e.element);
                    isTabButton = e.plugin === 'codopus' && heldTabs.has((_c = e.requestId) !== null && _c !== void 0 ? _c : '') && !isTypedBox(e.element);
                    if (!((e.plugin === 'codopus' && e.requestId === LIST && listSurface === 'desktop' && !isTypedBox(e.element)) || isBarButton || isTabButton)) return [3 /*break*/, 9];
                    _a = pressesAt === pressNo;
                    if (!_a) return [3 /*break*/, 8];
                    return [4 /*yield*/, holdForPress($)];
                case 7:
                    _a = (_d.sent());
                    _d.label = 8;
                case 8:
                    _a;
                    return [3 /*break*/, 10];
                case 9:
                    ((pressFrom = 0), e.plugin === 'codopus' && !isTypedBox(e.element) && pressBegins($));
                    _d.label = 10;
                case 10:
                    if (!isInBarBox)
                        barBoxAt = 0;
                    if (!isInPaneBox)
                        paneBoxAt = 0;
                    _d.label = 11;
                case 11: return [2 /*return*/, next(e)];
            }
        });
    }); });
    // The person scrolling the panel or a Details tab is using it: what moves on its own waits (engage)
    on('ui.scroll', function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!(e.origin.kind === 'person' && (e.requestId === LIST || e.requestId.startsWith(WORK_PANE) || e.requestId.startsWith(FLOW_PANE)))) return [3 /*break*/, 2];
                    return [4 /*yield*/, engage($)
                        // Every move is let through as it comes. The app's own moves back to a box that holds the cursor in a pane arrive here as the
                        // person's, already drawn: refusing them only undid each one a moment later, a bounce worse than the pull (0.2.135, taken out).
                        // The reply box is drawn in the bar above the prompt instead, where there is nothing to pull (asking.tsx, repliesInBar)
                    ];
                case 1:
                    _a.sent();
                    _a.label = 2;
                case 2: 
                // Every move is let through as it comes. The app's own moves back to a box that holds the cursor in a pane arrive here as the
                // person's, already drawn: refusing them only undid each one a moment later, a bounce worse than the pull (0.2.135, taken out).
                // The reply box is drawn in the bar above the prompt instead, where there is nothing to pull (asking.tsx, repliesInBar)
                return [2 /*return*/, next(e)];
            }
        });
    }); }).catch(function ($, e, next) { return next(e); });
    // A pick of the person's in the mod's panes is their own move, as a press is (tabHooks): the drawing is let go before it acts
    on('ui.select', { plugin: 'codopus' }, function ($, e, next) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
        return [2 /*return*/, (freeTimes($), next(e))];
    }); }); });
    // Closed by the person's own hand, it closes in every chat and stays closed until asked for; a close of the mod's own is no choice
    on('ui.close', function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var r, _a, _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0: return [4 /*yield*/, next(e)
                    // The list closed, by anyone: nothing of where it stood is kept, so the line above the prompt no longer points into it
                    // and where what waited stood at its top: opened again, it is put together afresh
                ];
                case 1:
                    r = _d.sent();
                    // The list closed, by anyone: nothing of where it stood is kept, so the line above the prompt no longer points into it
                    // and where what waited stood at its top: opened again, it is put together afresh
                    if (e.id === LIST)
                        (listOffsets.clear(), topPlaces.clear(), drawAgain($));
                    if (!(e.id === LIST && e.origin.kind === 'person' && dir)) return [3 /*break*/, 3];
                    return [4 /*yield*/, choosePanel($, false)
                        // Every close of the list that comes here is said in the log with who closed it, so a panel that seemed to close by itself can be traced
                    ];
                case 2:
                    _d.sent();
                    _d.label = 3;
                case 3:
                    if (!(e.id === LIST && dir)) return [3 /*break*/, 6];
                    _a = log;
                    _b = [$];
                    _c = "panel closed in chat ".concat;
                    return [4 /*yield*/, read($, me)];
                case 4: return [4 /*yield*/, _a.apply(void 0, _b.concat([_c.apply("panel closed in chat ", [(_d.sent()).id || 'unknown', " by "]).concat(e.origin.kind === 'person' ? "the person's close (every chat follows it)" : "Codopus's own call (".concat(e.origin.kind, ")"))]))];
                case 5:
                    _d.sent();
                    _d.label = 6;
                case 6: return [2 /*return*/, r];
            }
        });
    }); });
    on('command.run', { command: 'servers' }, function ($) { return __awaiter(_this, void 0, void 0, function () {
        var opened;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, scanServers($).catch(function (err) { return log($, "servers not read: ".concat(String(err))); })];
                case 1:
                    _a.sent();
                    return [4 /*yield*/, $.ui.open({ id: PANE, title: PANE_TITLE })];
                case 2:
                    opened = _a.sent();
                    return [2 /*return*/, { text: opened.isPlaced ? 'Codopus opened the Servers panel.'
                                : nowhere('Servers') }];
            }
        });
    }); });
};
