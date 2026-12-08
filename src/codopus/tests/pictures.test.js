// Pictures a piece of work made, in its chat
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
test("the pictures a work made are in its chat where it made them: drawn small where the panel can, opened whole in the Mac's own viewer on a press, a gone one named", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var svg, talk, _a, files, logged, shown, clip, _loop_1, _i, _b, surface;
    var _this = this;
    var _c, _d, _e, _f, _g, _h, _j;
    return __generator(this, function (_k) {
        switch (_k.label) {
            case 0:
                svg = '/tmp/work/chart.svg';
                talk = [
                    { role: 'user', text: 'Draw the chart.', toolUses: [] },
                    {
                        role: 'assistant',
                        text: 'Drawing it.',
                        toolUses: [
                            { tool_use_id: 'u1', tool: 'Write', input: { file_path: svg, content: '<svg/>' } },
                            { tool_use_id: 'u2', tool: 'Bash', input: { command: 'sips -g pixelWidth /tmp/old/before.png', description: 'Measure the old one' }, text: 'pixelWidth: 10' },
                            { tool_use_id: 'u4', tool: 'Read', input: { file_path: '/tmp/old/before.png' } },
                        ],
                    },
                    { role: 'assistant', text: 'Here it is.', toolUses: [{ tool_use_id: 'u3', tool: 'SendUserFile', input: { files: ['/tmp/work/gone.png'], status: 'normal' } }] },
                    { role: 'assistant', text: "The whole log: ".concat('line of the log '.repeat(700), "end of the log."), toolUses: [] },
                ];
                _a = world(on, { talk: talk }), files = _a.files, logged = _a.logged, shown = _a.shown;
                clip = [];
                on('ui.copy', function (_, e) { return (clip.push(e.text), { value: { isCopied: true } }); });
                files.set(svg, '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>');
                files.set('/tmp/old/before.png', 'old');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _k.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'draw the chart', wait: false, origin: composer })];
            case 2:
                _k.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'Draw the chart.' }))];
            case 3:
                _k.sent();
                _loop_1 = function (surface) {
                    var pane, tab, labels, svgs, _l, was, _m, copies, _o, _p, _q, _r, _s, _t;
                    var _u, _v;
                    return __generator(this, function (_w) {
                        switch (_w.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: surface }))];
                            case 1:
                                pane = _w.sent();
                                return [4 /*yield*/, pressed(pane, 'open-a1')];
                            case 2:
                                _w.sent();
                                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: surface }))];
                            case 3:
                                tab = _w.sent();
                                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
                            case 4:
                                labels = (_w.sent()).map(function (one) { return String(one.props.label); });
                                // The picture it wrote, under the run of steps that made it, whether that run is open or not
                                expect(labels.filter(function (label) { return label.includes('chart.svg'); })).toEqual([surface === 'terminal' ? '⤢ Open: chart.svg' : '⤢ Open large: chart.svg']);
                                return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
                            case 5:
                                svgs = (_w.sent()).filter(function (one) { return String(one.props.alt).startsWith('Picture:'); });
                                expect(svgs.map(function (one) { return String(one.props.source).slice(0, 4); })).toEqual(surface === 'terminal' ? [] : ['<svg']);
                                // One it sent that is gone is named, with nothing to press; one a command or a read only looked at, made before the work, is no picture of it
                                _l = expect;
                                return [4 /*yield*/, tab.find({ type: 'Text', text: /^Picture: gone\.png/ })];
                            case 6:
                                // One it sent that is gone is named, with nothing to press; one a command or a read only looked at, made before the work, is no picture of it
                                _l.apply(void 0, [(_c = (_w.sent())) === null || _c === void 0 ? void 0 : _c.text]).toBe('Picture: gone.png · no longer available');
                                expect(labels.some(function (label) { return label.includes('before.png'); })).toBe(false);
                                // Pressed, it opens whole in a window of its own, the panel left as it was; each press opens it again
                                shown.length = 0;
                                return [4 /*yield*/, keyed(tab, 'pic-open-1-0')];
                            case 7:
                                was = (_d = (_w.sent())) === null || _d === void 0 ? void 0 : _d.key;
                                return [4 /*yield*/, pressed(tab, 'pic-open-1-0')];
                            case 8:
                                _w.sent();
                                expect(shown).toEqual([['open', svg]]);
                                // A new key, as every press gives, so the app does not hold the view on the row last pressed
                                _m = expect;
                                return [4 /*yield*/, keyed(tab, 'pic-open-1-0')];
                            case 9:
                                // A new key, as every press gives, so the app does not hold the view on the row last pressed
                                _m.apply(void 0, [(_e = (_w.sent())) === null || _e === void 0 ? void 0 : _e.key]).not.toBe(was);
                                return [4 /*yield*/, pressed(tab, 'pic-open-1-0')];
                            case 10:
                                _w.sent();
                                expect(shown).toEqual([['open', svg], ['open', svg]]);
                                copies = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, tab.findAll({ type: 'Button' })];
                                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { var _a; return /^copy-said-a1-/.test(String((_a = b.key) !== null && _a !== void 0 ? _a : '')); })];
                                    }
                                }); }); };
                                _o = expect;
                                return [4 /*yield*/, copies()];
                            case 11:
                                _o.apply(void 0, [(_w.sent()).map(function (b) { return String(b.props.label).replace('✓ Copied', 'Copy'); })]).toEqual(['Copy', 'Copy', 'Copy']);
                                clip.length = 0;
                                _q = (_p = tab).press;
                                _u = {};
                                return [4 /*yield*/, copies()];
                            case 12: return [4 /*yield*/, _q.apply(_p, [(_u.key = (_g = (_f = (_w.sent())[0]) === null || _f === void 0 ? void 0 : _f.key) !== null && _g !== void 0 ? _g : '', _u)])];
                            case 13:
                                _w.sent();
                                _s = (_r = tab).press;
                                _v = {};
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, copies()];
                                            case 1: return [2 /*return*/, (_a.sent())[2]];
                                        }
                                    }); }); })];
                            case 14: return [4 /*yield*/, _s.apply(_r, [(_v.key = (_j = (_h = (_w.sent())) === null || _h === void 0 ? void 0 : _h.key) !== null && _j !== void 0 ? _j : '', _v)])];
                            case 15:
                                _w.sent();
                                expect(clip).toEqual(['Drawing it.', "The whole log: ".concat('line of the log '.repeat(700), "end of the log.")]);
                                _t = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, copies()];
                                            case 1: return [2 /*return*/, ((_a.sent()).some(function (b) { return b.props.label === '✓ Copied'; }) ? true : undefined)];
                                        }
                                    }); }); })];
                            case 16:
                                _t.apply(void 0, [_w.sent()]).toBe(true);
                                return [4 /*yield*/, tab.unmount()];
                            case 17:
                                _w.sent();
                                return [4 /*yield*/, pane.unmount()];
                            case 18:
                                _w.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, _b = ['terminal', 'desktop'];
                _k.label = 4;
            case 4:
                if (!(_i < _b.length)) return [3 /*break*/, 7];
                surface = _b[_i];
                return [5 /*yield**/, _loop_1(surface)];
            case 5:
                _k.sent();
                _k.label = 6;
            case 6:
                _i++;
                return [3 /*break*/, 4];
            case 7:
                expect(logged).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
