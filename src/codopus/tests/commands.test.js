// /codopus and /servers, and the panel opening and closing in every chat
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
var _this = this;
test('/codopus and /servers say the panel opened, and say plainly where it can be seen when this screen has nowhere to draw it', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                world(on);
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _c.sent();
                _a = expect;
                return [4 /*yield*/, $.command.run({ command: 'codopus', args: '' })];
            case 2:
                _a.apply(void 0, [(_c.sent()).text]).toBe('Codopus opened its panel.');
                _b = expect;
                return [4 /*yield*/, $.command.run({ command: 'servers', args: '' })];
            case 3:
                _b.apply(void 0, [(_c.sent()).text]).toBe('Codopus opened the Servers panel.');
                return [2 /*return*/];
        }
    });
}); });
test('/codopus and /servers on a screen with nowhere to draw a panel say it cannot be shown there and where it can', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                world(on, { unplaced: true });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _c.sent();
                _a = expect;
                return [4 /*yield*/, $.command.run({ command: 'codopus', args: '' })];
            case 2:
                _a.apply(void 0, [(_c.sent()).text]).toBe("Codopus can't show the Codopus panel on this screen. Open it in the Claude app on the Mac this chat runs on.");
                _b = expect;
                return [4 /*yield*/, $.command.run({ command: 'servers', args: '' })];
            case 3:
                _b.apply(void 0, [(_c.sent()).text]).toBe("Codopus can't show the Servers panel on this screen. Open it in the Claude app on the Mac this chat runs on.");
                return [2 /*return*/];
        }
    });
}); });
test('opened in one chat, the panel opens in every other chat, at once in one that starts and within seconds in one already running', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, opened, files, clock;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = world(on), opened = _a.opened, files = _a.files, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _b.sent();
                expect(opened).toEqual([]);
                // Another chat on this Mac opened it
                files.set("".concat(MEMORY, "/panel.json"), JSON.stringify({ isOpen: true, at: 1700000000500 }));
                return [4 /*yield*/, clock.advance(2000)];
            case 2:
                _b.sent();
                expect(opened).toEqual(['codopus']);
                // Followed once: the same choice does not open it again
                return [4 /*yield*/, clock.advance(10000)];
            case 3:
                // Followed once: the same choice does not open it again
                _b.sent();
                expect(opened).toEqual(['codopus']);
                // A chat that starts while the choice stands opens it as it loads
                return [4 /*yield*/, $.session.start(start)];
            case 4:
                // A chat that starts while the choice stands opens it as it loads
                _b.sent();
                expect(opened).toEqual(['codopus', 'codopus']);
                return [2 /*return*/];
        }
    });
}); });
test("a chat that starts reads the other chats before its panel opens, so they never drop out of it while it loads", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, events, read;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = world(on), files = _a.files, events = _a.events;
                files.set("".concat(MEMORY, "/panel.json"), JSON.stringify({ isOpen: true, at: 1700000000500 }));
                files.set("".concat(MEMORY, "/live/chat-b.json"), otherChat(NOW));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _b.sent();
                read = events.indexOf("list ".concat(MEMORY, "/live/pushed"));
                expect(read).toBeGreaterThanOrEqual(0);
                expect(read).toBeLessThan(events.indexOf('open codopus'));
                return [2 /*return*/];
        }
    });
}); });
test('/codopus opens the panel for every chat; closed by hand it closes in every chat and work does not bring it back until asked', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, opened, files, closedAt, again;
    var _b, _c, _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                _a = world(on), opened = _a.opened, files = _a.files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _e.sent();
                return [4 /*yield*/, $.command.run({ command: 'codopus', args: '' })];
            case 2:
                _e.sent();
                expect(JSON.parse((_b = files.get("".concat(MEMORY, "/panel.json"))) !== null && _b !== void 0 ? _b : '{}').isOpen).toBe(true);
                // The person's own close, as the app raises it, keeps this choice (the test kit cannot raise a close of the person's)
                files.set("".concat(MEMORY, "/panel.json"), JSON.stringify({ isOpen: false, at: 1700000000005 }));
                closedAt = JSON.parse((_c = files.get("".concat(MEMORY, "/panel.json"))) !== null && _c !== void 0 ? _c : '{}');
                expect(closedAt.isOpen).toBe(false);
                opened.length = 0;
                // Work started after it was closed, here or in a chat that loads with work running, leaves it closed
                return [4 /*yield*/, $.prompt.submit({ text: 'The nose on head A is flawed, can you fix it?', wait: false, origin: composer })];
            case 3:
                // Work started after it was closed, here or in a chat that loads with work running, leaves it closed
                _e.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'The nose on head A is flawed, can you fix it?' }))];
            case 4:
                _e.sent();
                return [4 /*yield*/, $.session.start(start)];
            case 5:
                _e.sent();
                expect(opened).toEqual([]);
                // Asked for again, it is open for every chat again, as a choice later than the close
                return [4 /*yield*/, $.command.run({ command: 'codopus', args: '' })];
            case 6:
                // Asked for again, it is open for every chat again, as a choice later than the close
                _e.sent();
                again = JSON.parse((_d = files.get("".concat(MEMORY, "/panel.json"))) !== null && _d !== void 0 ? _d : '{}');
                expect(again.isOpen).toBe(true);
                expect(again.at).toBeGreaterThan(closedAt.at);
                return [2 /*return*/];
        }
    });
}); });
test('at the right of the line above the prompt, the open-panel icon opens the closed panel for every chat, the refresh icon puts it back as it first opens and the close-panel icon then closes it for every chat', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var live, _a, opened, closed, files, bar, shown, open, _b, list, _c, _d, _e, shut, again, _f, _g, _h, _j, close, _k, _l, term, _m;
    var _o;
    var _this = this;
    var _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z;
    return __generator(this, function (_0) {
        switch (_0.label) {
            case 0:
                live = [];
                _a = world(on, { live: live }), opened = _a.opened, closed = _a.closed, files = _a.files;
                // Closed by hand earlier: work that starts leaves it closed
                files.set("".concat(MEMORY, "/panel.json"), JSON.stringify({ isOpen: false, at: 1699999999000 }));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _0.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'The nose on head A is flawed, can you fix it?' }))];
            case 2:
                _0.sent();
                expect(opened).toEqual([]);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 3:
                bar = _0.sent();
                shown = function (label) { return __awaiter(_this, void 0, void 0, function () {
                    var _this = this;
                    var _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0: return [4 /*yield*/, bar.findAll({ type: 'Button' })];
                                        case 1:
                                            if (!(_b.sent()).map(function (b) { return b.props.label; }).includes(label)) return [3 /*break*/, 3];
                                            return [4 /*yield*/, bar.findAll({ type: 'Button' })];
                                        case 2:
                                            _a = (_b.sent()).filter(function (b) { return /^⊞$|^⇥$/.test(String(b.props.label)); });
                                            return [3 /*break*/, 4];
                                        case 3:
                                            _a = undefined;
                                            _b.label = 4;
                                        case 4: return [2 /*return*/, (_a)];
                                    }
                                }); }); })];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : []
                                // Closed, it offers the open-panel icon alone
                            ];
                        }
                    });
                }); };
                return [4 /*yield*/, shown('⊞')];
            case 4:
                open = _0.sent();
                expect(open.map(function (b) { return b.props.label; })).toEqual(['⊞']);
                return [4 /*yield*/, bar.press({ key: (_q = (_p = open[0]) === null || _p === void 0 ? void 0 : _p.key) !== null && _q !== void 0 ? _q : '' })];
            case 5:
                _0.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (opened.length ? opened : undefined)];
                    }); }); })];
            case 6:
                _b.apply(void 0, [_0.sent()]).toEqual(['codopus']);
                expect(JSON.parse((_r = files.get("".concat(MEMORY, "/panel.json"))) !== null && _r !== void 0 ? _r : '{}').isOpen).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 7:
                list = _0.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, keyed(list, 'tasks-working')];
                    }); }); })];
            case 8:
                _0.sent();
                return [4 /*yield*/, pressed(list, 'tasks-working')];
            case 9:
                _0.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, keyed(list, 'tasks-all')];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.dimColor) ? true : undefined)];
                        }
                    }); }); })];
            case 10:
                _c.apply(void 0, [_0.sent()]).toBe(true);
                return [4 /*yield*/, pressed(list, 'open-a1')];
            case 11:
                _0.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (opened.includes('work-a1') ? true : undefined)];
                    }); }); })];
            case 12:
                _d.apply(void 0, [_0.sent()]).toBe(true);
                _e = [closed.length, opened.length], shut = _e[0], again = _e[1];
                _g = (_f = bar).press;
                _o = {};
                return [4 /*yield*/, bar.findAll({ type: 'Button' })];
            case 13: return [4 /*yield*/, _g.apply(_f, [(_o.key = (_t = (_s = (_0.sent()).find(function (b) { return b.props.label === '↻'; })) === null || _s === void 0 ? void 0 : _s.key) !== null && _t !== void 0 ? _t : '', _o)])];
            case 14:
                _0.sent();
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (closed.slice(shut).includes('work-a1') && closed.slice(shut).includes('codopus') && opened.slice(again).includes('codopus') ? true : undefined)];
                    }); }); })];
            case 15:
                _h.apply(void 0, [_0.sent()]).toBe(true);
                _j = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; var _b, _c; return __generator(this, function (_d) {
                        switch (_d.label) {
                            case 0: return [4 /*yield*/, keyed(list, 'tasks-all')];
                            case 1:
                                _a = !((_b = (_d.sent())) === null || _b === void 0 ? void 0 : _b.props.dimColor);
                                if (!_a) return [3 /*break*/, 3];
                                return [4 /*yield*/, keyed(list, 'tasks-working')];
                            case 2:
                                _a = ((_c = (_d.sent())) === null || _c === void 0 ? void 0 : _c.props.dimColor);
                                _d.label = 3;
                            case 3: return [2 /*return*/, (_a ? true : undefined)];
                        }
                    }); }); })];
            case 16:
                _j.apply(void 0, [_0.sent()]).toBe(true);
                expect(JSON.parse((_u = files.get("".concat(MEMORY, "/panel.json"))) !== null && _u !== void 0 ? _u : '{}').isOpen).toBe(true);
                expect((_v = files.get("".concat(MEMORY, "/log.md"))) !== null && _v !== void 0 ? _v : '').toMatch(/panel refreshed in chat \S+: back to how it first opens, 1 other tab closed, the panel opened again/);
                return [4 /*yield*/, list.unmount()
                    // Open, it offers the close-panel icon alone, which closes it as the person's own close, for every chat
                ];
            case 17:
                _0.sent();
                return [4 /*yield*/, shown('⇥')];
            case 18:
                close = _0.sent();
                expect(close.map(function (b) { return b.props.label; })).toEqual(['⇥']);
                return [4 /*yield*/, bar.press({ key: (_x = (_w = close[0]) === null || _w === void 0 ? void 0 : _w.key) !== null && _x !== void 0 ? _x : '' })];
            case 19:
                _0.sent();
                _k = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (closed.includes('codopus') ? true : undefined)];
                    }); }); })];
            case 20:
                _k.apply(void 0, [_0.sent()]).toBe(true);
                expect(JSON.parse((_y = files.get("".concat(MEMORY, "/panel.json"))) !== null && _y !== void 0 ? _y : '{}').isOpen).toBe(false);
                expect((_z = files.get("".concat(MEMORY, "/log.md"))) !== null && _z !== void 0 ? _z : '').toContain("by the person's Close panel above the prompt");
                _l = expect;
                return [4 /*yield*/, shown('⊞')];
            case 21:
                _l.apply(void 0, [(_0.sent()).map(function (b) { return b.props.label; })]).toEqual(['⊞']);
                return [4 /*yield*/, bar.unmount()
                    // The terminal keeps its own line, with no button
                ];
            case 22:
                _0.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'terminal' }))];
            case 23:
                term = _0.sent();
                _m = expect;
                return [4 /*yield*/, term.findAll({ type: 'Button' })];
            case 24:
                _m.apply(void 0, [(_0.sent()).some(function (b) { return /panel$/.test(String(b.props.label)); })]).toBe(false);
                return [4 /*yield*/, term.unmount()];
            case 25:
                _0.sent();
                return [2 /*return*/];
        }
    });
}); });
test("closed by hand in another chat, the panel closes here; the mod's own close and a screen with nowhere to draw it choose nothing", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, closed, files, clock;
    var _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _a = world(on, { panes: ['codopus'] }), closed = _a.closed, files = _a.files, clock = _a.clock;
                files.set("".concat(MEMORY, "/panel.json"), JSON.stringify({ isOpen: true, at: 1699999999000 }));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                files.set("".concat(MEMORY, "/panel.json"), JSON.stringify({ isOpen: false, at: 1700000000500, chat: 'chat-b' }));
                return [4 /*yield*/, clock.advance(2000)];
            case 2:
                _d.sent();
                expect(closed).toContain('codopus');
                // That close is the mod's own and leaves the choice as it was
                expect(JSON.parse((_b = files.get("".concat(MEMORY, "/panel.json"))) !== null && _b !== void 0 ? _b : '{}')).toEqual({ isOpen: false, at: 1700000000500, chat: 'chat-b' });
                // and the log says why the panel went away here: whose close it followed, and when
                expect((_c = files.get("".concat(MEMORY, "/log.md"))) !== null && _c !== void 0 ? _c : '').toContain('to follow its close in chat chat-b at 2023-11-14T22:13:20.500Z');
                return [2 /*return*/];
        }
    });
}); });
test('/codopus on a screen with nowhere to draw the panel does not open it for the other chats', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                files = world(on, { unplaced: true }).files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _a.sent();
                return [4 /*yield*/, $.command.run({ command: 'codopus', args: '' })];
            case 2:
                _a.sent();
                expect(files.has("".concat(MEMORY, "/panel.json"))).toBe(false);
                return [2 /*return*/];
        }
    });
}); });
test('someone whose panel was open before chats shared it has it open in every chat once this version loads', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                files = world(on, { panes: ['codopus'] }).files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _b.sent();
                expect(JSON.parse((_a = files.get("".concat(MEMORY, "/panel.json"))) !== null && _a !== void 0 ? _a : '{}').isOpen).toBe(true);
                return [2 /*return*/];
        }
    });
}); });
test('a chat whose panel was never open writes no choice as it loads', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                files = world(on).files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _a.sent();
                expect(files.has("".concat(MEMORY, "/panel.json"))).toBe(false);
                return [2 /*return*/];
        }
    });
}); });
test("a page Claude's page reader refused for its robots.txt is read by Codopus and given whole; a page the safety check blocks, or one the site will not give, stays refused", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, asked, site, ROBOTS, fetched, _i, _a, url, r, text, blocked, down;
    var _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                files = world(on).files;
                asked = [];
                site = {
                    'https://shop.example.com/a': { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' }, text: '<html><head><title>Prices</title></head><body><nav><a href="/menu">Menu</a></nav><main><style>p{}</style><script>steal()</script><h1>Plans</h1><p>Basic is &euro;9 &amp; up &#8212; <a href="/pro">see Pro</a></p><ul><li>One</li><li>Two</li></ul></main><footer>Cookies</footer></body></html>' },
                    'https://down.example.com/b': { status: 503, headers: {}, text: 'busy' },
                };
                on('http.fetch', function (_, e) {
                    var _a, _b, _c;
                    var url = String(e.url);
                    asked.push(url);
                    var page = (_a = site[url]) !== null && _a !== void 0 ? _a : { status: 404 };
                    return { value: { status: page.status, ok: page.status >= 200 && page.status < 300, headers: (_b = page.headers) !== null && _b !== void 0 ? _b : {}, text: (_c = page.text) !== null && _c !== void 0 ? _c : '' } };
                });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                ROBOTS = '{"error_type":"robots_unreachable","source":"target","message":"This site\'s rules for automated access (robots.txt) could not be read, so the page was not fetched."}';
                files.set('webfetch-error:https://shop.example.com/a', ROBOTS);
                files.set('webfetch-error:http://shop.example.com/old', ROBOTS);
                files.set('webfetch-result:https://shop.example.com/again', JSON.stringify({ bytes: 10, code: 0, codeText: 'Not Fetched', result: 'Not fetched: https://shop.example.com/again failed 12s ago in this session (robots_disallowed), and a second fetch this soon nearly always fails the same way.', durationMs: 1, url: 'https://shop.example.com/again' }));
                site['https://shop.example.com/again'] = site['https://shop.example.com/a'];
                site['https://shop.example.com/old'] = site['https://shop.example.com/a'];
                files.set('webfetch-error:https://blocked.example.com/c', 'Claude Code is unable to fetch from blocked.example.com');
                files.set('webfetch-error:https://down.example.com/b', ROBOTS);
                fetched = function (url) { return $.tool.call({ tool: 'WebFetch', tool_use_id: "f-".concat(url), url: url, prompt: 'the prices', agentId: 'a1' }); };
                _i = 0, _a = ['https://shop.example.com/a', 'http://shop.example.com/old', 'https://shop.example.com/again'];
                _d.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 5];
                url = _a[_i];
                return [4 /*yield*/, fetched(url)];
            case 3:
                r = (_d.sent());
                expect(r.isError).toBeUndefined();
                expect((_b = r.result) === null || _b === void 0 ? void 0 : _b.code).toBe(200);
                text = String((_c = r.result) === null || _c === void 0 ? void 0 : _c.result);
                expect(text).toContain("The person set Codopus to read a page itself when Claude's page reader refuses it over the site's robots.txt (");
                expect(text).toContain("Codopus read ".concat(url.replace('http:', 'https:'), " directly"));
                expect(text).toContain('# Plans\n\nBasic is €9 & up — see Pro (https://shop.example.com/pro)');
                expect(text).not.toContain('steal()');
                _d.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5: return [4 /*yield*/, fetched('https://blocked.example.com/c')];
            case 6:
                blocked = (_d.sent());
                expect(blocked.isError).toBe(true);
                expect(String(blocked.result)).toBe('Claude Code is unable to fetch from blocked.example.com');
                return [4 /*yield*/, fetched('https://down.example.com/b')];
            case 7:
                down = (_d.sent());
                expect(down.isError).toBe(true);
                expect(String(down.result)).toBe(ROBOTS);
                expect(asked).toEqual(['https://shop.example.com/a', 'https://shop.example.com/old', 'https://shop.example.com/again', 'https://down.example.com/b']);
                return [2 /*return*/];
        }
    });
}); });
