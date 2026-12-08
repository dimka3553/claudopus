// Results: kept, listed, opened, changed, put away and brought back, and rounds of one work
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
test('finished work leaves a result for good that asks nothing: its pictures copied, listed under Results, opened, changed from the one box above the chat by its own task, named to the chat, and its card dismissed', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, submitted, clock, copied, opened, resumed, kindTools, isWriteHeld, writeHeld, filled, _b, report, metaPath, folder, meta, bar, pane, _c, _d, _e, _f, _g, _h, _j, _k, _l, list, _m, _o, _p, _q, _r, _s, _t, id, one, heads, _u, _v, _w, _x, _y, _z, inputsOf, barLabels, _0, _1, _2, head, _3, field, moreFields, _4, _5, _6, _7, _8, _9, again, changes, _10, _11, _12, _13, _14, termed, _15, own, _16, next, _17, _18, finishedCount, cards, _19, _20, _21, _i, _22, id_1, before, _23, _24, _25, _26, _27, _28, _29, used, _30, _31, _32, _33, _34, _35, _36, _37, _38, _39, after, _40, _41, _42, _43;
    var _44;
    var _this = this;
    var _45, _46, _47, _48, _49, _50, _51, _52, _53, _54, _55, _56, _57, _58, _59, _60, _61, _62;
    return __generator(this, function (_63) {
        switch (_63.label) {
            case 0:
                _a = world(on, { sips: function (argv) { return (argv.includes('-g') ? 'pixelWidth: 160\npixelHeight: 120\n' : undefined); }, bytes: function (path) { return (path.includes('/thumbs/') ? 'AAAA' : undefined); } }), files = _a.files, submitted = _a.submitted, clock = _a.clock, copied = _a.copied, opened = _a.opened, resumed = _a.resumed, kindTools = _a.kindTools;
                isWriteHeld = false;
                on('state.set', function (_, e, next) { return __awaiter(_this, void 0, void 0, function () {
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                if (!(isWriteHeld && e.key === 'todos')) return [3 /*break*/, 2];
                                (isWriteHeld = false);
                                return [4 /*yield*/, new Promise(function (go) { return (writeHeld = go); })];
                            case 1:
                                (_a.sent());
                                _a.label = 2;
                            case 2: return [2 /*return*/, next(e)];
                        }
                    });
                }); });
                filled = [];
                on('prompt.fill', function (_, e) { return (filled.push(e.text), { isFilled: true }); });
                files.set('/private/tmp/s/scratchpad/revenue.png', 'PNG');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _63.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'how is revenue doing', wait: false, origin: composer })];
            case 2:
                _63.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Weekly revenue', prompt: 'how is revenue doing' }))
                    // A helper's answer is no report
                ];
            case 3:
                _63.sent();
                // A helper's answer is no report
                return [4 /*yield*/, $.agent.spawn({ subagentType: 'general-purpose', background: false, description: 'Count invoices', prompt: 'count', parentAgentId: 'a1' })];
            case 4:
                // A helper's answer is no report
                _63.sent();
                return [4 /*yield*/, $.turn.complete({ agentId: 'a2', answer: 'There are 12 invoices.', durationMs: 1, isAborted: false, turnId: 't0', reason: 'answer' })
                    // No kind of task has a tool that records questions for its result: a task asks on its card, before it finishes
                ];
            case 5:
                _63.sent();
                // No kind of task has a tool that records questions for its result: a task asks on its card, before it finishes
                expect(Object.keys(kindTools).filter(function (kind) { var _a; return (_a = kindTools[kind]) === null || _a === void 0 ? void 0 : _a.includes('mcp__codopus__ask'); }).length).toBeGreaterThan(0);
                expect(Object.values(kindTools).flat().filter(function (tool) { return /waits/.test(tool); })).toEqual([]);
                // and a call to the old one is no tool of the mod's: the engine's own answer comes back, and nothing is kept with the result
                _b = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__waits', tool_use_id: 'w1', items: ['Shall I send it to the team?'], agentId: 'a1' })];
            case 6:
                // and a call to the old one is no tool of the mod's: the engine's own answer comes back, and nothing is kept with the result
                _b.apply(void 0, [(_63.sent()).result]).toBe('ran');
                report = 'Revenue rose 12% this week to $4,210.\n\nThe chart: /private/tmp/s/scratchpad/revenue.png\n\nNot done:\n- Sending it to the team needs your go-ahead.\n- The refunds are not checked.\n\nShall I send it to the team?';
                return [4 /*yield*/, $.turn.complete({ agentId: 'a1', answer: report, durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })];
            case 7:
                _63.sent();
                return [4 /*yield*/, clock.advance(10)];
            case 8:
                _63.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, __spreadArray([], files.keys(), true).find(function (path) { return path.startsWith("".concat(MEMORY, "/reports/")) && path.endsWith('/meta.json'); })];
                    }); }); })];
            case 9:
                metaPath = _63.sent();
                folder = (metaPath !== null && metaPath !== void 0 ? metaPath : '').replace('/meta.json', '');
                expect(folder).toMatch(/reports\/\d{8}-\d{4}-weekly-revenue$/);
                expect(files.get("".concat(folder, "/report.md"))).toBe("".concat(report, "\n"));
                expect(copied).toEqual(["".concat(folder, "/revenue.png")]);
                meta = JSON.parse((_45 = files.get(metaPath !== null && metaPath !== void 0 ? metaPath : '')) !== null && _45 !== void 0 ? _45 : '{}');
                expect(meta.title).toBe('Weekly revenue');
                expect(meta.files).toEqual(['revenue.png']);
                // A question in its text is text: the result keeps no list of what waits
                expect(meta.waiting).toBeUndefined();
                expect(meta.question).toBeUndefined();
                expect(meta.gist).toBe('Revenue rose 12% this week to $4,210.');
                expect(meta.folder).toBe('/repo');
                expect(__spreadArray([], files.keys(), true).filter(function (path) { return path.endsWith('/meta.json'); })).toHaveLength(1);
                // A short answer with no picture is a confirmation, not a report
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Save a rule', prompt: 'save it' }))];
            case 10:
                // A short answer with no picture is a confirmation, not a report
                _63.sent();
                return [4 /*yield*/, $.turn.complete({ agentId: 'a3', answer: 'The rule is saved.', durationMs: 1, isAborted: false, turnId: 't3', reason: 'answer' })];
            case 11:
                _63.sent();
                return [4 /*yield*/, clock.advance(10)];
            case 12:
                _63.sent();
                expect(__spreadArray([], files.keys(), true).filter(function (path) { return path.endsWith('/meta.json'); })).toHaveLength(1);
                // The same report again is not kept twice
                return [4 /*yield*/, $.turn.complete({ agentId: 'a1', answer: report, durationMs: 1, isAborted: false, turnId: 't2', reason: 'answer' })];
            case 13:
                // The same report again is not kept twice
                _63.sent();
                return [4 /*yield*/, clock.advance(10)];
            case 14:
                _63.sent();
                expect(__spreadArray([], files.keys(), true).filter(function (path) { return path.endsWith('/meta.json'); })).toHaveLength(1);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 15:
                bar = _63.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))
                    // On the Codopus pane the reports are one small button, with no mark
                ];
            case 16:
                pane = _63.sent();
                // On the Codopus pane the reports are one small button, with no mark
                _c = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /^Results$/ })];
            case 17:
                // On the Codopus pane the reports are one small button, with no mark
                _c.apply(void 0, [_63.sent()]).toBeUndefined();
                _d = expect;
                return [4 /*yield*/, keyed(pane, 'reports-open')];
            case 18:
                _d.apply(void 0, [(_46 = (_63.sent())) === null || _46 === void 0 ? void 0 : _46.props.label]).toBe('Results 1');
                _e = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /^●$/ })];
            case 19:
                _e.apply(void 0, [_63.sent()]).toBeUndefined();
                // Its task is done, in green, and waits for nobody: no question from its result on the card, nothing to press for one, and the
                // header counts nothing as waiting
                _f = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: '◐ Delivered' })];
            case 20:
                // Its task is done, in green, and waits for nobody: no question from its result on the card, nothing to press for one, and the
                // header counts nothing as waiting
                _f.apply(void 0, [_63.sent()]).toBeDefined();
                _g = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /\d waiting/ })];
            case 21:
                _g.apply(void 0, [_63.sent()]).toBeUndefined();
                _h = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /^Result ready|Shall I send it to the team/ })];
            case 22:
                _h.apply(void 0, [_63.sent()]).toBeUndefined();
                _j = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Box' })];
            case 23:
                _j.apply(void 0, [(_63.sent()).filter(function (b) { return b.props.backgroundColor === '#E5A50A'; }).length]).toBe(0);
                _k = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 24:
                _k.apply(void 0, [(_63.sent()).filter(function (b) { var _a; return /^result-ask-/.test((_a = b.key) !== null && _a !== void 0 ? _a : '') || ['Yes', 'No', 'Not now', 'Answer in words'].includes(String(b.props.label)); })]).toEqual([]);
                // Pressed, it opens the list as a pane of its own; the Codopus pane stays as it was
                return [4 /*yield*/, pressed(pane, 'reports-open')];
            case 25:
                // Pressed, it opens the list as a pane of its own; the Codopus pane stays as it was
                _63.sent();
                expect(opened).toContain('reports');
                _l = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /^Results$/ })];
            case 26:
                _l.apply(void 0, [_63.sent()]).toBeUndefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'reports', props: __assign(__assign({}, LIST.props), { title: 'Reports', bodyColumns: 80 }), surface: 'desktop' }))];
            case 27:
                list = _63.sent();
                _m = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^Results$/ })];
            case 28:
                _m.apply(void 0, [(_47 = (_63.sent())) === null || _47 === void 0 ? void 0 : _47.props.bold]).toBe(true);
                _o = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^Waiting$/ })];
            case 29:
                _o.apply(void 0, [_63.sent()]).toBeUndefined();
                // One line a row: its title, when, and Archive; nothing under it, and no mark
                _p = expect;
                return [4 /*yield*/, keyed(list, "report-".concat(folder.split('/').pop()))];
            case 30:
                // One line a row: its title, when, and Archive; nothing under it, and no mark
                _p.apply(void 0, [(_48 = (_63.sent())) === null || _48 === void 0 ? void 0 : _48.props.label]).toBe('Weekly revenue');
                _q = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^\d\d:\d\d$/ })];
            case 31:
                _q.apply(void 0, [_63.sent()]).toBeDefined();
                _r = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^●$/ })];
            case 32:
                _r.apply(void 0, [_63.sent()]).toBeUndefined();
                _s = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /Revenue rose/ })];
            case 33:
                _s.apply(void 0, [_63.sent()]).toBeUndefined();
                _t = expect;
                return [4 /*yield*/, keyed(list, "archive-".concat(folder.split('/').pop()))];
            case 34:
                _t.apply(void 0, [(_49 = (_63.sent())) === null || _49 === void 0 ? void 0 : _49.props.label]).toBe('Archive');
                // A report opens as a pane of its own, named after it: what its task made, the finding, the report, how to go on from it
                return [4 /*yield*/, pressed(list, "report-".concat(folder.split('/').pop()))];
            case 35:
                // A report opens as a pane of its own, named after it: what its task made, the finding, the report, how to go on from it
                _63.sent();
                id = "report-".concat(folder.split('/').pop());
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, opened.includes(id) || undefined];
                    }); }); })];
            case 36:
                _63.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: id, props: __assign(__assign({}, LIST.props), { title: 'Weekly revenue', bodyColumns: 80 }), surface: 'desktop' }))];
            case 37:
                one = _63.sent();
                return [4 /*yield*/, one.findAll({ type: 'Text' })];
            case 38:
                heads = (_63.sent()).filter(function (text) { return text.props.bold; }).map(function (text) { return text.text; });
                // It opens with what the person asked, in their own words, kept with the result. What its task made is under that, as tiles, and
                // its picture is drawn in the result itself too, where it is seen without a press. Nothing in it waits: no part of questions,
                // and no answer to press
                // (no Summary: it said again the first lines of In full)
                expect(heads).toEqual(['Weekly revenue', 'You asked', 'Files', 'Pictures', 'In full', 'Follow-up']);
                expect(JSON.parse((_50 = files.get(metaPath !== null && metaPath !== void 0 ? metaPath : '')) !== null && _50 !== void 0 ? _50 : '{}').asked).toBe('how is revenue doing');
                _u = expect;
                return [4 /*yield*/, one.find({ type: 'Text', text: '“how is revenue doing”' })];
            case 39:
                _u.apply(void 0, [_63.sent()]).toBeDefined();
                _v = expect;
                return [4 /*yield*/, one.findAll({ type: 'Button' })];
            case 40:
                _v.apply(void 0, [(_63.sent()).filter(function (b) { var _a; return /^report-say-/.test((_a = b.key) !== null && _a !== void 0 ? _a : '') || ['Yes', 'No', 'Not now', 'Answer in words'].includes(String(b.props.label)); })]).toEqual([]);
                _w = expect;
                return [4 /*yield*/, one.findAll({ type: 'Svg' })];
            case 41:
                _w.apply(void 0, [(_63.sent()).map(function (svg) { return String(svg.props.alt); })]).toContain('revenue');
                _x = expect;
                return [4 /*yield*/, one.find({ type: 'Markdown', text: /Revenue rose 12%/ })];
            case 42:
                _x.apply(void 0, [(_51 = (_63.sent())) === null || _51 === void 0 ? void 0 : _51.props.text]).toBe("".concat(report, "\n"));
                // Its picture is shown in the pane, never handed to another app: where it cannot be drawn, its path is given as text
                _y = expect;
                return [4 /*yield*/, keyed(one, 'report-page')];
            case 43:
                // Its picture is shown in the pane, never handed to another app: where it cannot be drawn, its path is given as text
                _y.apply(void 0, [_63.sent()]).toBeUndefined();
                _z = expect;
                return [4 /*yield*/, one.find({ type: 'Text', text: "".concat(folder, "/revenue.png") })];
            case 44:
                _z.apply(void 0, [_63.sent()]).toBeUndefined();
                inputsOf = function (site) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, site.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_a.sent())];
                    }
                }); }); };
                barLabels = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, bar.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (b) { return String(b.props.label); })];
                    }
                }); }); };
                _0 = expect;
                return [4 /*yield*/, keyed(one, 'report-carry')];
            case 45:
                _0.apply(void 0, [(_52 = (_63.sent())) === null || _52 === void 0 ? void 0 : _52.props.label]).toBe('Message');
                _1 = expect;
                return [4 /*yield*/, inputsOf(one)];
            case 46:
                _1.apply(void 0, [_63.sent()]).toEqual([]);
                _2 = expect;
                return [4 /*yield*/, inputsOf(bar)];
            case 47:
                _2.apply(void 0, [_63.sent()]).toEqual([]);
                return [4 /*yield*/, pressed(one, 'report-carry')];
            case 48:
                _63.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, bar.find({ type: 'Text', text: /^↳ Message to/ })];
                    }); }); })];
            case 49:
                head = _63.sent();
                expect(head === null || head === void 0 ? void 0 : head.text).toBe('↳ Message to “Weekly revenue”');
                return [4 /*yield*/, inputsOf(bar)];
            case 50:
                _3 = _63.sent(), field = _3[0], moreFields = _3.slice(1);
                expect(moreFields).toEqual([]);
                expect(field === null || field === void 0 ? void 0 : field.props.placeholder).toBe('Type your message');
                _4 = expect;
                return [4 /*yield*/, bar.find({ type: 'Text', text: /^Enter sends/ })];
            case 51:
                _4.apply(void 0, [_63.sent()]).toBeUndefined();
                _5 = expect;
                return [4 /*yield*/, barLabels()];
            case 52:
                _5.apply(void 0, [(_63.sent()).filter(function (label) { return label === 'Send' || label === 'Close'; })]).toEqual(['Send', 'Close']);
                _6 = expect;
                return [4 /*yield*/, inputsOf(one)];
            case 53:
                _6.apply(void 0, [_63.sent()]).toEqual([]);
                // (the button that opened it closes it again; opened once more, it is there as before)
                _7 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, keyed(one, 'report-carry')];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.label) === 'Close' ? true : undefined)];
                        }
                    }); }); })];
            case 54:
                // (the button that opened it closes it again; opened once more, it is there as before)
                _7.apply(void 0, [_63.sent()]).toBe(true);
                return [4 /*yield*/, pressed(one, 'report-carry')];
            case 55:
                _63.sent();
                _8 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, inputsOf(bar)];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? undefined : true)];
                        }
                    }); }); })];
            case 56:
                _8.apply(void 0, [_63.sent()]).toBe(true);
                _9 = expect;
                return [4 /*yield*/, bar.find({ type: 'Text', text: /^↳ Message to/ })];
            case 57:
                _9.apply(void 0, [_63.sent()]).toBeUndefined();
                return [4 /*yield*/, pressed(one, 'report-carry')];
            case 58:
                _63.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, inputsOf(bar)];
                            case 1: return [2 /*return*/, (_a.sent())[0]];
                        }
                    }); }); })
                    // What is sent from it goes to the result's own task, whose card is still there to carry on from: it is started again with the
                    // person's words from the press's own hook (the clock has not moved), the chat is asked nothing, and the box goes
                ];
            case 59:
                again = _63.sent();
                changes = function () { return resumed.filter(function (line) { return line.startsWith('a1: ') && line.includes('wrote to you from the card'); }); };
                return [4 /*yield*/, bar.input({ key: (_53 = again === null || again === void 0 ? void 0 : again.key) !== null && _53 !== void 0 ? _53 : '', text: 'send it to the team' })];
            case 60:
                _63.sent();
                _10 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, changes()[0]];
                    }); }); })];
            case 61:
                _10.apply(void 0, [_63.sent()]).toContain('in their own words: send it to the team\n');
                expect(changes()).toHaveLength(1);
                expect(submitted).toEqual([]);
                _11 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, inputsOf(bar)];
                            case 1: return [2 /*return*/, ((_a.sent()).length ? undefined : true)];
                        }
                    }); }); })];
            case 62:
                _11.apply(void 0, [_63.sent()]).toBe(true);
                // Its card is at work again at once, with Stop, and nothing waits
                _12 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, pane.find({ type: 'Button', key: 'stop-a1' })];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 63:
                // Its card is at work again at once, with Stop, and nothing waits
                _12.apply(void 0, [_63.sent()]).toBeDefined();
                _13 = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /\d waiting/ })];
            case 64:
                _13.apply(void 0, [_63.sent()]).toBeUndefined();
                return [4 /*yield*/, $.turn.complete({ agentId: 'a1', answer: report, durationMs: 1, isAborted: false, turnId: 't4', reason: 'answer' })];
            case 65:
                _63.sent();
                return [4 /*yield*/, clock.advance(10)];
            case 66:
                _63.sent();
                _14 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, keyed(one, 'report-carry')];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.label) === 'Message' ? true : undefined)];
                        }
                    }); }); })];
            case 67:
                _14.apply(void 0, [_63.sent()]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: id, props: __assign(__assign({}, LIST.props), { title: 'Weekly revenue', bodyColumns: 80 }), surface: 'terminal' }))];
            case 68:
                termed = _63.sent();
                _15 = expect;
                return [4 /*yield*/, keyed(termed, 'report-carry')];
            case 69:
                _15.apply(void 0, [_63.sent()]).toBeUndefined();
                return [4 /*yield*/, inputsOf(termed)];
            case 70:
                own = (_63.sent()).filter(function (input) { var _a; return /^report-carry-reply-/.test((_a = input.key) !== null && _a !== void 0 ? _a : ''); });
                expect(own.map(function (input) { return input.props.placeholder; })).toEqual(['Type your message']);
                return [4 /*yield*/, termed.input({ key: (_55 = (_54 = own[0]) === null || _54 === void 0 ? void 0 : _54.key) !== null && _55 !== void 0 ? _55 : '', text: 'check the refunds' })];
            case 71:
                _63.sent();
                _16 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, changes()[1]];
                    }); }); })];
            case 72:
                _16.apply(void 0, [_63.sent()]).toContain('in their own words: check the refunds\n');
                return [4 /*yield*/, termed.unmount()];
            case 73:
                _63.sent();
                return [4 /*yield*/, $.turn.complete({ agentId: 'a1', answer: report, durationMs: 1, isAborted: false, turnId: 't4b', reason: 'answer' })];
            case 74:
                _63.sent();
                return [4 /*yield*/, clock.advance(10)];
            case 75:
                _63.sent();
                expect(submitted).toEqual([]);
                expect(filled).toEqual([]);
                expect(__spreadArray([], files.keys(), true).filter(function (path) { return path.endsWith('/meta.json'); })).toHaveLength(1);
                return [4 /*yield*/, bar.unmount()
                    // The chat is told of the reports with each message, and reads one itself to answer from it
                ];
            case 76:
                _63.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'what was revenue again', wait: false, origin: composer })];
            case 77:
                next = _63.sent();
                expect((_56 = next.context) === null || _56 === void 0 ? void 0 : _56.join('\n')).toContain('Results saved');
                expect((_57 = next.context) === null || _57 === void 0 ? void 0 : _57.join('\n')).toContain("".concat(folder, "/report.md"));
                expect((_58 = next.context) === null || _58 === void 0 ? void 0 : _58.join('\n')).not.toContain('waiting on');
                _17 = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'Read', tool_use_id: 'r1', file_path: "".concat(folder, "/report.md") })];
            case 78:
                _17.apply(void 0, [(_63.sent()).deny]).toBeUndefined();
                _18 = expect;
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'r2', command: "cat ".concat(folder, "/report.md") })];
            case 79:
                _18.apply(void 0, [(_63.sent()).deny]).toContain('Start a fresh agent');
                finishedCount = function () { return doneCount(cards); };
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Pick an opening', prompt: 'pick an opening' }))];
            case 80:
                _63.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k4', agentId: 'a4', text: 'Which opening should go out?', choices: ['A', 'B', 'C'] })
                    // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                ];
            case 81:
                _63.sent();
                // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h4', agentId: 'a4', message: 'Three openings are cut, A, B and C. Nothing is posted until one is picked.' })];
            case 82:
                // (it hands in its result with the question still open: that, not its turn's end, ends a task)
                _63.sent();
                return [4 /*yield*/, $.turn.complete({ agentId: 'a4', answer: '', durationMs: 1, isAborted: false, turnId: 't5', reason: 'answer' })];
            case 83:
                _63.sent();
                return [4 /*yield*/, clock.advance(3000)];
            case 84:
                _63.sent();
                return [4 /*yield*/, pane.unmount()];
            case 85:
                _63.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 86:
                cards = _63.sent();
                _19 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, cards.find({ type: 'Text', text: 'Which opening should go out?' })];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 87:
                _19.apply(void 0, [(_59 = (_63.sent())) === null || _59 === void 0 ? void 0 : _59.props.color]).toBe('#E5A50A');
                _20 = expect;
                return [4 /*yield*/, cards.find({ type: 'Text', text: /^1 .*waiting/ })];
            case 88:
                _20.apply(void 0, [_63.sent()]).toBeDefined();
                // (the two that ended before it stay up, with nothing under Done, until each is dismissed)
                _21 = expect;
                return [4 /*yield*/, finishedCount()];
            case 89:
                // (the two that ended before it stay up, with nothing under Done, until each is dismissed)
                _21.apply(void 0, [_63.sent()]).toBe(0);
                _i = 0, _22 = ['a1', 'a3'];
                _63.label = 90;
            case 90:
                if (!(_i < _22.length)) return [3 /*break*/, 93];
                id_1 = _22[_i];
                return [4 /*yield*/, pressed(cards, "dismiss-".concat(id_1))];
            case 91:
                _63.sent();
                _63.label = 92;
            case 92:
                _i++;
                return [3 /*break*/, 90];
            case 93: return [4 /*yield*/, clock.advance(2100)];
            case 94:
                _63.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, finishedCount()];
                            case 1: return [2 /*return*/, ((_a.sent()) === 2 ? true : undefined)];
                        }
                    }); }); })];
            case 95:
                _63.sent();
                return [4 /*yield*/, finishedCount()];
            case 96:
                before = _63.sent();
                expect(before).toBe(2);
                _23 = expect;
                return [4 /*yield*/, keyed(cards, 'dismiss-a4')];
            case 97:
                _23.apply(void 0, [(_60 = (_63.sent())) === null || _60 === void 0 ? void 0 : _60.props.label]).toBe('Dismiss');
                return [4 /*yield*/, pressed(cards, 'dismiss-a4')];
            case 98:
                _63.sent();
                return [4 /*yield*/, clock.advance(2100)];
            case 99:
                _63.sent();
                _24 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, cards.find({ type: 'Text', text: 'Which opening should go out?' })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 100:
                _24.apply(void 0, [_63.sent()]).toBe(true);
                _25 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, finishedCount()];
                            case 1: return [2 /*return*/, ((_a.sent()) === before + 1 ? true : undefined)];
                        }
                    }); }); })];
            case 101:
                _25.apply(void 0, [_63.sent()]).toBe(true);
                _26 = expect;
                return [4 /*yield*/, cards.find({ type: 'Text', text: /\d waiting/ })];
            case 102:
                _26.apply(void 0, [_63.sent()]).toBeUndefined();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Save another rule', prompt: 'save it' }))];
            case 103:
                _63.sent();
                return [4 /*yield*/, $.turn.complete({ agentId: 'a5', answer: 'The rule is saved.', durationMs: 1, isAborted: false, turnId: 't6', reason: 'answer' })];
            case 104:
                _63.sent();
                _27 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, cards.find({ type: 'Text', text: '◐ Delivered' })];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 105:
                _27.apply(void 0, [_63.sent()]).toBeDefined();
                return [4 /*yield*/, pressed(cards, 'dismiss-a5')];
            case 106:
                _63.sent();
                return [4 /*yield*/, clock.advance(2100)];
            case 107:
                _63.sent();
                _28 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, cards.find({ type: 'Text', text: '◐ Delivered' })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 108:
                _28.apply(void 0, [_63.sent()]).toBe(true);
                _29 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, finishedCount()];
                            case 1: return [2 /*return*/, ((_a.sent()) === before + 2 ? true : undefined)];
                        }
                    }); }); })];
            case 109:
                _29.apply(void 0, [_63.sent()]).toBe(true);
                // And while the person uses the panel scrolled down, where the drawing on screen is kept while they move: the card dismissed is
                // under Done in the drawing right after the press, not once they have left the panel alone (18 Nov, the person: "when I
                // click this, the message should go below the finished")
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Save a third rule', prompt: 'save it' }))];
            case 110:
                // And while the person uses the panel scrolled down, where the drawing on screen is kept while they move: the card dismissed is
                // under Done in the drawing right after the press, not once they have left the panel alone (18 Nov, the person: "when I
                // click this, the message should go below the finished")
                _63.sent();
                return [4 /*yield*/, $.turn.complete({ agentId: 'a6', answer: 'The third rule is saved.', durationMs: 1, isAborted: false, turnId: 't7', reason: 'answer' })];
            case 111:
                _63.sent();
                return [4 /*yield*/, cards.unmount()];
            case 112:
                _63.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80, scroll: { offset: 20, bodyRows: 50 } }), surface: 'desktop' }))];
            case 113:
                used = _63.sent();
                return [4 /*yield*/, $.ui.scroll({ component: 'Pane', requestId: LIST.requestId, offset: 20, by: 1, bodyRows: 50, contentRows: 140, origin: { kind: 'person' } }).catch(function () { return undefined; })];
            case 114:
                _63.sent();
                _30 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, keyed(used, 'dismiss-a6')];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 115:
                _30.apply(void 0, [_63.sent()]).toBeDefined();
                // (the press's write of the cards is slow, as in the app under load: the app draws the panel again before it lands)
                isWriteHeld = true;
                _32 = (_31 = used).press;
                _44 = {};
                _33 = String;
                return [4 /*yield*/, keyed(used, 'dismiss-a6')];
            case 116: return [4 /*yield*/, _32.apply(_31, [(_44.key = _33.apply(void 0, [(_61 = (_63.sent())) === null || _61 === void 0 ? void 0 : _61.key]), _44)])];
            case 117:
                _63.sent();
                return [4 /*yield*/, used.findAll({ type: 'Text' })
                    // (drawn at once as marked done: green where it stood, its presses gone)
                ];
            case 118:
                _63.sent();
                // (drawn at once as marked done: green where it stood, its presses gone)
                _34 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, used.find({ type: 'Text', text: '✓ Done' })];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 119:
                // (drawn at once as marked done: green where it stood, its presses gone)
                _34.apply(void 0, [(_62 = (_63.sent())) === null || _62 === void 0 ? void 0 : _62.props.color]).toBe('success');
                _35 = expect;
                return [4 /*yield*/, keyed(used, 'dismiss-a6')];
            case 120:
                _35.apply(void 0, [_63.sent()]).toBeUndefined();
                writeHeld === null || writeHeld === void 0 ? void 0 : writeHeld();
                // (green where it stood for its two seconds, then under Done, in the drawing kept while they use the panel too)
                return [4 /*yield*/, clock.advance(2200)];
            case 121:
                // (green where it stood for its two seconds, then under Done, in the drawing kept while they use the panel too)
                _63.sent();
                _36 = expect;
                return [4 /*yield*/, keyed(used, 'dismiss-a6')];
            case 122:
                _36.apply(void 0, [_63.sent()]).toBeUndefined();
                _37 = expect;
                return [4 /*yield*/, used.find({ type: 'Text', text: '✓ Done' })];
            case 123:
                _38 = [_63.sent()];
                return [4 /*yield*/, used.find({ type: 'Text', text: /Save a third rule/ })];
            case 124:
                _37.apply(void 0, [_38.concat([_63.sent()])]).toEqual([undefined, undefined]);
                _39 = expect;
                return [4 /*yield*/, doneCount(used)];
            case 125:
                _39.apply(void 0, [_63.sent()]).toBe(before + 3);
                return [4 /*yield*/, used.unmount()
                    // A redraw later, and a reload of the cards: all still under Done, nothing back at the top
                ];
            case 126:
                _63.sent();
                // A redraw later, and a reload of the cards: all still under Done, nothing back at the top
                return [4 /*yield*/, clock.advance(30000)];
            case 127:
                // A redraw later, and a reload of the cards: all still under Done, nothing back at the top
                _63.sent();
                return [4 /*yield*/, $.session.start(start)];
            case 128:
                _63.sent();
                return [4 /*yield*/, clock.advance(30000)];
            case 129:
                _63.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 130:
                after = _63.sent();
                _40 = expect;
                return [4 /*yield*/, after.find({ type: 'Text', text: /^Result ready/ })];
            case 131:
                _40.apply(void 0, [_63.sent()]).toBeUndefined();
                _41 = expect;
                return [4 /*yield*/, after.find({ type: 'Text', text: /\d waiting/ })];
            case 132:
                _41.apply(void 0, [_63.sent()]).toBeUndefined();
                _42 = expect;
                return [4 /*yield*/, doneCount(after)];
            case 133:
                _42.apply(void 0, [_63.sent()]).toBe(before + 3);
                _43 = expect;
                return [4 /*yield*/, after.findAll({ type: 'Button' })];
            case 134:
                _43.apply(void 0, [(_63.sent()).some(function (b) { var _a; return /^dismiss-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); })]).toBe(false);
                return [2 /*return*/];
        }
    });
}); });
// On Windows a result names its files as Windows writes them (C:\Users\sam\...), with forward slashes, or as Git's bash does
// (/c/tmp/...): each is found, its picture copied beside the result and shown with it, kept with forward slashes
test('on a Windows PC a result that names its pictures by Windows paths and by Git bash paths keeps a copy of each and shows them', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, copied, clock, NEW, _i, _b, path, report, metaPath, folder, meta;
    var _this = this;
    var _c, _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                _a = world(on, { windows: true }), files = _a.files, copied = _a.copied, clock = _a.clock;
                NEW = '9999999999999';
                for (_i = 0, _b = ['C:/Users/sam/Pictures/Revenue charts/chart.png', 'C:/tmp/claude-0/C--Users-sam-repo/s1/scratchpad/shot.png', 'C:/Users/sam/out/table.png']; _i < _b.length; _i++) {
                    path = _b[_i];
                    (files.set(path, 'PNG'), files.set("mtime:".concat(path), NEW));
                }
                return [4 /*yield*/, $.session.start(__assign(__assign({}, start), { cwd: 'C:\\Users\\sam\\repo' }))];
            case 1:
                _f.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'how is revenue doing', wait: false, origin: composer })];
            case 2:
                _f.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Weekly revenue', prompt: 'how is revenue doing' }))];
            case 3:
                _f.sent();
                report = 'Revenue rose 12% this week to $4,210.\n\nThe chart:\nC:\\Users\\sam\\Pictures\\Revenue charts\\chart.png\n\nThe screenshot: /c/tmp/claude-0/C--Users-sam-repo/s1/scratchpad/shot.png, and the table at `C:/Users/sam/out/table.png`.';
                return [4 /*yield*/, $.turn.complete({ agentId: 'a1', answer: report, durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })];
            case 4:
                _f.sent();
                return [4 /*yield*/, clock.advance(10)];
            case 5:
                _f.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, __spreadArray([], files.keys(), true).find(function (path) { return path.startsWith('C:/Users/sam/.claude/codopus/reports/') && path.endsWith('/meta.json'); })];
                    }); }); })];
            case 6:
                metaPath = _f.sent();
                folder = (metaPath !== null && metaPath !== void 0 ? metaPath : '').replace('/meta.json', '');
                meta = JSON.parse((_c = files.get(metaPath !== null && metaPath !== void 0 ? metaPath : '')) !== null && _c !== void 0 ? _c : '{}');
                expect(meta.files).toEqual(['chart.png', 'shot.png', 'table.png']);
                expect(copied).toEqual(["".concat(folder, "/chart.png"), "".concat(folder, "/shot.png"), "".concat(folder, "/table.png")]);
                expect(((_e = (_d = meta.made) === null || _d === void 0 ? void 0 : _d.made) !== null && _e !== void 0 ? _e : []).map(function (one) { return one.path; })).toEqual(['C:/Users/sam/Pictures/Revenue charts/chart.png', 'C:/tmp/claude-0/C--Users-sam-repo/s1/scratchpad/shot.png', 'C:/Users/sam/out/table.png']);
                expect(meta.folder).toBe('C:/Users/sam/repo');
                return [2 /*return*/];
        }
    });
}); });
test('work started from a report keeps its own report linked to it, beside the older one on the same subject', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, opened, old, metas, fresh, _b, _c, _d, _, e_1_1, list, rows, _e, _f, _g, _h, newest, id, one, kin;
    var _this = this;
    var _j, e_1, _k, _l;
    var _m, _o, _p, _q;
    return __generator(this, function (_r) {
        switch (_r.label) {
            case 0:
                _a = world(on), files = _a.files, clock = _a.clock, opened = _a.opened;
                old = { id: '20261101-0900-revenue', title: 'Revenue', subject: 'Revenue', at: 1600000000000, chat: 'c', chatId: 'c', folder: '/repo', gist: 'Revenue was flat.', files: [], agent: '' };
                files.set("".concat(MEMORY, "/reports/").concat(old.id, "/meta.json"), JSON.stringify(old));
                files.set("".concat(MEMORY, "/reports/").concat(old.id, "/report.md"), 'Revenue was flat.\n');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _r.sent();
                return [4 /*yield*/, $.prompt.submit({ text: "Carry on from the report \"Revenue\", ".concat(MEMORY, "/reports/").concat(old.id, "/report.md: look again"), wait: false, origin: composer })];
            case 2:
                _r.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Revenue again', prompt: 'look again' }))];
            case 3:
                _r.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__update', tool_use_id: 'u1', name: 'Revenue', repo: '/shop', agentId: 'a1' })];
            case 4:
                _r.sent();
                return [4 /*yield*/, $.turn.complete({ agentId: 'a1', answer: "Revenue rose 5% since the last look.\n\n".concat('Each week is in the table. '.repeat(30)), durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })];
            case 5:
                _r.sent();
                return [4 /*yield*/, clock.advance(10)];
            case 6:
                _r.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () {
                        var all;
                        return __generator(this, function (_a) {
                            all = __spreadArray([], files.keys(), true).filter(function (path) { return path.endsWith('/meta.json'); });
                            return [2 /*return*/, all.length === 2 ? all : undefined];
                        });
                    }); })];
            case 7:
                metas = _r.sent();
                fresh = JSON.parse((_o = files.get((_m = (metas !== null && metas !== void 0 ? metas : []).find(function (path) { return !path.includes(old.id); })) !== null && _m !== void 0 ? _m : '')) !== null && _o !== void 0 ? _o : '{}');
                expect(fresh.from).toBe(old.id);
                expect(fresh.subject).toBe('Revenue');
                // Filed under the subject's own folder, not the chat's
                expect(fresh.folder).toBe('/shop');
                expect(fresh.question).toBeUndefined();
                // The older one is kept as it was
                expect(files.get("".concat(MEMORY, "/reports/").concat(old.id, "/report.md"))).toBe('Revenue was flat.\n');
                // The same work reporting again, and the report it started from, are one row: the newest (the person's words start it again:
                // a task that is done reports again only from a run of its own)
                return [4 /*yield*/, $.tool.call({ tool: 'SendMessage', tool_use_id: 's1', to: 'a1', message: 'Sam: “count the refunds too”' })];
            case 8:
                // The same work reporting again, and the report it started from, are one row: the newest (the person's words start it again:
                // a task that is done reports again only from a run of its own)
                _r.sent();
                _r.label = 9;
            case 9:
                _r.trys.push([9, 14, 15, 20]);
                _b = true, _c = __asyncValues($.turn.step({ turnId: 't2', index: 0, model: 'claude-opus-5-5', messageCount: 2, agentId: 'a1' }));
                _r.label = 10;
            case 10: return [4 /*yield*/, _c.next()];
            case 11:
                if (!(_d = _r.sent(), _j = _d.done, !_j)) return [3 /*break*/, 13];
                _l = _d.value;
                _b = false;
                _ = _l;
                void _;
                _r.label = 12;
            case 12:
                _b = true;
                return [3 /*break*/, 10];
            case 13: return [3 /*break*/, 20];
            case 14:
                e_1_1 = _r.sent();
                e_1 = { error: e_1_1 };
                return [3 /*break*/, 20];
            case 15:
                _r.trys.push([15, , 18, 19]);
                if (!(!_b && !_j && (_k = _c.return))) return [3 /*break*/, 17];
                return [4 /*yield*/, _k.call(_c)];
            case 16:
                _r.sent();
                _r.label = 17;
            case 17: return [3 /*break*/, 19];
            case 18:
                if (e_1) throw e_1.error;
                return [7 /*endfinally*/];
            case 19: return [7 /*endfinally*/];
            case 20: return [4 /*yield*/, $.turn.complete({ agentId: 'a1', answer: "Revenue rose 6% once the refunds are counted.\n\n".concat('Refunds are in the table. '.repeat(30)), durationMs: 1, isAborted: false, turnId: 't2', reason: 'answer' })];
            case 21:
                _r.sent();
                return [4 /*yield*/, clock.advance(70000)];
            case 22:
                _r.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (__spreadArray([], files.keys(), true).filter(function (path) { return path.endsWith('/meta.json'); }).length === 3 ? true : undefined)];
                    }); }); })];
            case 23:
                _r.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'reports', props: __assign(__assign({}, LIST.props), { title: 'Reports', bodyColumns: 80 }), surface: 'desktop' }))];
            case 24:
                list = _r.sent();
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 25:
                rows = (_r.sent()).filter(function (one) { var _a; return /^report-\d{8}/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); });
                expect(rows.map(function (one) { return one.props.label; })).toEqual(['Revenue again']);
                _e = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^Results$/ })];
            case 26:
                _e.apply(void 0, [(_p = (_r.sent())) === null || _p === void 0 ? void 0 : _p.props.bold]).toBe(true);
                _f = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^1$/ })];
            case 27:
                _f.apply(void 0, [_r.sent()]).toBeDefined();
                // No subject heading, no line under the row, no fold of rounds in the list
                _g = expect;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 28:
                // No subject heading, no line under the row, no fold of rounds in the list
                _g.apply(void 0, [(_r.sent()).filter(function (text) { return text.text === 'Revenue' || /Revenue rose/.test(text.text); })]).toHaveLength(0);
                _h = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 29:
                _h.apply(void 0, [(_r.sent()).some(function (one) { var _a; return /^rounds-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })]).toBe(false);
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 30:
                newest = (_r.sent()).filter(function (one) { var _a; return /^report-\d{8}/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })[0];
                return [4 /*yield*/, list.press({ key: (_q = newest === null || newest === void 0 ? void 0 : newest.key) !== null && _q !== void 0 ? _q : '' })];
            case 31:
                _r.sent();
                id = "report-".concat(String(newest === null || newest === void 0 ? void 0 : newest.key).replace(/^report-/, '').replace(/-\d+$/, ''));
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, opened.includes(id) || undefined];
                    }); }); })];
            case 32:
                _r.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: id, props: __assign(__assign({}, LIST.props), { title: 'Revenue again', bodyColumns: 80 }), surface: 'desktop' }))];
            case 33:
                one = _r.sent();
                return [4 /*yield*/, one.findAll({ type: 'Button' })];
            case 34:
                kin = (_r.sent()).map(function (button) { return String(button.props.label); });
                expect(kin.some(function (label) { return label.includes('Revenue · this result came from it'); })).toBe(true);
                expect(kin.some(function (label) { return label.includes('Revenue again · earlier result'); })).toBe(true);
                return [2 /*return*/];
        }
    });
}); });
test('a report opened when three are open closes the one opened longest ago', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, opened, closed, r, list;
    var _this = this;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = world(on, { panes: ['codopus', 'report-a', 'reports', 'report-b', 'report-c'] }), files = _a.files, opened = _a.opened, closed = _a.closed;
                r = { id: 'd', title: 'Fourth', subject: 'Fourth', at: 1600000000000, chat: 'c', chatId: 'c', folder: '/repo', gist: 'It was found.', files: [], agent: '' };
                files.set("".concat(MEMORY, "/reports/d/meta.json"), JSON.stringify(r));
                files.set("".concat(MEMORY, "/reports/d/report.md"), 'It was found.\n');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _b.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'reports', props: __assign(__assign({}, LIST.props), { title: 'Reports', bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                list = _b.sent();
                return [4 /*yield*/, pressed(list, 'report-d')];
            case 3:
                _b.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, opened.includes('report-d') || undefined];
                    }); }); })];
            case 4:
                _b.sent();
                expect(closed.filter(function (id) { return id.startsWith('report-'); })).toEqual(['report-a']);
                return [2 /*return*/];
        }
    });
}); });
test('a result saved earlier that lists questions shows them as plain text under Questions it left, with nothing to press; the list has no group of what waits, the chat is told of no question, and a change asked of it goes as the person\'s message', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, submitted, resumed, filled, base, reps, _i, reps_1, r, pane, _b, _c, list, _d, _e, _f, cases, bar, _g, cases_1, one, tab_1, texts, _h, _j, tab, _k, field, _l, told;
    var _this = this;
    var _m, _o, _p, _q, _r;
    return __generator(this, function (_s) {
        switch (_s.label) {
            case 0:
                _a = world(on), files = _a.files, submitted = _a.submitted, resumed = _a.resumed;
                filled = [];
                on('prompt.fill', function (_, e) { return (filled.push(e.text), { isFilled: true }); });
                base = { subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [], agent: '' };
                reps = [
                    __assign(__assign({}, base), { id: 'old', title: 'Old', at: 1600000000000, gist: 'Old one.', question: 'Ship the old one?' }),
                    __assign(__assign({}, base), { id: 'two', title: 'Two', at: 1600000100000, gist: 'Two things.', waiting: [{ text: 'Delete the folder?', answer: 'No' }, { text: 'Make it public?', choices: ['Public', 'Private'] }] }),
                    __assign(__assign({}, base), { id: 'ends', title: 'Ends', at: 1600000200000, gist: 'Ends asking.' }),
                ];
                for (_i = 0, reps_1 = reps; _i < reps_1.length; _i++) {
                    r = reps_1[_i];
                    files.set("".concat(MEMORY, "/reports/").concat(r.id, "/meta.json"), JSON.stringify(r));
                    files.set("".concat(MEMORY, "/reports/").concat(r.id, "/report.md"), "".concat(r.gist, "\n\nShall I go on?\n"));
                }
                return [4 /*yield*/, $.session.start(start)
                    // The panel counts none of them as waiting
                ];
            case 1:
                _s.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                pane = _s.sent();
                _b = expect;
                return [4 /*yield*/, keyed(pane, 'reports-open')];
            case 3:
                _b.apply(void 0, [(_m = (_s.sent())) === null || _m === void 0 ? void 0 : _m.props.label]).toBe('Results 3');
                _c = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /\d waiting/ })];
            case 4:
                _c.apply(void 0, [_s.sent()]).toBeUndefined();
                return [4 /*yield*/, pane.unmount()
                    // The list is newest first, whatever a result lists
                ];
            case 5:
                _s.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'reports', props: __assign(__assign({}, LIST.props), { title: 'Reports', bodyColumns: 80 }), surface: 'desktop' }))];
            case 6:
                list = _s.sent();
                _d = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^3$/ })];
            case 7:
                _d.apply(void 0, [_s.sent()]).toBeDefined();
                _e = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^Waiting$/ })];
            case 8:
                _e.apply(void 0, [_s.sent()]).toBeUndefined();
                _f = expect;
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 9:
                _f.apply(void 0, [(_s.sent()).filter(function (one) { var _a; return /^report-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); }).map(function (one) { return one.props.label; })]).toEqual(['Ends', 'Two', 'Old']);
                cases = [
                    { id: 'old', heads: ['Old', 'Questions it left', 'In full', 'Follow-up'], left: ['Ship the old one?'] },
                    { id: 'two', heads: ['Two', 'Questions it left', 'In full', 'Follow-up'], left: ['Delete the folder?', 'Make it public?'] },
                    { id: 'ends', heads: ['Ends', 'In full', 'Follow-up'], left: [] },
                ];
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 10:
                bar = _s.sent();
                _g = 0, cases_1 = cases;
                _s.label = 11;
            case 11:
                if (!(_g < cases_1.length)) return [3 /*break*/, 17];
                one = cases_1[_g];
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: "report-".concat(one.id), props: __assign(__assign({}, LIST.props), { title: one.id, bodyColumns: 80 }), surface: 'desktop' }))];
            case 12:
                tab_1 = _s.sent();
                return [4 /*yield*/, tab_1.findAll({ type: 'Text' })];
            case 13:
                texts = _s.sent();
                expect([one.id, texts.filter(function (text) { return text.props.bold; }).map(function (text) { return text.text; })]).toEqual([one.id, one.heads]);
                expect([one.id, texts.filter(function (text) { return /\?$/.test(String(text.text)); }).map(function (text) { return [text.text, text.props.dimColor, text.props.color]; })]).toEqual([one.id, one.left.map(function (text) { return [text, true, undefined]; })]);
                _h = expect;
                _j = [one.id];
                return [4 /*yield*/, tab_1.findAll({ type: 'Button' })];
            case 14:
                _h.apply(void 0, [_j.concat([(_s.sent()).map(function (button) { return String(button.props.label); }).filter(function (label) { return !/ · /.test(label); })])]).toEqual([one.id, ['Archive', 'Message']]);
                return [4 /*yield*/, tab_1.unmount()];
            case 15:
                _s.sent();
                _s.label = 16;
            case 16:
                _g++;
                return [3 /*break*/, 11];
            case 17: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'report-old', props: __assign(__assign({}, LIST.props), { title: 'Old', bodyColumns: 80 }), surface: 'desktop' }))];
            case 18:
                tab = _s.sent();
                return [4 /*yield*/, pressed(tab, 'report-carry')];
            case 19:
                _s.sent();
                _k = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, bar.find({ type: 'Text', text: /^↳ Message to/ })];
                    }); }); })];
            case 20:
                _k.apply(void 0, [(_o = (_s.sent())) === null || _o === void 0 ? void 0 : _o.text]).toBe('↳ Message to “Old”');
                return [4 /*yield*/, bar.findAll({ type: 'Input' })];
            case 21:
                field = (_s.sent())[0];
                return [4 /*yield*/, bar.input({ key: (_p = field === null || field === void 0 ? void 0 : field.key) !== null && _p !== void 0 ? _p : '', text: 'ship it after all' })];
            case 22:
                _s.sent();
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, prompts.find(function (text) { return text.includes('wrote in the panel on a result whose task has ended.'); })];
                    }); }); })];
            case 23:
                _l.apply(void 0, [_s.sent()]).toMatch(new RegExp("wrote in the panel on a result whose task has ended\\. Continue from the result \"Old\" \\(13 Sep 2020, \\d\\d:26\\), ".concat(MEMORY, "/reports/old/report\\.md: ship it after all")));
                expect(submitted).toEqual([]);
                expect(resumed).toEqual([]);
                expect(filled).toEqual([]);
                return [4 /*yield*/, tab.unmount()];
            case 24:
                _s.sent();
                return [4 /*yield*/, bar.unmount()];
            case 25:
                _s.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'what waits', wait: false, origin: composer })];
            case 26:
                told = (_r = (_q = (_s.sent()).context) === null || _q === void 0 ? void 0 : _q.join('\n')) !== null && _r !== void 0 ? _r : '';
                expect(told).toContain('reports/old/report.md');
                expect(told).not.toContain('waiting on');
                expect(told).not.toContain('Ship the old one?');
                expect(told).not.toContain('Make it public?');
                expect(told).not.toContain('Shall I go on?');
                return [2 /*return*/];
        }
    });
}); });
test('a result archived with one press leaves the list, its tab, the count and the note, keeps its text, and comes back from the folded Archived row', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, closed, base, reps, _i, reps_2, r, pane, list, _b, tab, _c, _d, _e, _f, _g, told, _h, _j, _k, _l, _m, _o, old, _p, _q, d, later, _r;
    var _this = this;
    var _s, _t, _u, _v, _w, _x, _y, _z, _0;
    return __generator(this, function (_1) {
        switch (_1.label) {
            case 0:
                _a = world(on, { panes: ['codopus', 'reports', 'report-b'] }), files = _a.files, closed = _a.closed;
                base = { subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [] };
                reps = [
                    __assign(__assign({}, base), { id: 'a0', title: 'Revenue', at: 1600000000000, gist: 'Revenue was flat.', agent: 'w1' }),
                    __assign(__assign({}, base), { id: 'a1', title: 'Revenue', at: 1600000100000, gist: 'Revenue rose.', agent: 'w1' }),
                    __assign(__assign({}, base), { id: 'b', title: 'Bots', subject: 'Bots', at: 1600000200000, gist: 'A bot wave.', agent: '', waiting: [{ text: 'Block them?' }] }),
                    __assign(__assign({}, base), { id: 'c', title: 'Kept', subject: 'Kept', at: 1600000300000, gist: 'Still here.', agent: '' }),
                ];
                for (_i = 0, reps_2 = reps; _i < reps_2.length; _i++) {
                    r = reps_2[_i];
                    files.set("".concat(MEMORY, "/reports/").concat(r.id, "/meta.json"), JSON.stringify(r));
                    files.set("".concat(MEMORY, "/reports/").concat(r.id, "/report.md"), "".concat(r.gist, "\n"));
                }
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _1.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 2:
                pane = _1.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'reports', props: __assign(__assign({}, LIST.props), { title: 'Reports', bodyColumns: 80 }), surface: 'desktop' }))];
            case 3:
                list = _1.sent();
                _b = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^3$/ })];
            case 4:
                _b.apply(void 0, [_1.sent()]).toBeDefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'report-b', surface: 'desktop' }))];
            case 5:
                tab = _1.sent();
                return [4 /*yield*/, pressed(tab, 'report-archive')];
            case 6:
                _1.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, closed.includes('report-b') || undefined];
                    }); }); })];
            case 7:
                _1.sent();
                expect(JSON.parse((_s = files.get("".concat(MEMORY, "/reports/b/meta.json"))) !== null && _s !== void 0 ? _s : '{}').archived).toBe(1700000000000);
                expect(files.get("".concat(MEMORY, "/reports/b/report.md"))).toBe('A bot wave.\n');
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: /^2$/ })];
                    }); }); })];
            case 8:
                _c.apply(void 0, [_1.sent()]).toBeDefined();
                _d = expect;
                return [4 /*yield*/, keyed(pane, 'reports-open')];
            case 9:
                _d.apply(void 0, [(_t = (_1.sent())) === null || _t === void 0 ? void 0 : _t.props.label]).toBe('Results 2');
                _e = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: '●' })];
            case 10:
                _e.apply(void 0, [_1.sent()]).toBeUndefined();
                // From its row: every round of that work goes
                return [4 /*yield*/, pressed(list, 'archive-a1')];
            case 11:
                // From its row: every round of that work goes
                _1.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (JSON.parse((_a = files.get("".concat(MEMORY, "/reports/a0/meta.json"))) !== null && _a !== void 0 ? _a : '{}').archived ? true : undefined)];
                    }); }); })];
            case 12:
                _1.sent();
                expect(JSON.parse((_u = files.get("".concat(MEMORY, "/reports/a1/meta.json"))) !== null && _u !== void 0 ? _u : '{}').archived).toBeDefined();
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: /^1$/ })];
                    }); }); })];
            case 13:
                _f.apply(void 0, [_1.sent()]).toBeDefined();
                _g = expect;
                return [4 /*yield*/, keyed(list, 'report-a1')];
            case 14:
                _g.apply(void 0, [_1.sent()]).toBeUndefined();
                return [4 /*yield*/, $.prompt.submit({ text: 'what is new', wait: false, origin: composer })];
            case 15:
                told = (_w = (_v = (_1.sent()).context) === null || _v === void 0 ? void 0 : _v.join('\n')) !== null && _w !== void 0 ? _w : '';
                expect(told).toContain('reports/c/report.md');
                expect(told).not.toContain('reports/b/');
                expect(told).not.toContain('reports/a1/');
                expect(told).not.toContain('Block them?');
                // The way back: one folded row, unfolded to each with Bring back
                _h = expect;
                return [4 /*yield*/, keyed(list, 'archived-fold')];
            case 16:
                // The way back: one folded row, unfolded to each with Bring back
                _h.apply(void 0, [(_x = (_1.sent())) === null || _x === void 0 ? void 0 : _x.props.label]).toBe('▸ Archived 2');
                _j = expect;
                return [4 /*yield*/, keyed(list, 'unarchive-b')];
            case 17:
                _j.apply(void 0, [_1.sent()]).toBeUndefined();
                return [4 /*yield*/, pressed(list, 'archived-fold')];
            case 18:
                _1.sent();
                _k = expect;
                return [4 /*yield*/, keyed(list, 'archived-fold')];
            case 19:
                _k.apply(void 0, [(_y = (_1.sent())) === null || _y === void 0 ? void 0 : _y.props.label]).toBe('▾ Archived 2');
                return [4 /*yield*/, pressed(list, 'unarchive-b')];
            case 20:
                _1.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (JSON.parse((_a = files.get("".concat(MEMORY, "/reports/b/meta.json"))) !== null && _a !== void 0 ? _a : '{}').archived ? undefined : true)];
                    }); }); })];
            case 21:
                _1.sent();
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: /^2$/ })];
                    }); }); })];
            case 22:
                _l.apply(void 0, [_1.sent()]).toBeDefined();
                _m = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^Waiting$/ })];
            case 23:
                _m.apply(void 0, [_1.sent()]).toBeUndefined();
                _o = expect;
                return [4 /*yield*/, keyed(list, 'archived-fold')];
            case 24:
                _o.apply(void 0, [(_z = (_1.sent())) === null || _z === void 0 ? void 0 : _z.props.label]).toBe('▾ Archived 1');
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'report-a1', surface: 'desktop' }))];
            case 25:
                old = _1.sent();
                _p = expect;
                return [4 /*yield*/, keyed(old, 'report-archive')];
            case 26:
                _p.apply(void 0, [(_0 = (_1.sent())) === null || _0 === void 0 ? void 0 : _0.props.label]).toBe('Bring back');
                _q = expect;
                return [4 /*yield*/, old.find({ type: 'Text', text: /· archived$/ })];
            case 27:
                _q.apply(void 0, [_1.sent()]).toBeDefined();
                // One that came after the list was opened, archived and brought back, is listed in its place
                return [4 /*yield*/, pressed(pane, 'reports-open')];
            case 28:
                // One that came after the list was opened, archived and brought back, is listed in its place
                _1.sent();
                d = __assign(__assign({}, base), { id: 'd', title: 'Later', subject: 'Later', at: 1600000400000, gist: 'Came later.', agent: '' });
                files.set("".concat(MEMORY, "/reports/d/meta.json"), JSON.stringify(d));
                files.set("".concat(MEMORY, "/reports/d/report.md"), 'Came later.\n');
                return [4 /*yield*/, pressed(old, 'report-archive')];
            case 29:
                _1.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'report-d', surface: 'desktop' }))];
            case 30:
                later = _1.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, keyed(later, 'report-archive')];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.label) === 'Archive' ? true : undefined)];
                        }
                    }); }); })];
            case 31:
                _1.sent();
                return [4 /*yield*/, pressed(later, 'report-archive')];
            case 32:
                _1.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, keyed(list, 'unarchive-d')];
                    }); }); })];
            case 33:
                _1.sent();
                return [4 /*yield*/, pressed(list, 'unarchive-d')];
            case 34:
                _1.sent();
                _r = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, keyed(list, 'report-d')];
                    }); }); })];
            case 35:
                _r.apply(void 0, [_1.sent()]).toBeDefined();
                return [2 /*return*/];
        }
    });
}); });
test('the results list is one line a row, newest first with no group of what waits: the five newest, the rest folded, rounds of one work as one row, archived and told as one', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, base, at, reps, _i, reps_3, r, list, titles, _a, _b, _c, _d, _e, rowBoxes, heights, walk, _f, _g, told, tab, kin, _h, _j, again;
    var _this = this;
    var _k, _l, _m, _o, _p, _q;
    return __generator(this, function (_r) {
        switch (_r.label) {
            case 0:
                files = world(on, { panes: ['codopus', 'reports'] }).files;
                base = { chat: 'c', chatId: 'c', folder: '/repo', files: [], gist: 'A long line that no row shows.' };
                at = function (n) { return 1700000000000 - n * 60000; };
                reps = __spreadArray([
                    __assign(__assign({}, base), { id: 'v1', title: 'Explainer video', subject: 'Claude workflow', at: at(60), agent: 'w1', waiting: [{ text: 'Keep the first cut?' }] }),
                    __assign(__assign({}, base), { id: 'v2', title: 'Video second cut', subject: 'Claude workflow', at: at(40), agent: 'w2', from: 'v1', waiting: [{ text: 'Keep the second cut?' }] }),
                    __assign(__assign({}, base), { id: 'v3', title: 'Video third cut', subject: 'Claude workflow', at: at(20), agent: 'w3', from: 'v2', waiting: [{ text: 'Keep the third cut?' }] }),
                    __assign(__assign({}, base), { id: 'i1', title: 'Old-chat index: first', subject: 'Old-chat index', at: at(300), agent: 'w4' }),
                    __assign(__assign({}, base), { id: 'i2', title: 'Old-chat index: second', subject: 'Old-chat index', at: at(290), agent: 'w5' })
                ], Array.from({ length: 8 }, function (_, n) { return (__assign(__assign({}, base), { id: "p".concat(n), title: "Panel change ".concat(n), subject: 'Claude workflow', at: at(100 + n), agent: "x".concat(n) })); }), true);
                for (_i = 0, reps_3 = reps; _i < reps_3.length; _i++) {
                    r = reps_3[_i];
                    files.set("".concat(MEMORY, "/reports/").concat(r.id, "/meta.json"), JSON.stringify(r));
                    files.set("".concat(MEMORY, "/reports/").concat(r.id, "/report.md"), "".concat(r.gist, "\n"));
                }
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _r.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'reports', props: __assign(__assign({}, LIST.props), { title: 'Results', bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                list = _r.sent();
                titles = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return /^report-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); }).map(function (one) { return String(one.props.label); })
                            // 13 reports are 10 rows: the video one, the index one, eight panel changes
                        ];
                    }
                }); }); };
                // 13 reports are 10 rows: the video one, the index one, eight panel changes
                _a = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /^10$/ })];
            case 3:
                // 13 reports are 10 rows: the video one, the index one, eight panel changes
                _a.apply(void 0, [_r.sent()]).toBeDefined();
                _b = expect;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 4:
                _b.apply(void 0, [(_r.sent()).filter(function (one) { return one.props.bold; }).map(function (one) { return one.text; })]).toEqual(['Results', 'Newest']);
                _c = expect;
                return [4 /*yield*/, titles()];
            case 5:
                _c.apply(void 0, [_r.sent()]).toEqual(['Video third cut', 'Panel change 0', 'Panel change 1', 'Panel change 2', 'Panel change 3']);
                // Nothing under a title: no finding, no subject, no question it lists, no mark; the time, Archive
                _d = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: /long line|waiting|Keep the|Claude workflow/ })];
            case 6:
                // Nothing under a title: no finding, no subject, no question it lists, no mark; the time, Archive
                _d.apply(void 0, [_r.sent()]).toBeUndefined();
                _e = expect;
                return [4 /*yield*/, list.findAll({ type: 'Text', text: /^●$/ })];
            case 7:
                _e.apply(void 0, [(_r.sent()).length]).toBe(0);
                return [4 /*yield*/, list.drawn()];
            case 8:
                rowBoxes = (_r.sent());
                heights = [];
                walk = function (n) {
                    var _a, _b, _c, _d;
                    var one = n;
                    if ((_b = (_a = one === null || one === void 0 ? void 0 : one.props) === null || _a === void 0 ? void 0 : _a.key) === null || _b === void 0 ? void 0 : _b.startsWith('entry-'))
                        heights.push((_c = one.props.height) !== null && _c !== void 0 ? _c : 0);
                    for (var _i = 0, _e = (_d = one === null || one === void 0 ? void 0 : one.children) !== null && _d !== void 0 ? _d : []; _i < _e.length; _i++) {
                        var child = _e[_i];
                        walk(child);
                    }
                };
                walk(rowBoxes);
                expect(heights).toEqual([1, 1, 1, 1, 1]);
                // The rest is one row that unfolds
                _f = expect;
                return [4 /*yield*/, keyed(list, 'earlier-fold')];
            case 9:
                // The rest is one row that unfolds
                _f.apply(void 0, [(_k = (_r.sent())) === null || _k === void 0 ? void 0 : _k.props.label]).toBe('▸ Earlier 5');
                return [4 /*yield*/, pressed(list, 'earlier-fold')];
            case 10:
                _r.sent();
                _g = expect;
                return [4 /*yield*/, titles()];
            case 11:
                _g.apply(void 0, [(_r.sent()).slice(5)]).toEqual(['Panel change 4', 'Panel change 5', 'Panel change 6', 'Panel change 7', 'Old-chat index: second']);
                return [4 /*yield*/, $.prompt.submit({ text: 'what waits', wait: false, origin: composer })];
            case 12:
                told = (_m = (_l = (_r.sent()).context) === null || _l === void 0 ? void 0 : _l.join('\n')) !== null && _m !== void 0 ? _m : '';
                expect(told).toContain('reports/v3/report.md');
                expect(told).not.toContain('Keep the third cut?');
                expect(told).not.toContain('Keep the first cut?');
                expect(told).not.toContain('Keep the second cut?');
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'report-v3', surface: 'desktop' }))];
            case 13:
                tab = _r.sent();
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 14:
                kin = (_r.sent()).map(function (one) { return String(one.props.label); });
                expect(kin.some(function (label) { return label.includes('Video second cut · this result came from it'); })).toBe(true);
                expect(kin.some(function (label) { return label.includes('Explainer video · earlier result'); })).toBe(true);
                // Archived from its row, every round goes
                return [4 /*yield*/, pressed(list, 'archive-v3')];
            case 15:
                // Archived from its row, every round goes
                _r.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (JSON.parse((_a = files.get("".concat(MEMORY, "/reports/v1/meta.json"))) !== null && _a !== void 0 ? _a : '{}').archived ? true : undefined)];
                    }); }); })];
            case 16:
                _r.sent();
                expect(['v1', 'v2', 'v3'].map(function (id) { var _a; return Boolean(JSON.parse((_a = files.get("".concat(MEMORY, "/reports/").concat(id, "/meta.json"))) !== null && _a !== void 0 ? _a : '{}').archived); })).toEqual([true, true, true]);
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, keyed(list, 'archived-fold')];
                    }); }); })];
            case 17:
                _h.apply(void 0, [_r.sent()]).toBeDefined();
                _j = expect;
                return [4 /*yield*/, keyed(list, 'archived-fold')];
            case 18:
                _j.apply(void 0, [(_o = (_r.sent())) === null || _o === void 0 ? void 0 : _o.props.label]).toBe('▸ Archived 1');
                // A task that handed in again is told once, its newest
                files.set("".concat(MEMORY, "/reports/p0b/meta.json"), JSON.stringify(__assign(__assign({}, base), { id: 'p0b', title: 'Panel change 0 again', subject: 'Claude workflow', at: at(1), agent: 'x0' })));
                files.set("".concat(MEMORY, "/reports/p0b/report.md"), 'Again.\n');
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__recall', tool_use_id: 'r9', query: 'again' })];
            case 19:
                _r.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'and now', wait: false, origin: composer })];
            case 20:
                again = (_q = (_p = (_r.sent()).context) === null || _p === void 0 ? void 0 : _p.join('\n')) !== null && _q !== void 0 ? _q : '';
                expect(again).toContain('reports/p0b/report.md');
                expect(again).not.toContain('reports/p0/report.md');
                return [2 /*return*/];
        }
    });
}); });
// 20 Nov: with about a thousand results, Earlier unfolded every one of them, past what the app draws: the tab said only that it
// couldn't be shown, and Earlier seemed to do nothing
test('Earlier and Archived unfold a page of results at a time, with a row that shows more, so the tab is always drawn', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, base, n, r, list, titles, _a, _b, _c, _d, _e, _f, _g, n, _h, _j, _k, _l, _m, _o, _p, _q, _r;
    var _this = this;
    var _s, _t, _u;
    return __generator(this, function (_v) {
        switch (_v.label) {
            case 0:
                files = world(on).files;
                base = { subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [], gist: 'Done.' };
                for (n = 0; n < 700; n++) {
                    r = __assign(__assign(__assign({}, base), { id: "2026111".concat(n % 10, "-").concat(String(1000 + n), "-result-").concat(n), title: "Result number ".concat(n, " with a title of a usual length"), at: 1700000000000 - n * 60000, agent: "w".concat(n) }), (n >= 600 ? { archived: true } : {}));
                    files.set("".concat(MEMORY, "/reports/").concat(r.id, "/meta.json"), JSON.stringify(r));
                    files.set("".concat(MEMORY, "/reports/").concat(r.id, "/report.md"), 'Done.\n');
                }
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _v.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'reports', props: __assign(__assign({}, LIST.props), { title: 'Results', bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                list = _v.sent();
                titles = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return /^report-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); }).length];
                    }
                }); }); };
                _a = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, keyed(list, 'earlier-fold')];
                    }); }); })];
            case 3:
                _a.apply(void 0, [_v.sent()]).toBeDefined();
                _b = expect;
                return [4 /*yield*/, keyed(list, 'earlier-fold')];
            case 4:
                _b.apply(void 0, [(_s = (_v.sent())) === null || _s === void 0 ? void 0 : _s.props.label]).toBe('▸ Earlier 595');
                return [4 /*yield*/, pressed(list, 'earlier-fold')];
            case 5:
                _v.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, titles()];
                            case 1: return [2 /*return*/, ((_a.sent()) === 55 ? true : undefined)];
                        }
                    }); }); })];
            case 6:
                _c.apply(void 0, [_v.sent()]).toBe(true);
                _d = expect;
                _e = appDraws;
                return [4 /*yield*/, list.drawn()];
            case 7:
                _d.apply(void 0, [_e.apply(void 0, [_v.sent()]).isDrawn]).toBe(true);
                _f = expect;
                return [4 /*yield*/, keyed(list, 'earlier-more')];
            case 8:
                _f.apply(void 0, [(_t = (_v.sent())) === null || _t === void 0 ? void 0 : _t.props.label]).toBe('Show 50 more');
                return [4 /*yield*/, pressed(list, 'earlier-more')];
            case 9:
                _v.sent();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, titles()];
                            case 1: return [2 /*return*/, ((_a.sent()) === 105 ? true : undefined)];
                        }
                    }); }); })];
            case 10:
                _g.apply(void 0, [_v.sent()]).toBe(true);
                n = 0;
                _v.label = 11;
            case 11:
                if (!(n < 12)) return [3 /*break*/, 14];
                return [4 /*yield*/, pressed(list, 'earlier-more')];
            case 12:
                _v.sent();
                _v.label = 13;
            case 13:
                n++;
                return [3 /*break*/, 11];
            case 14:
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, titles()];
                            case 1: return [2 /*return*/, ((_a.sent()) > 105 ? true : undefined)];
                        }
                    }); }); })];
            case 15:
                _h.apply(void 0, [_v.sent()]).toBe(true);
                _j = expect;
                _k = appDraws;
                return [4 /*yield*/, list.drawn()];
            case 16:
                _j.apply(void 0, [_k.apply(void 0, [_v.sent()]).isDrawn]).toBe(true);
                _l = expect;
                return [4 /*yield*/, list.find({ type: 'Text', text: "Codopus couldn't show this tab" })];
            case 17:
                _l.apply(void 0, [_v.sent()]).toBeUndefined();
                // Folded and unfolded again, it starts at one page
                return [4 /*yield*/, pressed(list, 'earlier-fold')];
            case 18:
                // Folded and unfolded again, it starts at one page
                _v.sent();
                return [4 /*yield*/, pressed(list, 'earlier-fold')];
            case 19:
                _v.sent();
                _m = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, titles()];
                            case 1: return [2 /*return*/, ((_a.sent()) === 55 ? true : undefined)];
                        }
                    }); }); })];
            case 20:
                _m.apply(void 0, [_v.sent()]).toBe(true);
                // Archived the same way
                return [4 /*yield*/, pressed(list, 'archived-fold')];
            case 21:
                // Archived the same way
                _v.sent();
                _o = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, titles()];
                            case 1: return [2 /*return*/, ((_a.sent()) === 105 ? true : undefined)];
                        }
                    }); }); })];
            case 22:
                _o.apply(void 0, [_v.sent()]).toBe(true);
                _p = expect;
                return [4 /*yield*/, keyed(list, 'archived-more')];
            case 23:
                _p.apply(void 0, [(_u = (_v.sent())) === null || _u === void 0 ? void 0 : _u.props.label]).toBe('Show 50 more');
                _q = expect;
                _r = appDraws;
                return [4 /*yield*/, list.drawn()];
            case 24:
                _q.apply(void 0, [_r.apply(void 0, [_v.sent()]).isDrawn]).toBe(true);
                return [4 /*yield*/, list.unmount()];
            case 25:
                _v.sent();
                return [2 /*return*/];
        }
    });
}); });
test('work whose brief names one result on what it is about is a round of that work; one naming several, or one on something else, is not', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, base, _i, _b, r, _c, _d, id, metas;
    var _this = this;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                _a = world(on), files = _a.files, clock = _a.clock;
                base = { subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [], gist: 'Done.', agent: 'w0' };
                for (_i = 0, _b = [__assign(__assign({}, base), { id: '20261111-1853-explainer-video', title: 'Codopus explainer video', at: 1 }), __assign(__assign({}, base), { id: '20261111-1700-logo', title: 'Draw the logo', at: 2 })]; _i < _b.length; _i++) {
                    r = _b[_i];
                    (files.set("".concat(MEMORY, "/reports/").concat(r.id, "/meta.json"), JSON.stringify(r)), files.set("".concat(MEMORY, "/reports/").concat(r.id, "/report.md"), "Done.\n"));
                }
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _e.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'make the video clearer', wait: false, origin: composer })];
            case 2:
                _e.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Video second cut', prompt: "Start from ".concat(MEMORY, "/reports/20261111-1853-explainer-video/report.md") }))];
            case 3:
                _e.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Fix the panel', prompt: "Start from ".concat(MEMORY, "/reports/20261111-1853-explainer-video/report.md") }))];
            case 4:
                _e.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Video and logo', prompt: "Read ".concat(MEMORY, "/reports/20261111-1853-explainer-video/report.md and ").concat(MEMORY, "/reports/20261111-1700-logo/report.md") }))];
            case 5:
                _e.sent();
                _c = 0, _d = ['a1', 'a2', 'a3'];
                _e.label = 6;
            case 6:
                if (!(_c < _d.length)) return [3 /*break*/, 9];
                id = _d[_c];
                return [4 /*yield*/, $.turn.complete({ agentId: id, answer: "Done ".concat(id, ".\n\n").concat('It is in the table. '.repeat(30)), durationMs: 1, isAborted: false, turnId: "t-".concat(id), reason: 'answer' })];
            case 7:
                _e.sent();
                _e.label = 8;
            case 8:
                _c++;
                return [3 /*break*/, 6];
            case 9: return [4 /*yield*/, clock.advance(10)];
            case 10:
                _e.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () {
                        var all;
                        return __generator(this, function (_a) {
                            all = __spreadArray([], files.entries(), true).filter(function (_a) {
                                var path = _a[0];
                                return path.endsWith('/meta.json');
                            }).map(function (_a) {
                                var text = _a[1];
                                return JSON.parse(text);
                            });
                            return [2 /*return*/, all.length === 5 ? all : undefined];
                        });
                    }); })];
            case 11:
                metas = _e.sent();
                expect(['a1', 'a2', 'a3'].map(function (id) { var _a, _b; return (_b = (_a = metas === null || metas === void 0 ? void 0 : metas.find(function (one) { return one.agent === id; })) === null || _a === void 0 ? void 0 : _a.from) !== null && _b !== void 0 ? _b : ''; })).toEqual(['20261111-1853-explainer-video', '', '']);
                return [2 /*return*/];
        }
    });
}); });
test('every button of the results list and of a result takes a new key whenever its drawing changes, and keeps it while nothing does, so the app never presses a handle that is gone', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, opened, base, put, list, keys, first, _b, _c, after, _d, _e, tab, _f, tabKeys, _g, _h, _j;
    var _this = this;
    return __generator(this, function (_k) {
        switch (_k.label) {
            case 0:
                _a = world(on, { panes: ['codopus', 'reports'] }), files = _a.files, clock = _a.clock, opened = _a.opened;
                base = { subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [], agent: '' };
                put = function (r) {
                    files.set("".concat(MEMORY, "/reports/").concat(r.id, "/meta.json"), JSON.stringify(__assign(__assign(__assign({}, base), { gist: 'It was found.' }), r)));
                    files.set("".concat(MEMORY, "/reports/").concat(r.id, "/report.md"), 'It was found, and it is written here in full.\n');
                };
                put({ id: 'bucket', title: 'FaceIQ bucket migration plan', at: 1699000000000, waiting: [{ text: 'Start step 0?' }] });
                put({ id: 'header', title: 'Rethink the panel header', at: 1699000100000, waiting: [{ text: 'Reopen the M4 chat?' }] });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _k.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'reports', props: __assign(__assign({}, LIST.props), { title: 'Results', bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                list = _k.sent();
                keys = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return String(one.key); })];
                    }
                }); }); };
                return [4 /*yield*/, keys()];
            case 3:
                first = _k.sent();
                expect(first.some(function (key) { return /^report-bucket-\d+$/.test(key); })).toBe(true);
                // Drawn again with nothing changed: the same keys, so the handles the app holds stay good
                return [4 /*yield*/, clock.advance(5000)];
            case 4:
                // Drawn again with nothing changed: the same keys, so the handles the app holds stay good
                _k.sent();
                _b = expect;
                return [4 /*yield*/, keys()];
            case 5:
                _b.apply(void 0, [_k.sent()]).toEqual(first);
                // A result arriving from another chat changes the drawing: no key stays, so the app takes every button afresh
                put({ id: 'fresh', title: 'Something new', at: 1700000000000 });
                // (a search of the memory reads the results again, as the panel's own look does)
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__recall', tool_use_id: 't1', query: 'found' })];
            case 6:
                // (a search of the memory reads the results again, as the panel's own look does)
                _k.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, ((_a.sent()).some(function (one) { return /^report-fresh-\d+$/.test(String(one.key)); }) || undefined)];
                        }
                    }); }); })];
            case 7:
                _c.apply(void 0, [_k.sent()]).toBe(true);
                return [4 /*yield*/, keys()];
            case 8:
                after = _k.sent();
                expect(after.filter(function (key) { return first.includes(key); })).toEqual([]);
                // and a press on either named result opens it, drawn
                return [4 /*yield*/, pressed(list, 'report-bucket')];
            case 9:
                // and a press on either named result opens it, drawn
                _k.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, opened.includes('report-bucket') || undefined];
                    }); }); })];
            case 10:
                _d.apply(void 0, [_k.sent()]).toBe(true);
                return [4 /*yield*/, pressed(list, 'report-header')];
            case 11:
                _k.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, opened.includes('report-header') || undefined];
                    }); }); })];
            case 12:
                _e.apply(void 0, [_k.sent()]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'report-header', props: __assign(__assign({}, LIST.props), { title: 'Rethink the panel header', bodyColumns: 80 }), surface: 'desktop' }))];
            case 13:
                tab = _k.sent();
                _f = expect;
                return [4 /*yield*/, tab.find({ type: 'Text', text: /^Rethink the panel header$/ })];
            case 14:
                _f.apply(void 0, [_k.sent()]).toBeDefined();
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 15:
                tabKeys = (_k.sent()).map(function (one) { return String(one.key); });
                // The result's own tab follows the same rule: changed on another Mac, it changes with no press here, and every key moves
                _g = expect;
                return [4 /*yield*/, tab.find({ type: 'Text', text: 'Reopen the M4 chat?' })];
            case 16:
                // The result's own tab follows the same rule: changed on another Mac, it changes with no press here, and every key moves
                _g.apply(void 0, [_k.sent()]).toBeDefined();
                put({ id: 'header', title: 'Rethink the panel header', at: 1699000100000, waiting: [] });
                // (a result changed where it lies, with no new folder and no word of the change, is read again by a search or a drawing of
                // the Results tab once every result was last read over a minute ago)
                return [4 /*yield*/, clock.advance(61000)];
            case 17:
                // (a result changed where it lies, with no new folder and no word of the change, is read again by a search or a drawing of
                // the Results tab once every result was last read over a minute ago)
                _k.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__recall', tool_use_id: 't2', query: 'found' })];
            case 18:
                _k.sent();
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, tab.find({ type: 'Text', text: 'Reopen the M4 chat?' })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 19:
                _h.apply(void 0, [_k.sent()]).toBe(true);
                _j = expect;
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 20:
                _j.apply(void 0, [(_k.sent()).map(function (one) { return String(one.key); }).filter(function (key) { return tabKeys.includes(key); })]).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