test("in a chat the app runs on another Mac over ssh, a picture's row in Details draws it large in that tab, no tab opened, closed or opened again, and Back brings the Details again", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var svg, talk, _a, files, logged, shown, opened, closed, pane, tab, openedBefore, closedBefore, svgs, labels, _b;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                svg = '/tmp/work/chart.svg';
                talk = [
                    { role: 'user', text: 'Draw the chart.', toolUses: [] },
                    { role: 'assistant', text: 'Drawing it.', toolUses: [{ tool_use_id: 'u1', tool: 'Write', input: { file_path: svg, content: '<svg/>' } }] },
                ];
                _a = world(on, { talk: talk, env: { CLAUDE_SSH_DAEMON_CHILD: '1' } }), files = _a.files, logged = _a.logged, shown = _a.shown, opened = _a.opened, closed = _a.closed;
                files.set(svg, '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600"/>');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'draw the chart', wait: false, origin: composer })];
            case 2:
                _d.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'Draw the chart.' }))];
            case 3:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                pane = _d.sent();
                return [4 /*yield*/, pressed(pane, 'open-a1')];
            case 5:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: 'desktop' }))];
            case 6:
                tab = _d.sent();
                shown.length = 0;
                openedBefore = __spreadArray([], opened, true);
                closedBefore = __spreadArray([], closed, true);
                return [4 /*yield*/, pressed(tab, 'pic-open-1-0')];
            case 7:
                _d.sent();
                expect(shown.filter(function (one) { return one[0] === 'open'; })).toEqual([]);
                expect(opened).toEqual(openedBefore);
                expect(closed).toEqual(closedBefore);
                return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
            case 8:
                svgs = _d.sent();
                expect(svgs.map(function (one) { return String(one.props.alt); })).toEqual(['Picture: chart.svg']);
                expect(String((_c = svgs[0]) === null || _c === void 0 ? void 0 : _c.props.source)).toContain('width="1200"');
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 9:
                labels = (_d.sent()).map(function (one) { return String(one.props.label); });
                expect(labels).toEqual(['← Back to Details', '← Back to Details']);
                return [4 /*yield*/, pressed(tab, 'pic-back-top')];
            case 10:
                _d.sent();
                _b = expect;
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 11:
                _b.apply(void 0, [(_d.sent()).map(function (one) { return String(one.props.label); })]).toContain('⤢ Open large: chart.svg');
                expect(opened).toEqual(openedBefore);
                expect(closed).toEqual(closedBefore);
                return [4 /*yield*/, tab.unmount()];
            case 12:
                _d.sent();
                return [4 /*yield*/, pane.unmount()];
            case 13:
                _d.sent();
                expect(logged).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
// The most characters the app draws in one tab (its renderer throws a larger drawing away whole)
var APP_DRAWING_CHARS = 262144;
// How many characters a tab's drawing holds, as the app counts them before it draws one: its texts, labels and pictures' sources
var drawnChars = function (tab) { return __awaiter(_this, void 0, void 0, function () {
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
            case 1:
                _a = (_c.sent()).reduce(function (sum, one) { var _a; return sum + String(one.props.source).length + String((_a = one.props.alt) !== null && _a !== void 0 ? _a : '').length; }, 0);
                return [4 /*yield*/, tab.findAll({ type: 'Text' })];
            case 2:
                _b = _a +
                    (_c.sent()).reduce(function (sum, one) { var _a; return sum + String((_a = one.text) !== null && _a !== void 0 ? _a : '').length; }, 0);
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 3: return [2 /*return*/, _b +
                    (_c.sent()).reduce(function (sum, one) { var _a; return sum + String((_a = one.props.label) !== null && _a !== void 0 ? _a : '').length; }, 0)];
        }
    });
}); };
test("in a chat the app runs on another Mac over ssh, a large screenshot opened large fits in one drawing the app accepts: smaller or narrower until it does, drawn whole", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var png, talk, wide, cut, sips, bytes, _a, files, logged, pane, tab, svgs, widths, width, _b;
    var _this = this;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                png = '/tmp/work/shot.png';
                talk = [
                    { role: 'user', text: 'Shoot.', toolUses: [] },
                    { role: 'assistant', text: 'Shot.', toolUses: [{ tool_use_id: 'u1', tool: 'SendUserFile', input: { files: [png], status: 'normal' } }] },
                ];
                wide = 2300;
                cut = { rows: 0, quality: 70 };
                sips = function (argv) {
                    var line = argv.join(' ');
                    if (line.includes('hasAlpha'))
                        return 'pixelWidth: 2300\npixelHeight: 2300\nhasAlpha: no';
                    if (line.startsWith('sips --resampleWidth '))
                        wide = Number(argv[2]);
                    if (line.startsWith('sips -c '))
                        cut = { rows: Number(argv[2]), quality: Number(argv[argv.indexOf('formatOptions') + 1]) };
                    if (line.startsWith('sips -g pixelHeight') && line.includes('-band.'))
                        return "pixelHeight: ".concat(cut.rows);
                    if (line.startsWith('sips -g pixelHeight'))
                        return "pixelHeight: ".concat(wide);
                    return line.startsWith('sips -g') ? undefined : '';
                };
                bytes = function (path) { return (path.includes('-band.') ? 'A'.repeat(Math.round(wide * cut.rows * (cut.quality >= 70 ? 0.156 : 0.12))) : undefined); };
                _a = world(on, { talk: talk, env: { CLAUDE_SSH_DAEMON_CHILD: '1' }, sips: sips, bytes: bytes }), files = _a.files, logged = _a.logged;
                files.set(png, 'png');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'shoot', wait: false, origin: composer })];
            case 2:
                _d.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'Shoot.' }))];
            case 3:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                pane = _d.sent();
                return [4 /*yield*/, pressed(pane, 'open-a1')];
            case 5:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: 'desktop' }))];
            case 6:
                tab = _d.sent();
                return [4 /*yield*/, pressed(tab, 'pic-open-1-0')
                    // The copy is made out of the drawing, which is drawn again once it is ready
                ];
            case 7:
                _d.sent();
                // The copy is made out of the drawing, which is drawn again once it is ready
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
                            case 1: return [2 /*return*/, (_a.sent()).length || undefined];
                        }
                    }); }); })];
            case 8:
                // The copy is made out of the drawing, which is drawn again once it is ready
                _d.sent();
                return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
            case 9:
                svgs = _d.sent();
                expect(svgs.length).toBeGreaterThan(0);
                widths = new Set(svgs.map(function (one) { var _a; return Number((_a = /width="(\d+)"/.exec(String(one.props.source))) === null || _a === void 0 ? void 0 : _a[1]); }));
                expect(widths.size).toBe(1);
                width = (_c = __spreadArray([], widths, true)[0]) !== null && _c !== void 0 ? _c : 0;
                expect(svgs.reduce(function (sum, one) { var _a, _b; return sum + Number((_b = (_a = /height="(\d+)"/.exec(String(one.props.source))) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : 0); }, 0)).toBe(width);
                // 2000 wide would be about 620000 characters, which the app throws away whole; this is the widest that fits
                expect(width).toBe(1000);
                _b = expect;
                return [4 /*yield*/, drawnChars(tab)];
            case 10:
                _b.apply(void 0, [_d.sent()]).toBeLessThan(APP_DRAWING_CHARS);
                return [4 /*yield*/, tab.unmount()];
            case 11:
                _d.sent();
                return [4 /*yield*/, pane.unmount()];
            case 12:
                _d.sent();
                expect(logged).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
test("a Details tab's small pictures together stay under what the app draws in one tab; one past that is a row that opens it", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var shots, talk, sips, bytes, _a, files, logged, _i, shots_1, path, pane, tab, small, _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                shots = [1, 2, 3, 4, 5, 6].map(function (n) { return "/tmp/work/shot-".concat(n, ".png"); });
                talk = __spreadArray([
                    { role: 'user', text: 'Shoot.', toolUses: [] }
                ], shots.map(function (path, n) { return ({ role: 'assistant', text: "Shot ".concat(n + 1, "."), toolUses: [{ tool_use_id: "u".concat(n), tool: 'SendUserFile', input: { files: [path], status: 'normal' } }] }); }), true);
                sips = function (argv) { return (argv.join(' ').startsWith('sips -g') ? 'pixelWidth: 360\npixelHeight: 240' : ''); };
                bytes = function (path) { return (path.includes('/thumbs/') ? 'A'.repeat(48000) : undefined); };
                _a = world(on, { talk: talk, sips: sips, bytes: bytes }), files = _a.files, logged = _a.logged;
                for (_i = 0, shots_1 = shots; _i < shots_1.length; _i++) {
                    path = shots_1[_i];
                    files.set(path, 'png');
                }
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'shoot', wait: false, origin: composer })];
            case 2:
                _d.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'Shoot.' }))];
            case 3:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                pane = _d.sent();
                return [4 /*yield*/, pressed(pane, 'open-a1')];
            case 5:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: 'desktop' }))];
            case 6:
                tab = _d.sent();
                return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
            case 7:
                small = (_d.sent()).filter(function (one) { return String(one.props.alt).startsWith('Picture:'); });
                // Three fit; the other three are rows that open them
                expect(small.length).toBe(3);
                _b = expect;
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 8:
                _b.apply(void 0, [(_d.sent()).filter(function (one) { return String(one.props.label).startsWith('⤢'); }).length]).toBe(6);
                _c = expect;
                return [4 /*yield*/, drawnChars(tab)];
            case 9:
                _c.apply(void 0, [_d.sent()]).toBeLessThan(APP_DRAWING_CHARS);
                return [4 /*yield*/, tab.unmount()];
            case 10:
                _d.sent();
                return [4 /*yield*/, pane.unmount()];
            case 11:
                _d.sent();
                expect(logged).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
test("an ask's pictures are drawn small on its card, in the list and in Details, each with a row that opens it large; together they stay under what the app draws in one drawing; the terminal has the rows alone", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var shots, sips, bytes, talk, _a, files, logged, shown, _i, shots_2, path, list, small, rows, _b, _c, _d, tab, drawnIn, _e, _f, term, _g, _h, _j;
    var _k;
    var _this = this;
    var _l, _m;
    return __generator(this, function (_o) {
        switch (_o.label) {
            case 0:
                shots = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(function (n) { return "/w/designs/".concat(n, ".png"); });
                sips = function (argv) { return (argv.join(' ').startsWith('sips -g') ? 'pixelWidth: 600\npixelHeight: 375' : ''); };
                bytes = function (path) { return (path.includes('/thumbs/ask-') ? 'A'.repeat(33400) : path.includes('/thumbs/') ? 'A'.repeat(48000) : undefined); };
                talk = [
                    { role: 'user', text: 'Draw the designs.', toolUses: [] },
                    { role: 'assistant', text: 'Here they are.', toolUses: [{ tool_use_id: 'u1', tool: 'SendUserFile', input: { files: shots, status: 'normal' } }] },
                ];
                _a = world(on, { sips: sips, bytes: bytes, talk: talk }), files = _a.files, logged = _a.logged, shown = _a.shown;
                for (_i = 0, shots_2 = shots; _i < shots_2.length; _i++) {
                    path = shots_2[_i];
                    files.set(path, 'png');
                }
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _o.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'pick a design', wait: false, origin: composer })];
            case 2:
                _o.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Pick a design', prompt: 'Draw the designs.' }))];
            case 3:
                _o.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Pick one of the designs', details: 'Each picture is one design.', choices: ['A', 'B'], pictures: shots })];
            case 4:
                _o.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))
                    // Made out of the drawing, which is drawn again once they are
                ];
            case 5:
                list = _o.sent();
                // Made out of the drawing, which is drawn again once they are
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Svg' })];
                            case 1: return [2 /*return*/, (_a.sent()).some(function (one) { return String(one.props.alt).startsWith('Picture:'); }) || undefined];
                        }
                    }); }); })];
            case 6:
                // Made out of the drawing, which is drawn again once they are
                _o.sent();
                return [4 /*yield*/, list.findAll({ type: 'Svg' })];
            case 7:
                small = (_o.sent()).filter(function (one) { return String(one.props.alt).startsWith('Picture:'); });
                // Four fit in what every ask's pictures may take; the rest are rows that open them
                expect(small.map(function (one) { return String(one.props.alt); })).toEqual(['Picture: a.png', 'Picture: b.png', 'Picture: c.png', 'Picture: d.png']);
                // Each drawn at most 300 across, from a copy twice as wide
                expect(small.map(function (one) { return [one.props.width, one.props.height]; })).toEqual(Array(4).fill([300, 188]));
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 8:
                rows = (_o.sent()).map(function (one) { return String(one.props.label); }).filter(function (label) { return label.startsWith('⤢'); });
                expect(rows).toEqual(['⤢ Open large: a.png', '⤢ Open large: b.png', '⤢ Open large: c.png', '⤢ Open large: d.png', '⤢ Open: e.png', '⤢ Open: f.png', '⤢ Open: g.png']);
                _b = expect;
                return [4 /*yield*/, drawnChars(list)];
            case 9:
                _b.apply(void 0, [_o.sent()]).toBeLessThan(APP_DRAWING_CHARS);
                // Pressed, one opens whole in the Mac's own viewer
                shown.length = 0;
                _d = (_c = list).press;
                _k = {};
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 10: return [4 /*yield*/, _d.apply(_c, [(_k.key = (_m = (_l = (_o.sent()).find(function (one) { return one.props.label === '⤢ Open large: b.png'; })) === null || _l === void 0 ? void 0 : _l.key) !== null && _m !== void 0 ? _m : '', _k)])];
            case 11:
                _o.sent();
                expect(shown).toEqual([['open', '/w/designs/b.png']]);
                // In Details too, under what it is about
                return [4 /*yield*/, pressed(list, 'open-a1')];
            case 12:
                // In Details too, under what it is about
                _o.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', surface: 'desktop' }))];
            case 13:
                tab = _o.sent();
                drawnIn = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return String(one.props.alt); }).filter(function (alt) { return alt.startsWith('Picture:'); })
                            // Once the chat's own small copies are read: its newest three fill what the tab keeps for pictures, and of the ask's the first
                            // alone still fits; the rest are rows that open them
                        ];
                    }
                }); }); };
                // Once the chat's own small copies are read: its newest three fill what the tab keeps for pictures, and of the ask's the first
                // alone still fits; the rest are rows that open them
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, drawnIn()];
                            case 1: return [2 /*return*/, (_a.sent()).includes('Picture: g.png') || undefined];
                        }
                    }); }); })];
            case 14:
                // Once the chat's own small copies are read: its newest three fill what the tab keeps for pictures, and of the ask's the first
                // alone still fits; the rest are rows that open them
                _o.sent();
                _e = expect;
                return [4 /*yield*/, drawnIn()];
            case 15:
                _e.apply(void 0, [(_o.sent()).sort()]).toEqual(['Picture: a.png', 'Picture: e.png', 'Picture: f.png', 'Picture: g.png']);
                _f = expect;
                return [4 /*yield*/, drawnChars(tab)];
            case 16:
                _f.apply(void 0, [_o.sent()]).toBeLessThan(APP_DRAWING_CHARS);
                return [4 /*yield*/, tab.unmount()];
            case 17:
                _o.sent();
                return [4 /*yield*/, list.unmount()
                    // The terminal draws no pictures: a row each that opens it
                ];
            case 18:
                _o.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'terminal' }))];
            case 19:
                term = _o.sent();
                _g = expect;
                return [4 /*yield*/, term.findAll({ type: 'Svg' })];
            case 20:
                _g.apply(void 0, [(_o.sent()).filter(function (one) { return String(one.props.alt).startsWith('Picture:'); })]).toEqual([]);
                _h = expect;
                return [4 /*yield*/, term.findAll({ type: 'Button' })];
            case 21:
                _h.apply(void 0, [(_o.sent()).map(function (one) { return String(one.props.label); }).filter(function (label) { return label.startsWith('⤢'); }).length]).toBe(7);
                _j = expect;
                return [4 /*yield*/, term.find({ type: 'Text', text: /Making its pictures small/ })];
            case 22:
                _j.apply(void 0, [_o.sent()]).toBeUndefined();
                return [4 /*yield*/, term.unmount()
                    // Only the ask's notice in the chat is logged: nothing failed
                ];
            case 23:
                _o.sent();
                // Only the ask's notice in the chat is logged: nothing failed
                expect(logged.filter(function (line) { return !line.startsWith('"Pick a design" has a question for you'); })).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