test("each task is sorted into an area of the work in the background: its start gives it its area while it works, its result becomes that area's entry with its own pictures, and no next step is added, ticked or shown to the model; with no answer from the model the events wait and nothing changes, and a result never sets anything aside; the result's topic gets its state and the Latest block at the top of its page, and the area a log of the person's words", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var AREAS, NOSE, isDown, asked, answers, _a, files, clock, queued, entries, steps, _b, _c, _d, folder, _e, _f;
    var _this = this;
    var _g, _h, _j;
    return __generator(this, function (_k) {
        switch (_k.label) {
            case 0:
                AREAS = "".concat(MEMORY, "/progress/areas.json");
                NOSE = "".concat(MEMORY, "/progress/areas/nose.json");
                isDown = true;
                asked = [];
                answers = {
                    start: { areas: ['nose'], entry: { title: 'Fix the nose' } },
                    said: { areas: ['nose'], star: 'A nose for every face', next: { add: ['A nose that moves with the mouth'] } },
                    result: { areas: ['nose'], state: 'nose fits side faces', entry: { title: 'Fixed the nose', kind: 'milestone', outcome: 'The nose fits side faces', pictures: ['nose.png', 'other.png'] }, next: { done: ['n1'], aside: ['n1'] }, aside: { task: 'a1', reason: 'Not needed' } },
                };
                _a = world(on, {
                    complete: function (e) {
                        var _a;
                        if (!((_a = e.system) === null || _a === void 0 ? void 0 : _a.includes('map of one person')))
                            return undefined;
                        asked.push(e.prompt);
                        if (isDown)
                            return null;
                        return JSON.stringify(e.prompt.includes('A task starts') ? answers.start : e.prompt.includes("A task's result") ? answers.result : answers.said);
                    },
                }), files = _a.files, clock = _a.clock;
                files.set(AREAS, JSON.stringify({ areas: [{ id: 'nose', name: 'Nose', goal: '', aim: 'A nose that fits every face', next: [{ id: 'n1', text: 'A nose that fits side faces', state: 'open', at: '' }] }] }));
                files.set('/private/tmp/s/scratchpad/nose.png', 'PNG');
                queued = function () { return __spreadArray([], files.keys(), true).filter(function (path) { return path.startsWith("".concat(MEMORY, "/progress/queue/")); }).map(function (path) { var _a; return String(JSON.parse((_a = files.get(path)) !== null && _a !== void 0 ? _a : '{}').kind); }).sort(); };
                entries = function () { var _a; return JSON.parse((_a = files.get(NOSE)) !== null && _a !== void 0 ? _a : '{"entries":[]}').entries; };
                steps = function () { var _a, _b, _c; return (_c = (_b = JSON.parse((_a = files.get(AREAS)) !== null && _a !== void 0 ? _a : '{}').areas[0]) === null || _b === void 0 ? void 0 : _b.next) !== null && _c !== void 0 ? _c : []; };
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _k.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'fix the nose on side faces', wait: false, origin: composer })];
            case 2:
                _k.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Fix the nose', prompt: 'fix the nose on side faces' }))
                    // Each hook only queues; with no answer from the model the oldest waits for a later look, and nothing changes
                ];
            case 3:
                _k.sent();
                // Each hook only queues; with no answer from the model the oldest waits for a later look, and nothing changes
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (queued().length === 2 ? queued() : undefined)];
                    }); }); })];
            case 4:
                // Each hook only queues; with no answer from the model the oldest waits for a later look, and nothing changes
                _b.apply(void 0, [_k.sent()]).toEqual(['said', 'start']);
                return [4 /*yield*/, clock.advance(5000)];
            case 5:
                _k.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, asked.length || undefined];
                    }); }); })];
            case 6:
                _k.sent();
                expect(files.has(NOSE)).toBe(false);
                expect(queued()).toEqual(['said', 'start']);
                expect(files.get("".concat(MEMORY, "/progress/index.log"))).toContain('said failed: no answer, to try again');
                // Answered, the start gives the task its area while it works; the steps the model names are not kept, and it is shown none
                isDown = false;
                return [4 /*yield*/, clock.advance(5 * 60000)];
            case 7:
                _k.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, entries()[0]];
                    }); }); })];
            case 8:
                _c.apply(void 0, [_k.sent()]).toMatchObject({ task: 'a1', title: 'Fix the nose', kind: 'task', report: '' });
                expect(steps().map(function (n) { return [n.text, n.state]; })).toEqual([['A nose that fits side faces', 'open']]);
                expect(asked.at(-1)).toContain('- nose: Nose · A nose that fits every face\n  Newest entries:');
                expect(asked.join('\n')).not.toMatch(/next step/i);
                expect(queued()).toEqual([]);
                // The person's words about the area are kept in its own log of them
                expect(files.get("".concat(MEMORY, "/progress/areas/nose.said.md"))).toMatch(/^## \d{4}-\d\d-\d\dT[\d:.]+Z\nfix the nose on side faces\n\n$/);
                // and their own words for their north star are this month's, as they said them
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, JSON.parse((_a = files.get("".concat(MEMORY, "/progress/picture.json"))) !== null && _a !== void 0 ? _a : '{"stars":[]}').stars.find(function (one) { return one.own; })];
                    }); }); })];
            case 9:
                // and their own words for their north star are this month's, as they said them
                _d.apply(void 0, [(_k.sent())]).toMatchObject({ text: 'A nose for every face', own: true });
                // Its result takes that entry's place, with only its own pictures; no step is ticked or set aside by it
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__update', tool_use_id: 'u1', agentId: 'a1', name: 'Nose work', state: 'started' })];
            case 10:
                // Its result takes that entry's place, with only its own pictures; no step is ticked or set aside by it
                _k.sent();
                return [4 /*yield*/, $.turn.complete({ agentId: 'a1', answer: "The nose now fits side faces.\n\nThe picture: /private/tmp/s/scratchpad/nose.png\n", durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })];
            case 11:
                _k.sent();
                return [4 /*yield*/, clock.advance(10)];
            case 12:
                _k.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, __spreadArray([], files.keys(), true).find(function (path) { return path.startsWith("".concat(MEMORY, "/reports/")) && path.endsWith('/meta.json'); })];
                    }); }); })];
            case 13:
                folder = ((_g = _k.sent()) !== null && _g !== void 0 ? _g : '').replace('/meta.json', '');
                return [4 /*yield*/, clock.advance(5000)];
            case 14:
                _k.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (((_a = entries()[0]) === null || _a === void 0 ? void 0 : _a.report) ? entries() : undefined)];
                    }); }); })];
            case 15:
                _e.apply(void 0, [_k.sent()]).toEqual([{ task: 'a1', title: 'Fixed the nose', at: expect.any(String), kind: 'milestone', outcome: 'The nose fits side faces', report: folder.split('/').pop(), pictures: ["".concat(folder, "/nose.png")], live: '', reason: '' }]);
                expect(asked.at(-1)).toContain('This task is already in: nose');
                expect(steps().map(function (n) { return n.state; })).toEqual(['open']);
                // Its topic's state line is the model's, and its page starts with the Latest block of the area: the newest entries, and nothing of what is next
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, ((_a = files.get("".concat(MEMORY, "/index.md"))) !== null && _a !== void 0 ? _a : '').includes('- Nose work |  |  | nose fits side faces |') || undefined];
                    }); }); })];
            case 16:
                // Its topic's state line is the model's, and its page starts with the Latest block of the area: the newest entries, and nothing of what is next
                _f.apply(void 0, [_k.sent()]).toBe(true);
                expect(files.get("".concat(MEMORY, "/streams/nose-work.md"))).toBe("<!-- Latest: kept by Codopus from each result; the rest of the page is the tasks' -->\n## Latest (".concat((_h = entries()[0]) === null || _h === void 0 ? void 0 : _h.at.slice(0, 10), ")\n- Nose: A nose that fits every face\n  - ").concat((_j = entries()[0]) === null || _j === void 0 ? void 0 : _j.at.slice(0, 10), " Fixed the nose: The nose fits side faces \u00B7 ").concat(folder, "/report.md\n<!-- End of Latest -->\n"));
                return [2 /*return*/];
        }
    });
}); });
test('a chat that loads draws its panel before its results are read and its work is checked for kept keys, and counts the results once read', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var free, held, files, isStarted, _a, pane, _b, _c, _d;
    var _this = this;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                free = function () { };
                held = new Promise(function (done) { return (free = done); });
                files = world(on, { slow: function (what) { return (what === "list ".concat(MEMORY, "/reports") || what.includes(' --hide ') ? held : undefined); } }).files;
                files.set('keychain:API_KEY', 'sk-test-123456');
                files.set("".concat(MEMORY, "/reports/old/meta.json"), JSON.stringify({ subject: 'S', chat: 'c', chatId: 'c', folder: '/repo', files: [], agent: '', id: 'old', title: 'Old', at: 1600000000000, gist: 'Old one.' }));
                isStarted = false;
                void $.session.start(start).then(function () { return (isStarted = true); });
                _a = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, isStarted || undefined];
                    }); }); })];
            case 1:
                _a.apply(void 0, [_e.sent()]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))
                    // (drawn whole, with no results yet)
                ];
            case 2:
                pane = _e.sent();
                // (drawn whole, with no results yet)
                _b = expect;
                return [4 /*yield*/, keyed(pane, 'config-open')];
            case 3:
                // (drawn whole, with no results yet)
                _b.apply(void 0, [_e.sent()]).toBeDefined();
                _c = expect;
                return [4 /*yield*/, keyed(pane, 'reports-open')];
            case 4:
                _c.apply(void 0, [_e.sent()]).toBeUndefined();
                free();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, keyed(pane, 'reports-open')];
                            case 1: return [2 /*return*/, ((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.props.label) === 'Results 1' || undefined];
                        }
                    }); }); })];
            case 5:
                _d.apply(void 0, [_e.sent()]).toBe(true);
                return [2 /*return*/];
        }
    });
}); });
test('a result that says what you have, where it is and how to see it opens with that, in the chat and on its page: the answer in bold, where it is, its picture large, what is left for you, Try it, Push it and the presses of its card, the rest alone folded under In full; Push it presses the go-ahead its task asks for', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var ASKED, SHORT, REPORT, talk, _a, files, clock, resumed, appended, opened, mcp, _b, reply, lead, n, _c, _d, labels, _e, _f, _g, _h, fold, _j, _k, _l, _m, _o, _p, _q, id, one, _r, _s, _t, _u, _v, _w, _x, _y, _z;
    var _this = this;
    var _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11;
    return __generator(this, function (_12) {
        switch (_12.label) {
            case 0:
                ASKED = 'Build the plans and redo the pricing page';
                SHORT = ['You now have four plans with checkout, and a pricing page with a slider.', '', '/private/tmp/s/scratchpad/pricing.png', 'Where it is: on staging', 'Try it: open https://staging.example.com/pricing and move the slider.', 'For you to do: try one checkout.'].join('\n');
                REPORT = "".concat(SHORT, "\n\n---\n\nYearly is 20% off.");
                talk = [
                    { role: 'user', text: ASKED, toolUses: [] },
                    { role: 'assistant', text: 'Starting a task.', uuid: 'r0', toolUses: [{ tool_use_id: 'launch', tool: 'Agent', input: { description: 'Pricing page' }, agentId: 'a1' }] },
                    { role: 'user', text: '<task-notification>\n<task-id>a1</task-id>\n<status>completed</status>\n<summary>Agent "Pricing page" finished</summary>\n</task-notification>', toolUses: [] },
                    { role: 'assistant', text: SHORT, uuid: 'r1', toolUses: [] },
                ];
                _a = world(on, { talk: talk, sips: function (argv) { return (argv.includes('-g') ? 'pixelWidth: 400\npixelHeight: 300\nhasAlpha: no\n' : undefined); }, bytes: function (path) { return (/thumbs\/|-band\./.test(path) ? 'AAAA' : undefined); } }), files = _a.files, clock = _a.clock, resumed = _a.resumed, appended = _a.appended, opened = _a.opened, mcp = _a.mcps;
                files.set('/private/tmp/s/scratchpad/pricing.png', 'PNG');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _12.sent();
                return [4 /*yield*/, $.prompt.submit({ text: ASKED, wait: false, origin: composer })];
            case 2:
                _12.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Pricing page', prompt: ASKED }))
                    // It asks for the go-ahead to push before it hands in
                ];
            case 3:
                _12.sent();
                // It asks for the go-ahead to push before it hands in
                files.set('/repo/wt/.release', 'mods/codopus/bin/release');
                files.set('git:top', '/repo/wt');
                files.set('git:branch', 'pricing');
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'q1', agentId: 'a1', text: 'Push the pricing page to main?', choices: ['Push it'], release: '/repo/wt' })];
            case 4:
                _12.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: REPORT })];
            case 5:
                _12.sent();
                return [4 /*yield*/, $.turn.complete({ agentId: 'a1', answer: REPORT, durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })];
            case 6:
                _12.sent();
                return [4 /*yield*/, clock.advance(10)];
            case 7:
                _12.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, __spreadArray([], files.keys(), true).find(function (path) { return path.startsWith("".concat(MEMORY, "/reports/")) && path.endsWith('/meta.json'); })];
                    }); }); })];
            case 8:
                _b.apply(void 0, [_12.sent()]).toBeDefined();
                return [4 /*yield*/, $.ui.mount({ plugin: 'codopus', component: 'AssistantMessage', requestId: 'r1', props: { text: SHORT, isFirstOfReply: true }, surface: 'desktop' })];
            case 9:
                reply = _12.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, reply.find({ type: 'Text', text: 'You now have four plans with checkout, and a pricing page with a slider.' })];
                    }); }); })];
            case 10:
                lead = _12.sent();
                n = 0;
                _12.label = 11;
            case 11:
                if (!(n < 10)) return [3 /*break*/, 14];
                return [4 /*yield*/, clock.advance(200)
                    // In the chat's Result box: the answer in bold, where it is, the picture drawn large, and the three presses; the labelled lines and
                    // the rest are folded under In full
                ];
            case 12:
                _12.sent();
                _12.label = 13;
            case 13:
                n++;
                return [3 /*break*/, 11];
            case 14:
                // In the chat's Result box: the answer in bold, where it is, the picture drawn large, and the three presses; the labelled lines and
                // the rest are folded under In full
                expect(lead === null || lead === void 0 ? void 0 : lead.props.bold).toBe(true);
                // where it is names its site, from the page Try it opens, and a press on it opens that page (7 Dec)
                _c = expect;
                return [4 /*yield*/, reply.find({ type: 'Text', text: '● On staging · staging.example.com/pricing ↗' })];
            case 15:
                // where it is names its site, from the page Try it opens, and a press on it opens that page (7 Dec)
                _c.apply(void 0, [_12.sent()]).toBeDefined();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, reply.findAll({ type: 'Svg' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (svg) { return String(svg.props.alt).startsWith('Picture: pricing.png'); })];
                        }
                    }); }); })];
            case 16:
                _d.apply(void 0, [_12.sent()]).toBeDefined();
                labels = function (drawn) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, drawn.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { var _a; return /^glance-(try|push|ask|talk|done|fold)-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); }).map(function (b) { return String(b.props.label); })
                            // (its presses are its card's, under the same names; it asks for the go-ahead, so it is not yet Delivered: no Talk, no Mark as done)
                        ];
                    }
                }); }); };
                // (its presses are its card's, under the same names; it asks for the go-ahead, so it is not yet Delivered: no Talk, no Mark as done)
                _e = expect;
                return [4 /*yield*/, labels(reply)];
            case 17:
                // (its presses are its card's, under the same names; it asks for the go-ahead, so it is not yet Delivered: no Talk, no Mark as done)
                _e.apply(void 0, [_12.sent()]).toEqual(['Try it', 'Push it', 'Give feedback', '▸ In full']);
                // what is left for the person stands above the fold, and the reply's head has no second press that writes to the task
                _f = expect;
                return [4 /*yield*/, reply.find({ type: 'Markdown', text: 'Try one checkout.' })];
            case 18:
                // what is left for the person stands above the fold, and the reply's head has no second press that writes to the task
                _f.apply(void 0, [(_0 = (_12.sent())) === null || _0 === void 0 ? void 0 : _0.key]).toBe('glance-todo-words');
                _g = expect;
                return [4 /*yield*/, keyed(reply, 'task-reply-a1')];
            case 19:
                _g.apply(void 0, [_12.sent()]).toBeUndefined();
                _h = expect;
                return [4 /*yield*/, reply.find({ type: 'Markdown', text: /Yearly is 20% off/ })];
            case 20:
                _h.apply(void 0, [_12.sent()]).toBeUndefined();
                return [4 /*yield*/, reply.findAll({ type: 'Button' })];
            case 21:
                fold = (_12.sent()).find(function (b) { var _a; return /^glance-fold-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); });
                return [4 /*yield*/, pressed(reply, (_1 = fold === null || fold === void 0 ? void 0 : fold.key) !== null && _1 !== void 0 ? _1 : '')];
            case 22:
                _12.sent();
                _j = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, reply.find({ type: 'Markdown', text: /Yearly is 20% off/ })];
                    }); }); })];
            case 23:
                _j.apply(void 0, [(_2 = (_12.sent())) === null || _2 === void 0 ? void 0 : _2.props.text]).toBe('Yearly is 20% off.');
                _k = pressed;
                _l = [reply];
                return [4 /*yield*/, reply.findAll({ type: 'Button' })];
            case 24: 
            // Try it opens the page where it is: beside the chat in the app's browser
            return [4 /*yield*/, _k.apply(void 0, _l.concat([(_4 = (_3 = (_12.sent()).find(function (b) { var _a; return /^glance-try-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); })) === null || _3 === void 0 ? void 0 : _3.key) !== null && _4 !== void 0 ? _4 : '']))];
            case 25:
                // Try it opens the page where it is: beside the chat in the app's browser
                _12.sent();
                _m = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, mcp.find(function (call) { return call.tool === 'navigate'; })];
                    }); }); })];
            case 26:
                _m.apply(void 0, [_12.sent()]).toEqual({ server: 'Claude_Browser', tool: 'navigate', args: { url: 'https://staging.example.com/pricing' } });
                _o = pressed;
                _p = [reply];
                return [4 /*yield*/, reply.findAll({ type: 'Button' })];
            case 27: return [4 /*yield*/, _o.apply(void 0, _p.concat([(_6 = (_5 = (_12.sent()).find(function (b) { var _a; return /^glance-chip-open/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); })) === null || _5 === void 0 ? void 0 : _5.key) !== null && _6 !== void 0 ? _6 : '']))];
            case 28:
                _12.sent();
                _q = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (mcp.filter(function (call) { return call.tool === 'navigate'; }).length === 2 ? mcp.filter(function (call) { return call.tool === 'navigate'; }).map(function (call) { return call.args; }) : undefined)];
                    }); }); })];
            case 29:
                _q.apply(void 0, [_12.sent()]).toEqual([{ url: 'https://staging.example.com/pricing' }, { url: 'https://staging.example.com/pricing' }]);
                id = "report-".concat((_7 = __spreadArray([], files.keys(), true).find(function (path) { return path.startsWith("".concat(MEMORY, "/reports/")) && path.endsWith('/meta.json'); })) === null || _7 === void 0 ? void 0 : _7.split('/').slice(-2)[0]);
                return [4 /*yield*/, pressed(reply, 'task-result-a1')];
            case 30:
                _12.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, opened.includes(id) || undefined];
                    }); }); })];
            case 31:
                _12.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: id, props: __assign(__assign({}, LIST.props), { title: 'Pricing page', bodyColumns: 80 }), surface: 'desktop' }))];
            case 32:
                one = _12.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, one.find({ type: 'Text', text: '“Build the plans and redo the pricing page”' })];
                    }); }); })];
            case 33:
                _12.sent();
                _r = expect;
                return [4 /*yield*/, one.findAll({ type: 'Text' })];
            case 34:
                _r.apply(void 0, [(_12.sent()).filter(function (text) { return text.props.bold; }).map(function (text) { return text.text; })]).toEqual(['Pricing page', 'You asked', 'You now have four plans with checkout, and a pricing page with a slider.', 'For you to do', 'Follow-up']);
                _s = expect;
                return [4 /*yield*/, labels(one)];
            case 35:
                _s.apply(void 0, [_12.sent()]).toEqual(['Try it', 'Push it', 'Give feedback']);
                _t = expect;
                return [4 /*yield*/, one.find({ type: 'Text', text: 'Summary' })];
            case 36:
                _t.apply(void 0, [_12.sent()]).toBeUndefined();
                _u = pressed;
                _v = [one];
                return [4 /*yield*/, one.findAll({ type: 'Button' })];
            case 37: return [4 /*yield*/, _u.apply(void 0, _v.concat([(_9 = (_8 = (_12.sent()).find(function (b) { var _a; return /^report-fold-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); })) === null || _8 === void 0 ? void 0 : _8.key) !== null && _9 !== void 0 ? _9 : '']))];
            case 38:
                _12.sent();
                _w = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, one.find({ type: 'Text', text: 'The whole result' })];
                    }); }); })];
            case 39:
                _w.apply(void 0, [_12.sent()]).toBeDefined();
                _x = pressed;
                _y = [one];
                return [4 /*yield*/, one.findAll({ type: 'Button' })];
            case 40: 
            // Push it presses the go-ahead its task asks for: the release is allowed and the task told, as the press on its card does
            return [4 /*yield*/, _x.apply(void 0, _y.concat([(_11 = (_10 = (_12.sent()).find(function (b) { var _a; return /^glance-push-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); })) === null || _10 === void 0 ? void 0 : _10.key) !== null && _11 !== void 0 ? _11 : '']))];
            case 41:
                // Push it presses the go-ahead its task asks for: the release is allowed and the task told, as the press on its card does
                _12.sent();
                _z = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, __spreadArray(__spreadArray([], resumed, true), appended, true).find(function (line) { return line.startsWith('a1: ') && line.includes('pressed "Push it" in answer to your question'); })];
                    }); }); })];
            case 42:
                _z.apply(void 0, [_12.sent()]).toContain('Push the pricing page to main?');
                return [2 /*return*/];
        }
    });
}); });