// On Windows, where the engine and Claude's tools name a file as Windows writes it (C:\Users\sam\repo\src\app.ts): a file a task
// wrote in its repo is counted there and a file its command names is shown, each kept with forward slashes, and a press opens the
// file in Explorer, by its own path with backslashes
test('on a Windows PC what a task wrote and named, each a Windows path, is on its card: a changed file counted in its repo, a PDF shown, and a press opens it in Explorer', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, windowsRuns, NEW, pdf, _i, _b, path, pane, chips, _c;
    var _this = this;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _a = world(on, { windows: true }), files = _a.files, windowsRuns = _a.windowsRuns;
                NEW = '9999999999999';
                pdf = 'C:/Users/sam/out/vat-report.pdf';
                for (_i = 0, _b = [pdf, 'C:/Users/sam/repo/src/app.ts']; _i < _b.length; _i++) {
                    path = _b[_i];
                    (files.set(path, 'x'), files.set("mtime:".concat(path), NEW));
                }
                files.set('git:top', 'C:/Users/sam/repo');
                files.set('git:numstat', '12\t3\tsrc/app.ts\n');
                return [4 /*yield*/, $.session.start(__assign(__assign({}, start), { cwd: 'C:\\Users\\sam\\repo' }))];
            case 1:
                _d.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'make the report', wait: false, origin: composer })];
            case 2:
                _d.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'Make the report.' }))];
            case 3:
                _d.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'Write', tool_use_id: 'w1', agentId: 'a1', file_path: 'C:\\Users\\sam\\repo\\src\\app.ts', content: 'x' })];
            case 4:
                _d.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'b1', agentId: 'a1', command: 'render "C:\\Users\\sam\\out\\vat-report.pdf"', description: 'Run the render of the report' })];
            case 5:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 6:
                pane = _d.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, keyed(pane, 'made-a1-pdf-0-open')];
                            case 1: return [2 /*return*/, (_a.sent()) || undefined];
                        }
                    }); }); })];
            case 7:
                _d.sent();
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 8:
                chips = (_d.sent()).filter(function (one) { return String(one.key).startsWith('made-a1-'); }).map(function (one) { return String(one.props.label); });
                expect(chips).toEqual(['vat-report', '1 changed file']);
                // (counted against its repo by its path inside it)
                expect(windowsRuns.some(function (argv) { return argv.includes('C:/Users/sam/repo') && argv.at(-1) === 'src/app.ts'; })).toBe(true);
                return [4 /*yield*/, pressed(pane, 'made-a1-pdf-0-open')];
            case 9:
                _d.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, windowsRuns.find(function (argv) { return argv[0] === 'explorer.exe'; })];
                    }); }); })];
            case 10:
                _c.apply(void 0, [_d.sent()]).toEqual(['explorer.exe', 'C:\\Users\\sam\\out\\vat-report.pdf']);
                return [4 /*yield*/, pane.unmount()];
            case 11:
                _d.sent();
                return [2 /*return*/];
        }
    });
}); });
test("what a task made is on its card under its title, side by side, and as tiles under the title in its Details: a file opens on a press, three of a kind are one stack that opens out, and the files it changed in a repo are a table by kind, an icon and a bar each, each shown in the app's Files pane on a press, or where it can't, what changed in it opens in a tab of the panel", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, shown, logged, tabs, viewed, NEW, pdf, shots, _i, _b, path, pane, chips, icons, _c, _d, _e, tab, bold, tiles, _f, _g, texts, drawn, _h, sources, _j, rowCounts, fileIcons, rows, _k, _l, _m, _o, _p, _q, diffTab, diff, code, _r, _s, _t, _u, _v, _w, _x, _y, newTab, fresh, _z, _0, _1, term, _2, board, madeShown, _3, _4, _5, _6, opened, _7, _8;
    var _9, _10, _11;
    var _this = this;
    var _12, _13, _14, _15, _16, _17, _18, _19, _20;
    return __generator(this, function (_21) {
        switch (_21.label) {
            case 0:
                _a = world(on, {}), files = _a.files, shown = _a.shown, logged = _a.logged, tabs = _a.tabs, viewed = _a.viewed;
                NEW = '9999999999999';
                pdf = '/Users/me/out/vat-report.pdf';
                shots = ['/Users/me/out/a.png', '/Users/me/out/b.png', '/Users/me/out/c.png'];
                for (_i = 0, _b = __spreadArray(__spreadArray([pdf], shots, true), ['/repo/src/app.ts', '/repo/README.md', '/tmp/work/scratch.png'], false); _i < _b.length; _i++) {
                    path = _b[_i];
                    (files.set(path, 'x'), files.set("mtime:".concat(path), NEW));
                }
                // One that was there before the task began is not of its making
                files.set('/Users/me/out/old.pdf', 'x');
                files.set('git:top', '/repo');
                files.set('git:numstat', '12\t3\tsrc/app.ts\n40\t0\tREADME.md\tnew\n');
                files.set('git:diff:src/app.ts', 'diff --git a/src/app.ts b/src/app.ts\n--- a/src/app.ts\n+++ b/src/app.ts\n@@ -1,2 +1,2 @@\n-const a = 1\n+const a = 2\n same()\n');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _21.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'make the report', wait: false, origin: composer })];
            case 2:
                _21.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'Make the report.' }))];
            case 3:
                _21.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'Write', tool_use_id: 'w1', agentId: 'a1', file_path: '/repo/src/app.ts', content: 'x' })];
            case 4:
                _21.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'Write', tool_use_id: 'w2', agentId: 'a1', file_path: '/tmp/work/scratch.png', content: 'x' })];
            case 5:
                _21.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'Write', tool_use_id: 'w3', agentId: 'a1', file_path: '/repo/README.md', content: 'x' })];
            case 6:
                _21.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'b1', agentId: 'a1', command: "render ".concat(__spreadArray(__spreadArray([pdf], shots, true), ['/Users/me/out/old.pdf'], false).join(' ')), description: 'Run the render of the report' })];
            case 7:
                _21.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))
                    // While it still works: its files right under its title, each an icon and a word or two
                ];
            case 8:
                pane = _21.sent();
                // While it still works: its files right under its title, each an icon and a word or two
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, keyed(pane, 'made-a1-pdf-0-open')];
                            case 1: return [2 /*return*/, (_a.sent()) || undefined];
                        }
                    }); }); })];
            case 9:
                // While it still works: its files right under its title, each an icon and a word or two
                _21.sent();
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 10:
                chips = (_21.sent()).filter(function (one) { return String(one.key).startsWith('made-a1-'); }).map(function (one) { return String(one.props.label); });
                expect(chips).toEqual(['3 pictures', 'vat-report', '2 changed files']);
                return [4 /*yield*/, pane.findAll({ type: 'Svg' })];
            case 11:
                icons = (_21.sent()).filter(function (svg) { return svg.props.width === 18; });
                expect(icons.map(function (svg) { return String(svg.props.alt).trim(); })).toEqual(['Picture', 'PDF', 'Code']);
                // its changed files' counts drawn at the size of the button beside them
                _c = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Svg' })];
            case 12:
                // its changed files' counts drawn at the size of the button beside them
                _c.apply(void 0, [(_21.sent()).map(function (one) { return String(one.props.alt); }).filter(function (alt) { return alt.includes('added'); })]).toEqual(['52 added, 3 removed']);
                _d = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Text' })];
            case 13:
                _d.apply(void 0, [(_21.sent()).some(function (one) { return /\/Users\/me|\/repo\/src|scratch|old/.test(String(one.text)); })]).toBe(false);
                // Its changed files are a count that opens its Details (19 Nov: "1 code file" could not be pressed)
                return [4 /*yield*/, pressed(pane, 'made-a1-code-open')];
            case 14:
                // Its changed files are a count that opens its Details (19 Nov: "1 code file" could not be pressed)
                _21.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tabs.find(function (one) { return one.startsWith('work-a1'); })];
                    }); }); })];
            case 15:
                _e.apply(void 0, [_21.sent()]).toBeDefined();
                // A file opens on a press, as the system opens it
                return [4 /*yield*/, pressed(pane, 'made-a1-pdf-0-open')];
            case 16:
                // A file opens on a press, as the system opens it
                _21.sent();
                expect(shown).toEqual([['open', pdf]]);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 17:
                tab = _21.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, keyed(tab, 'files-a1-pile-picture-open')];
                            case 1: return [2 /*return*/, (_a.sent()) || undefined];
                        }
                    }); }); })];
            case 18:
                _21.sent();
                return [4 /*yield*/, tab.findAll({ type: 'Text' })];
            case 19:
                bold = (_21.sent()).filter(function (text) { return text.props.bold; }).map(function (text) { return text.text; });
                expect(bold[1]).toBe('Files');
                tiles = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (svg) { return svg.props.width === 96; }).map(function (svg) { return String(svg.props.alt); })];
                    }
                }); }); };
                _f = expect;
                return [4 /*yield*/, tiles()];
            case 20:
                _f.apply(void 0, [_21.sent()]).toEqual(['3 pictures', 'vat-report']);
                // A stack opens out into a tile for each of its files, and folds again
                return [4 /*yield*/, pressed(tab, 'files-a1-pile-picture-open')];
            case 21:
                // A stack opens out into a tile for each of its files, and folds again
                _21.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, tiles()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('a') ? true : undefined)];
                        }
                    }); }); })];
            case 22:
                _21.sent();
                _g = expect;
                return [4 /*yield*/, tiles()];
            case 23:
                _g.apply(void 0, [_21.sent()]).toEqual(['a', 'b', 'c', 'vat-report']);
                return [4 /*yield*/, pressed(tab, 'files-a1-fewer')];
            case 24:
                _21.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, tiles()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('3 pictures') ? true : undefined)];
                        }
                    }); }); })
                    // Under the tiles, the files it changed in its repo, by kind, the most changed first, under a line for the folder each is in (the
                    // repo's own name for one at its top): an icon, its name, and its counts and bar, as long as its lines changed against the most
                    // changed; never a folder outside the repo
                ];
            case 25:
                _21.sent();
                texts = function (in_) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, in_.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return String(one.text); })
                            // (the words under each tile, where it is, are another test's)
                        ];
                    }
                }); }); };
                drawn = function (in_) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, in_.findAll({ type: 'Svg' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (svg) { return svg.props.width !== 96 && svg.props.width !== 104; }).map(function (svg) { return String(svg.props.alt); })];
                    }
                }); }); };
                _h = expect;
                return [4 /*yield*/, drawn(tab)];
            case 26:
                _h.apply(void 0, [_21.sent()]).toEqual(['Code · 1 file', '12 added, 3 removed', 'src', 'TS file', '12 added, 3 removed', 'Documents · 1 file', '40 added, 0 removed', 'repo', 'MD file', 'new, 40 added, 0 removed']);
                return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
            case 27:
                sources = (_21.sent()).filter(function (svg) { return /^(Code|Documents) · |^src$|^repo$|added/.test(String(svg.props.alt)); }).map(function (svg) { return String(svg.props.source); });
                expect(sources.every(function (source) { return source.includes('font-size="14"'); })).toBe(true);
                _j = expect;
                return [4 /*yield*/, texts(tab)];
            case 28:
                _j.apply(void 0, [(_21.sent()).filter(function (text) { return /^(Code|Documents|src|repo|new)$|^[+−]\d/.test(text); })]).toEqual([]);
                rowCounts = sources.filter(function (source) { return source.includes('<g transform'); });
                expect(rowCounts.map(function (source) { var _a; return (_a = /<text x="(\d+)"[^>]*fill="#57AB5A"/.exec(source)) === null || _a === void 0 ? void 0 : _a[1]; })).toEqual(['70', '70']);
                expect(rowCounts[1]).toContain('width="64" height="8" rx="2" fill="#57AB5A"');
                expect(rowCounts[0]).toMatch(/width="(\d+)" height="8" rx="2" fill="#57AB5A".*fill="#E5534B"/);
                return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
            case 29:
                fileIcons = (_21.sent()).filter(function (svg) { return svg.props.width === 16; });
                expect(String((_12 = fileIcons[0]) === null || _12 === void 0 ? void 0 : _12.props.source)).toContain('#3178C6');
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 30:
                rows = (_21.sent()).filter(function (one) { return /^(app\.ts|README\.md)$/.test(String(one.props.label)); });
                expect(rows.map(function (one) { return String(one.props.label); })).toEqual(['app.ts', 'README.md']);
                _k = expect;
                _l = [[]];
                return [4 /*yield*/, texts(tab)];
            case 31:
                _m = [__spreadArray.apply(void 0, _l.concat([(_21.sent()), true]))];
                return [4 /*yield*/, drawn(tab)];
            case 32:
                _k.apply(void 0, [__spreadArray.apply(void 0, _m.concat([(_21.sent()), true])).some(function (text) { return /\/Users\/me|\/repo\//.test(text); })]).toBe(false);
                // A press on a file shows it in the app's own Files pane beside the chat, and opens no tab of the panel (19 Nov: "it shouldn't open
                // within the tab itself")
                return [4 /*yield*/, tab.press({ key: (_14 = (_13 = rows[0]) === null || _13 === void 0 ? void 0 : _13.key) !== null && _14 !== void 0 ? _14 : '' })];
            case 33:
                // A press on a file shows it in the app's own Files pane beside the chat, and opens no tab of the panel (19 Nov: "it shouldn't open
                // within the tab itself")
                _21.sent();
                _o = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, viewed[0]];
                    }); }); })];
            case 34:
                _o.apply(void 0, [_21.sent()]).toEqual({ pane: 'file', path: '/repo/src/app.ts' });
                expect(tabs.some(function (one) { return one.startsWith('diff-'); })).toBe(false);
                // Where the app won't show it, what changed in it opens in a tab of the panel named after it, drawn by Claude Code as a diff
                files.set('ccd_view:refused', 'The file is outside the folders this session can open.');
                _q = (_p = tab).press;
                _9 = {};
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 35: return [4 /*yield*/, _q.apply(_p, [(_9.key = (_16 = (_15 = (_21.sent()).find(function (one) { return one.props.label === 'app.ts'; })) === null || _15 === void 0 ? void 0 : _15.key) !== null && _16 !== void 0 ? _16 : '', _9)])];
            case 36:
                _21.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tabs.find(function (one) { return /^diff-.*: app\.ts$/.test(one); })];
                    }); }); })];
            case 37:
                diffTab = _21.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: String(diffTab).split(':')[0], props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 38:
                diff = _21.sent();
                code = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, diff.findAll({ type: 'Code' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return ({ source: String(one.props.source), format: one.props.format, startLine: one.props.startLine }); })];
                    }
                }); }); };
                _r = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, code()];
                            case 1: return [2 /*return*/, (_a.sent())[0]];
                        }
                    }); }); })];
            case 39:
                _r.apply(void 0, [_21.sent()]).toEqual({ source: '@@ -1,2 +1,2 @@\n-const a = 1\n+const a = 2\n same()', format: 'diff', startLine: undefined });
                _s = expect;
                return [4 /*yield*/, texts(diff)];
            case 40:
                _s.apply(void 0, [_21.sent()]).toEqual(expect.arrayContaining(['app.ts', 'src ·', '+12', '−3', 'of the task “Fix the nose”']));
                _t = expect;
                return [4 /*yield*/, diff.findAll({ type: 'Button' })];
            case 41:
                _t.apply(void 0, [(_21.sent()).map(function (one) { return String(one.props.label); })]).toEqual(['Details', 'Whole file']);
                _v = (_u = diff).press;
                _10 = {};
                return [4 /*yield*/, diff.findAll({ type: 'Button' })];
            case 42: 
            // Whole file draws the file itself, numbered, and Changes goes back
            return [4 /*yield*/, _v.apply(_u, [(_10.key = (_18 = (_17 = (_21.sent()).find(function (one) { return one.props.label === 'Whole file'; })) === null || _17 === void 0 ? void 0 : _17.key) !== null && _18 !== void 0 ? _18 : '', _10)])];
            case 43:
                // Whole file draws the file itself, numbered, and Changes goes back
                _21.sent();
                _w = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, code()];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return one.startLine === 1; })];
                        }
                    }); }); })];
            case 44:
                _w.apply(void 0, [_21.sent()]).toEqual({ source: 'x', format: undefined, startLine: 1 });
                return [4 /*yield*/, diff.unmount()
                    // A file new since the task began is drawn whole, with nothing to switch
                ];
            case 45:
                _21.sent();
                _y = (_x = tab).press;
                _11 = {};
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 46: 
            // A file new since the task began is drawn whole, with nothing to switch
            return [4 /*yield*/, _y.apply(_x, [(_11.key = (_20 = (_19 = (_21.sent()).find(function (one) { return one.props.label === 'README.md'; })) === null || _19 === void 0 ? void 0 : _19.key) !== null && _20 !== void 0 ? _20 : '', _11)])];
            case 47:
                // A file new since the task began is drawn whole, with nothing to switch
                _21.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tabs.find(function (one) { return /^diff-.*: README\.md$/.test(one); })];
                    }); }); })];
            case 48:
                newTab = _21.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: String(newTab).split(':')[0], props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 49:
                fresh = _21.sent();
                _z = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, fresh.findAll({ type: 'Code' })];
                            case 1: return [2 /*return*/, (_a = (_b.sent())[0]) === null || _a === void 0 ? void 0 : _a.props.startLine];
                        }
                    }); }); })];
            case 50:
                _z.apply(void 0, [_21.sent()]).toBe(1);
                _0 = expect;
                return [4 /*yield*/, texts(fresh)];
            case 51:
                _0.apply(void 0, [_21.sent()]).toContain('new ·');
                _1 = expect;
                return [4 /*yield*/, fresh.findAll({ type: 'Button' })];
            case 52:
                _1.apply(void 0, [(_21.sent()).map(function (one) { return String(one.props.label); })]).toEqual(['Details']);
                return [4 /*yield*/, fresh.unmount()];
            case 53:
                _21.sent();
                return [4 /*yield*/, tab.unmount()
                    // A terminal draws each bar in cells: added, removed, then the track
                ];
            case 54:
                _21.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a1', props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'terminal' }))];
            case 55:
                term = _21.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, texts(term)];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('■■■■■■') ? true : undefined)];
                        }
                    }); }); })];
            case 56:
                _21.sent();
                _2 = expect;
                return [4 /*yield*/, texts(term)];
            case 57:
                _2.apply(void 0, [(_21.sent()).filter(function (text) { return /^[■·]+$/.test(text); })]).toEqual(['■■■', '■', '··', '■■■■■■']);
                return [4 /*yield*/, term.unmount()
                    // Done: what its result names joins in, but a code file it names stays in the count, and only a link it says it made is a thing.
                    // A page it names in a folder with spaces in its name is one, made before this step began, and comes before every link; a source
                    // it only cites is none, though its address says "releases" (27 Nov: a card showed one cited page and not the board it named)
                ];
            case 58:
                _21.sent();
                board = '/Users/me/Email board/board.html';
                files.set(board, 'x');
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'hb', agentId: 'a1', message: "The report is made: ".concat(pdf, ". The fix is in /repo/src/app.ts.\nSee it: nothing to see beyond the PDF.\nTry it: open the PDF.\nWhere it is: only on this computer\nNot done: nothing\nYour move: nothing\n\n---\n\nReport added: https://os.example.com/reports/9\nSee the guide at https://docs.example.com/guide\n\nThe board is unchanged:\n\n").concat(board, "\n\nSources:\n- [State AG: settlement with Meta](https://ag.example.gov/news/releases/settlement-meta)") })];
            case 59:
                _21.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't2', reason: 'answer', agentId: 'a1' })];
            case 60:
                _21.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, keyed(pane, 'made-a1-link-0-open')];
                            case 1: return [2 /*return*/, (_a.sent()) || undefined];
                        }
                    }); }); })];
            case 61:
                _21.sent();
                madeShown = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { return String(one.key).startsWith('made-a1-'); }).map(function (one) { return String(one.props.label); })];
                    }
                }); }); };
                _3 = expect;
                return [4 /*yield*/, madeShown()];
            case 62:
                _3.apply(void 0, [_21.sent()]).toEqual(['3 pictures', 'vat-report', 'board', 'os report 9 ↗', '2 changed files']);
                // Started again, it changes a file in a worktree of its own and opens a pull request, and its next result names that only by its
                // number: what its first result named stays, and the pull request is there from what the command printed (19 Nov: a card started
                // again showed only "3 changed files" of seven pull requests, a published page and a document)
                files.set('git:top:/wt/s6/src', '/wt/s6');
                files.set('/wt/s6/src/drop.ts', 'x');
                files.set('mtime:/wt/s6/src/drop.ts', NEW);
                files.set('git:numstat:/wt/s6', '7\t0\tsrc/drop.ts\tnew\n');
                return [4 /*yield*/, $.tool.call({ tool: 'Write', tool_use_id: 'w4', agentId: 'a1', file_path: '/wt/s6/src/drop.ts', content: 'x' })];
            case 63:
                _21.sent();
                files.set('stdout:gh pr create --fill', 'Creating pull request for s6 into main in acme/web\n\nhttps://github.com/acme/web/pull/284\n');
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'b2', agentId: 'a1', command: 'gh pr create --fill', description: 'Open the pull request' })];
            case 64:
                _21.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'hb2', agentId: 'a1', message: 'The fix is in pull request #284.' })];
            case 65:
                _21.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't3', reason: 'answer', agentId: 'a1' })];
            case 66:
                _21.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, madeShown()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('web #284 ↗') ? true : undefined)];
                        }
                    }); }); })];
            case 67:
                _21.sent();
                _4 = expect;
                return [4 /*yield*/, madeShown()];
            case 68:
                _4.apply(void 0, [_21.sent()]).toEqual(['3 pictures', 'vat-report', 'board', 'os report 9 ↗', 'web #284 ↗', '3 changed files']);
                // Started a third time: its worktree is taken away once merged, a step ends with words of its own, and its result lists pull
                // requests in a table and a published page with no word saying it made them. The file it changed there stays with its count, and
                // a page it only cites is still no thing it made
                files.delete('/wt/s6/src/drop.ts');
                files.delete('git:numstat:/wt/s6');
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'b3', agentId: 'a1', command: 'npm test', description: 'Test the upgrades' })];
            case 69:
                _21.sent();
                return [4 /*yield*/, $.turn.complete({ answer: 'Watching https://github.com/acme/web/pull/285 build.', durationMs: 1, isAborted: false, turnId: 't4', reason: 'answer', agentId: 'a1' })
                    // It publishes a Claude artifact with Claude Code's Artifact tool, and only reads another (20 Nov: "Claude artifacts are not
                    // visible here")
                ];
            case 70:
                _21.sent();
                // It publishes a Claude artifact with Claude Code's Artifact tool, and only reads another (20 Nov: "Claude artifacts are not
                // visible here")
                files.set('result:Artifact:publish', JSON.stringify({ url: 'https://claude.ai/artifact/NP6UV', title: 'Review Tracker', artifact_id: 'a-1', seq: 2 }));
                return [4 /*yield*/, $.tool.call({ tool: 'Artifact', tool_use_id: 'ar1', agentId: 'a1', action: 'publish', url: 'https://claude.ai/artifact/NP6UV', file_path: '/tmp/work/tracker.html' })];
            case 71:
                _21.sent();
                files.set('result:Artifact:read', JSON.stringify({ read: { url: 'https://claude.ai/artifact/SOMEONE', title: 'Their Page' } }));
                return [4 /*yield*/, $.tool.call({ tool: 'Artifact', tool_use_id: 'ar2', agentId: 'a1', action: 'read', url: 'https://claude.ai/artifact/SOMEONE' })];
            case 72:
                _21.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'hb3', agentId: 'a1', message: 'Two upgrades are open.\n\n---\n\n| App | Pull request |\n|---|---|\n| Main app | https://github.com/acme/web/pull/285 |\n| Clipify | https://github.com/acme/clipify/pull/70 |\n\nTracker page: https://claude.ai/artifact/NP6UV\nSee https://docs.example.com/guide\nTo see the flaw live today: https://shop.example.com/api/validate?redirect=/x' })];
            case 73:
                _21.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't5', reason: 'answer', agentId: 'a1' })];
            case 74:
                _21.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, madeShown()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('clipify #70 ↗') ? true : undefined)];
                        }
                    }); }); })
                    // The artifact comes first, by the title it was published under, with an icon of its own; an address to try a flaw on is no
                    // thing it made
                ];
            case 75:
                _21.sent();
                // The artifact comes first, by the title it was published under, with an icon of its own; an address to try a flaw on is no
                // thing it made
                _5 = expect;
                return [4 /*yield*/, madeShown()];
            case 76:
                // The artifact comes first, by the title it was published under, with an icon of its own; an address to try a flaw on is no
                // thing it made
                _5.apply(void 0, [_21.sent()]).toEqual(['Review Tracker', '3 pictures', 'vat-report', 'board', 'os report 9 ↗', 'web #284 ↗', 'web #285 ↗', 'clipify #70 ↗', '3 changed files']);
                _6 = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Svg' })];
            case 77:
                _6.apply(void 0, [(_21.sent()).filter(function (svg) { return svg.props.width === 18; }).map(function (svg) { return String(svg.props.alt).trim(); })[0]]).toBe('Artifact');
                // It opens in the app's own artifact pane beside the chat, and in the browser where the app won't show it
                files.delete('ccd_view:refused');
                opened = shown.length;
                return [4 /*yield*/, pressed(pane, 'made-a1-artifact-0-open')];
            case 78:
                _21.sent();
                _7 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (((_a = viewed.at(-1)) === null || _a === void 0 ? void 0 : _a.pane) === 'artifact' ? viewed.at(-1) : undefined)];
                    }); }); })];
            case 79:
                _7.apply(void 0, [_21.sent()]).toEqual({ pane: 'artifact' });
                expect(shown.length).toBe(opened);
                files.set('ccd_view:refused', 'No artifact pane here.');
                return [4 /*yield*/, pressed(pane, 'made-a1-artifact-0-open')];
            case 80:
                _21.sent();
                _8 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (((_a = shown.at(-1)) === null || _a === void 0 ? void 0 : _a[1]) === 'https://claude.ai/artifact/NP6UV' ? shown.at(-1) : undefined)];
                    }); }); })];
            case 81:
                _8.apply(void 0, [_21.sent()]).toEqual(['open', 'https://claude.ai/artifact/NP6UV']);
                files.delete('ccd_view:refused');
                // A link opens on a press, as the system opens it
                return [4 /*yield*/, pressed(pane, 'made-a1-link-3-open')];
            case 82:
                // A link opens on a press, as the system opens it
                _21.sent();
                expect(shown.at(-1)).toEqual(['open', 'https://github.com/acme/clipify/pull/70']);
                return [4 /*yield*/, pane.unmount()];
            case 83:
                _21.sent();
                expect(logged).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
test("each thing a result names says under its tile where it is, and its changed files where its repo's branch stands, from git and GitHub's facts and never the task's words; a press on that opens it there, and it is looked at again while it is not live", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, shown, clock, NEW, LONG, PR, tilesOf, whereButton, n, result, repos, _loop_2, _i, repos_1, row, things, links, all, _b, open, _c, again, _d, _e;
    var _this = this;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                _a = world(on, {}), files = _a.files, shown = _a.shown, clock = _a.clock;
                NEW = '9999999999999';
                LONG = "\n\n".concat('It is checked and works as asked. '.repeat(20));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _f.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'do the work', wait: false, origin: composer })];
            case 2:
                _f.sent();
                PR = 'https://github.com/acme/web/pull/7';
                tilesOf = function (view) { return __awaiter(_this, void 0, void 0, function () {
                    var svgs;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, view.findAll({ type: 'Svg' })];
                            case 1:
                                svgs = (_a.sent()).filter(function (svg) { return svg.props.width === 96 || svg.props.width === 104; });
                                return [2 /*return*/, svgs.flatMap(function (svg, k) { var _a, _b; return (svg.props.width === 96 ? [[String(svg.props.alt), ((_a = svgs[k + 1]) === null || _a === void 0 ? void 0 : _a.props.width) === 104 ? String((_b = svgs[k + 1]) === null || _b === void 0 ? void 0 : _b.props.alt) : '']] : []); })];
                        }
                    });
                }); };
                whereButton = function (view) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, view.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return /-code-where-/.test(String(one.key)); })
                            // A task's result, its pane opened: its repo's facts as git gives them (its tip c<n> on branch b<n>), its pull requests as gh does
                        ];
                    }
                }); }); };
                n = 0;
                result = function (place, prs, write, answer) { return __awaiter(_this, void 0, void 0, function () {
                    var top, id, _i, _a, _b, k, path, meta, _c, pane;
                    var _d;
                    var _this = this;
                    return __generator(this, function (_e) {
                        switch (_e.label) {
                            case 0:
                                n += 1;
                                top = "/r".concat(n);
                                files.set("git:top:".concat(top, "/src"), top);
                                files.set("git:top:".concat(top, "/docs"), top);
                                files.set("git:numstat:".concat(top), write.some(function (path) { return path.endsWith('.ts'); }) ? '3\t1\tsrc/app.ts\n' : '');
                                files.set("git:place:".concat(top), "sha=c".concat(n, "\nbranch=b").concat(n, "\nrepo=").concat(top, "/.git\norigin=git@github.com:acme/web.git\n").concat(place));
                                if (prs)
                                    files.set('git:prs', JSON.stringify(prs));
                                else
                                    files.delete('git:prs');
                                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: "Fix part ".concat(n), prompt: 'fix it' }))];
                            case 1:
                                _e.sent();
                                id = "a".concat(n);
                                _i = 0, _a = write.map(function (one) { return one.replace('/r?', top); }).entries();
                                _e.label = 2;
                            case 2:
                                if (!(_i < _a.length)) return [3 /*break*/, 5];
                                _b = _a[_i], k = _b[0], path = _b[1];
                                files.set(path, 'x');
                                files.set("mtime:".concat(path), NEW);
                                return [4 /*yield*/, $.tool.call({ tool: 'Write', tool_use_id: "w".concat(n, "-").concat(k), agentId: id, file_path: path, content: 'x' })];
                            case 3:
                                _e.sent();
                                _e.label = 4;
                            case 4:
                                _i++;
                                return [3 /*break*/, 2];
                            case 5: return [4 /*yield*/, $.turn.complete({ agentId: id, answer: "".concat(answer.replaceAll('/r?', top)).concat(LONG), durationMs: 1, isAborted: false, turnId: "t".concat(n), reason: 'answer' })];
                            case 6:
                                _e.sent();
                                return [4 /*yield*/, clock.advance(10)];
                            case 7:
                                _e.sent();
                                _c = String;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                                        return [2 /*return*/, (_a = __spreadArray([], files.entries(), true).find(function (_a) {
                                                var key = _a[0], text = _a[1];
                                                return key.endsWith('/meta.json') && text.includes("\"agent\": \"".concat(id, "\""));
                                            })) === null || _a === void 0 ? void 0 : _a[0]];
                                    }); }); })];
                            case 8:
                                meta = _c.apply(void 0, [_e.sent()]);
                                pane = "report-".concat(meta.split('/').at(-2));
                                _d = { meta: meta, pane: pane };
                                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: pane, props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
                            case 9: return [2 /*return*/, (_d.view = _e.sent(), _d)];
                        }
                    });
                }); };
                repos = [
                    { state: 'merged into main', place: 'live=1\npushed=1\nstatus=\n', prs: undefined, word: 'Live ↗', url: 'https://github.com/acme/web/commit/c1' },
                    { state: 'in an open pull request', place: 'pushed=1\nstatus=\n', prs: [{ state: 'OPEN', headRefOid: 'c2', url: PR }], word: 'In a pull request ↗', url: PR },
                    { state: 'its pull request merged', place: 'pushed=1\nstatus=\n', prs: [{ state: 'MERGED', headRefOid: 'c3', url: PR }], word: 'Live ↗', url: PR },
                    { state: 'pushed, gh not there', place: 'pushed=1\nstatus=\n', prs: undefined, word: 'Saved as a branch ↗', url: 'https://github.com/acme/web/tree/b4' },
                    { state: 'pushed, its pull request closed', place: 'pushed=1\nstatus=\n', prs: [{ state: 'CLOSED', headRefOid: 'c0', url: PR }], word: 'Saved as a branch ↗', url: 'https://github.com/acme/web/tree/b5' },
                    { state: 'committed, not pushed', place: 'status=\n', prs: [], word: 'On this Mac', url: undefined },
                    { state: 'pushed, the file not committed', place: 'pushed=1\nstatus=\n M src/app.ts\0', prs: [], word: 'On this Mac', url: undefined },
                ];
                _loop_2 = function (row) {
                    var view, said, _g;
                    var _h;
                    return __generator(this, function (_j) {
                        switch (_j.label) {
                            case 0: return [4 /*yield*/, result(row.place, row.prs, ['/r?/src/app.ts'], 'The fix is made.')];
                            case 1:
                                view = (_j.sent()).view;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () {
                                        var button, words;
                                        var _a;
                                        return __generator(this, function (_b) {
                                            switch (_b.label) {
                                                case 0: return [4 /*yield*/, whereButton(view)];
                                                case 1:
                                                    button = _b.sent();
                                                    return [4 /*yield*/, view.findAll({ type: 'Svg' })];
                                                case 2:
                                                    words = (_b.sent()).find(function (svg) { return svg.props.height === 20 && /^On this/.test(String(svg.props.alt)); });
                                                    return [2 /*return*/, button || words ? { key: button === null || button === void 0 ? void 0 : button.key, word: String((_a = button === null || button === void 0 ? void 0 : button.props.label) !== null && _a !== void 0 ? _a : words === null || words === void 0 ? void 0 : words.props.alt) } : undefined];
                                            }
                                        });
                                    }); })];
                            case 2:
                                said = _j.sent();
                                expect({ state: row.state, word: said === null || said === void 0 ? void 0 : said.word }).toEqual({ state: row.state, word: row.word });
                                if (!(said === null || said === void 0 ? void 0 : said.key)) return [3 /*break*/, 5];
                                return [4 /*yield*/, view.press({ key: String(said.key) })];
                            case 3:
                                _j.sent();
                                _g = expect;
                                _h = { state: row.state };
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                                        return [2 /*return*/, (_a = shown.find(function (one) { return one[1] === row.url; })) === null || _a === void 0 ? void 0 : _a[1]];
                                    }); }); })];
                            case 4:
                                _g.apply(void 0, [(_h.opened = _j.sent(), _h)]).toEqual({ state: row.state, opened: row.url });
                                _j.label = 5;
                            case 5: return [4 /*yield*/, view.unmount()];
                            case 6:
                                _j.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, repos_1 = repos;
                _f.label = 3;
            case 3:
                if (!(_i < repos_1.length)) return [3 /*break*/, 6];
                row = repos_1[_i];
                return [5 /*yield**/, _loop_2(row)];
            case 4:
                _f.sent();
                _f.label = 5;
            case 5:
                _i++;
                return [3 /*break*/, 3];
            case 6:
                things = [
                    ['Claude artifact', 'Published'],
                    ['flow', 'Saved as a branch'],
                    ['draft', 'On this Mac'],
                    ['vat-report', 'On this Mac'],
                    ['web #7', 'Pull request'],
                    ['github tag v1.2', 'Release'],
                    ['staging sign-up', 'On staging'],
                    ['acme sign-up', 'Live'],
                ];
                files.set('/Users/me/out/vat-report.pdf', 'x');
                links = "The pull request: ".concat(PR, "\nReleased: https://github.com/acme/web/releases/tag/v1.2\nDeployed to staging: https://staging.acme.com/sign-up\nLive at https://acme.com/sign-up\nPublished: https://claude.ai/public/artifacts/0f1e");
                return [4 /*yield*/, result('pushed=1\nstatus=\n?? docs/draft.png\0', [], ['/r?/docs/flow.png', '/r?/docs/draft.png'], "The flow: /r?/docs/flow.png\nThe draft: /r?/docs/draft.png\nThe report: /Users/me/out/vat-report.pdf\n".concat(links))];
            case 7:
                all = _f.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, tilesOf(all.view)];
                            case 1: return [2 /*return*/, ((_a.sent()).filter(function (_a) {
                                    var word = _a[1];
                                    return word;
                                }).length === things.length ? tilesOf(all.view) : undefined)];
                        }
                    }); }); })];
            case 8:
                _b.apply(void 0, [_f.sent()]).toEqual(things);
                return [4 /*yield*/, all.view.unmount()
                    // Kept with the result, a pull request still open is looked at again a few minutes on: merged, the result says it is live, and keeps it
                ];
            case 9:
                _f.sent();
                return [4 /*yield*/, result('pushed=1\nstatus=\n', [{ state: 'OPEN', headRefOid: "c".concat(n + 1), url: PR }], ['/r?/src/app.ts'], 'The fix is in its pull request.')];
            case 10:
                open = _f.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, whereButton(open.view)];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.label];
                        }
                    }); }); })];
            case 11:
                _c.apply(void 0, [_f.sent()]).toBe('In a pull request ↗');
                return [4 /*yield*/, open.view.unmount()];
            case 12:
                _f.sent();
                files.set('git:prs', JSON.stringify([{ state: 'MERGED', headRefOid: "c".concat(n), url: PR }]));
                return [4 /*yield*/, clock.advance(3 * 60000 + 1000)];
            case 13:
                _f.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: open.pane, props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 14:
                again = _f.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, whereButton(again)];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.label) === 'Live ↗' ? true : undefined)];
                        }
                    }); }); })];
            case 15:
                _d.apply(void 0, [_f.sent()]).toBe(true);
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b, _c, _d, _e; return __generator(this, function (_f) {
                        return [2 /*return*/, (((_e = (_d = (_c = (_b = JSON.parse((_a = files.get(open.meta)) !== null && _a !== void 0 ? _a : '{}').made) === null || _b === void 0 ? void 0 : _b.code) === null || _c === void 0 ? void 0 : _c.files) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.where) === 'live' ? true : undefined)];
                    }); }); })];
            case 16:
                _e.apply(void 0, [_f.sent()]).toBe(true);
                return [4 /*yield*/, again.unmount()];
            case 17:
                _f.sent();
                return [2 /*return*/];
        }
    });
}); });
