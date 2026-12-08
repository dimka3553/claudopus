// The Progress tab's Stats and leaderboard, About, and the bar of buttons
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
// On Windows jq is no part of Git for Windows: the one winget puts in the profile is found, and given its program in a file, which
// Windows' own quoting of a long argument full of quotes would not bring to jq.exe whole; the chat's records are in its project
// folder as Claude Code names it there
test('on a Windows PC Stats reads the chat\'s records with the jq winget installed, its program given in a file', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, windowsRuns, now, chat, pane, stats, JQ, PROGRAM, run;
    var _this = this;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = world(on, { windows: true, env: { LOCALAPPDATA: 'C:\\Users\\sam\\AppData\\Local' } }), files = _a.files, windowsRuns = _a.windowsRuns;
                now = 1700000000000;
                chat = 'C:/Users/sam/.claude/projects/C--Users-sam-repo';
                files.set('jq:missing', '');
                files.set("".concat(chat, "/engine-id.jsonl"), '{}');
                files.set("".concat(chat, "/engine-id.jsonl.sum"), JSON.stringify({ s: [[now - 1800000, now]], u: [], d: [], turns: [[now - 1800000, now - 1780000]] }));
                return [4 /*yield*/, $.session.start(__assign(__assign({}, start), { cwd: 'C:\\Users\\sam\\repo' }))];
            case 1:
                _b.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                pane = _b.sent();
                return [4 /*yield*/, pressed(pane, 'progress-open')];
            case 3:
                _b.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'progress', props: __assign(__assign({}, LIST.props), { title: 'Progress', bodyColumns: 80 }), surface: 'desktop' }))];
            case 4:
                stats = _b.sent();
                return [4 /*yield*/, pressed(stats, 'progress-shows-Stats')];
            case 5:
                _b.sent();
                JQ = 'C:/Users/sam/AppData/Local/Microsoft/WinGet/Links/jq.exe';
                PROGRAM = 'C:/Users/sam/.claude/codopus/stats/sum.jq';
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, windowsRuns.find(function (argv) { return argv[0] === JQ && argv.at(-1) === "".concat(chat, "/engine-id.jsonl"); })];
                    }); }); })];
            case 6:
                run = _b.sent();
                expect(run === null || run === void 0 ? void 0 : run.slice(-3)).toEqual(['-f', PROGRAM, "".concat(chat, "/engine-id.jsonl")]);
                expect(files.get(PROGRAM)).toContain('def ms:');
                return [4 /*yield*/, stats.unmount()];
            case 7:
                _b.sent();
                return [4 /*yield*/, pane.unmount()];
            case 8:
                _b.sent();
                return [2 /*return*/];
        }
    });
}); });
test('Stats opens from the switch at the top of Progress, beside its own page and the leaderboard, and adds up this chat\'s work from its records: tokens, work, time saved, cost', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, opened, tabs, holding, M, now, chat, subs, _i, _b, _c, id, from, to, output, pane, _d, stats, _e, _f, _g, _h, _j, _k, _l, _m, _o, value, _p, _q, _r, _s, _t, _u, _v, _w, _x, helpers, _y, _z, _0, _1, _2, _3, _4, _5, _6, all, _loop_1, _7, _8, one, _9, _10, _11, path, text, _12, _13;
    var _this = this;
    var _14, _15, _16, _17, _18, _19, _20, _21, _22;
    return __generator(this, function (_23) {
        switch (_23.label) {
            case 0:
                _a = world(on), files = _a.files, opened = _a.opened, tabs = _a.tabs, holding = _a.held;
                M = 60000;
                now = 1700000000000;
                chat = "".concat(HOME, "/.claude/projects/-repo");
                subs = "".concat(chat, "/engine-id/subagents");
                files.set("".concat(chat, "/engine-id.jsonl"), '{}');
                files.set("".concat(chat, "/engine-id.jsonl.sum"), JSON.stringify({ s: [[now - 30 * M, now]], u: [], d: [], turns: [[now - 30 * M, now - 30 * M + 20000]] }));
                // Two pieces of work that ran side by side for ten minutes
                for (_i = 0, _b = [['w1', now - 30 * M, now - 10 * M, 1000000], ['w2', now - 20 * M, now - 10 * M, 500000]]; _i < _b.length; _i++) {
                    _c = _b[_i], id = _c[0], from = _c[1], to = _c[2], output = _c[3];
                    files.set("".concat(subs, "/agent-").concat(id, ".jsonl"), '{}');
                    files.set("".concat(subs, "/agent-").concat(id, ".meta.json"), JSON.stringify({ description: "Work ".concat(id), spawnDepth: 1, finished: true }));
                    files.set("".concat(subs, "/agent-").concat(id, ".jsonl.sum"), JSON.stringify({ s: [[from, to]], u: [["m-".concat(id), 'claude-opus-5-5', from + M, 0, 0, 0, 0, 0, 0, output]], d: [[from + M, 'Do it', 'done', '']] }));
                }
                // and a helper the first started, at work beside both of them and on past them
                files.set("".concat(subs, "/agent-h1.jsonl"), '{}');
                files.set("".concat(subs, "/agent-h1.meta.json"), JSON.stringify({ description: 'Read the files', spawnDepth: 2, parentAgentId: 'w1', finished: true }));
                files.set("".concat(subs, "/agent-h1.jsonl.sum"), JSON.stringify({ s: [[now - 15 * M, now - 5 * M]], u: [], d: [] }));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _23.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))
                    // Progress alone in the panel's header holds all three: no button of Stats' or the leaderboard's own
                ];
            case 2:
                pane = _23.sent();
                // Progress alone in the panel's header holds all three: no button of Stats' or the leaderboard's own
                _d = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 3:
                // Progress alone in the panel's header holds all three: no button of Stats' or the leaderboard's own
                _d.apply(void 0, [(_23.sent()).filter(function (one) { return /^(stats|board)-open/.test(String(one.key)); })]).toEqual([]);
                return [4 /*yield*/, pressed(pane, 'progress-open')];
            case 4:
                _23.sent();
                expect(opened).toContain('progress');
                expect(tabs).toContain('progress: Progress');
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'progress', props: __assign(__assign({}, LIST.props), { title: 'Progress', bodyColumns: 80 }), surface: 'desktop' }))];
            case 5:
                stats = _23.sent();
                _e = expect;
                return [4 /*yield*/, keyed(stats, 'progress-shows-Leaderboard')];
            case 6:
                _e.apply(void 0, [(_14 = (_23.sent())) === null || _14 === void 0 ? void 0 : _14.props.label]).toBe('Leaderboard');
                return [4 /*yield*/, pressed(stats, 'progress-shows-Stats')];
            case 7:
                _23.sent();
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, stats.find({ type: 'Text', text: /^Stats$/ })];
                    }); }); })];
            case 8:
                _f.apply(void 0, [_23.sent()]).toBeDefined();
                // At the top, what is counted: this chat, today, each chosen one filled and bold
                _g = expect;
                return [4 /*yield*/, stats.find({ type: 'Text', text: /^This chat$/ })];
            case 9:
                // At the top, what is counted: this chat, today, each chosen one filled and bold
                _g.apply(void 0, [(_15 = (_23.sent())) === null || _15 === void 0 ? void 0 : _15.props.bold]).toBe(true);
                _h = expect;
                return [4 /*yield*/, stats.find({ type: 'Text', text: 'Today' })];
            case 10:
                _h.apply(void 0, [(_16 = (_23.sent())) === null || _16 === void 0 ? void 0 : _16.props.bold]).toBe(true);
                _j = expect;
                return [4 /*yield*/, keyed(stats, 'scope-All chats')];
            case 11:
                _j.apply(void 0, [(_17 = (_23.sent())) === null || _17 === void 0 ? void 0 : _17.props.label]).toBe('All chats');
                // Once read: 1.5M output tokens on Opus 5.5 at $20 a million, two pieces finished, two to-dos, 40 minutes of work (the tasks' 30
                // and the helper's 10 beside them) in 25
                _k = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, stats.find({ type: 'Text', text: 'Saved by running at once' })];
                    }); }); })];
            case 12:
                // Once read: 1.5M output tokens on Opus 5.5 at $20 a million, two pieces finished, two to-dos, 40 minutes of work (the tasks' 30
                // and the helper's 10 beside them) in 25
                _k.apply(void 0, [_23.sent()]).toBeDefined();
                _l = expect;
                return [4 /*yield*/, stats.find({ type: 'Text', text: 'Opus 5.5' })];
            case 13:
                _l.apply(void 0, [_23.sent()]).toBeDefined();
                _m = expect;
                return [4 /*yield*/, stats.find({ type: 'Text', text: '1.5M' })];
            case 14:
                _m.apply(void 0, [_23.sent()]).toBeDefined();
                _o = expect;
                return [4 /*yield*/, stats.find({ type: 'Text', text: '$30.00' })];
            case 15:
                _o.apply(void 0, [_23.sent()]).toBeDefined();
                value = function (name) { return __awaiter(_this, void 0, void 0, function () {
                    var rows;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, stats.findAll({ type: 'Text' })];
                            case 1:
                                rows = (_a.sent()).map(function (one) { return one.text; });
                                return [2 /*return*/, rows[rows.indexOf(name) + 1]];
                        }
                    });
                }); };
                // The headline: time saved, cost, work done
                _p = expect;
                return [4 /*yield*/, value('15m')];
            case 16:
                // The headline: time saved, cost, work done
                _p.apply(void 0, [_23.sent()]).toBe('time saved');
                _q = expect;
                return [4 /*yield*/, value('Tasks done')];
            case 17:
                _q.apply(void 0, [_23.sent()]).toBe('2');
                _r = expect;
                return [4 /*yield*/, value('To-dos done')];
            case 18:
                _r.apply(void 0, [_23.sent()]).toBe('2');
                _s = expect;
                return [4 /*yield*/, value('Time of work')];
            case 19:
                _s.apply(void 0, [_23.sent()]).toBe('40m');
                _t = expect;
                return [4 /*yield*/, value('Time on the clock')];
            case 20:
                _t.apply(void 0, [_23.sent()]).toBe('25m');
                _u = expect;
                return [4 /*yield*/, value('Saved by running at once')];
            case 21:
                _u.apply(void 0, [_23.sent()]).toBe('15m');
                // 40 minutes of work in 25 of real time: 1.6 hours of work for each hour, and the tokens by kind, each a share of all
                _v = expect;
                return [4 /*yield*/, value('Efficiency')];
            case 22:
                // 40 minutes of work in 25 of real time: 1.6 hours of work for each hour, and the tokens by kind, each a share of all
                _v.apply(void 0, [_23.sent()]).toBe('1.60×');
                // The tasks and the helper each counted as itself: three at work at once, on one timeline with no strip under it
                _w = expect;
                return [4 /*yield*/, stats.find({ type: 'Text', text: 'Up to 3 at work at once' })];
            case 23:
                // The tasks and the helper each counted as itself: three at work at once, on one timeline with no strip under it
                _w.apply(void 0, [_23.sent()]).toBeDefined();
                _x = expect;
                return [4 /*yield*/, stats.findAll({ type: 'Svg' })];
            case 24:
                _x.apply(void 0, [(_23.sent()).map(function (one) { return String(one.props.alt); }).filter(function (alt) { return /timeline|at once/.test(alt); })]).toEqual(['3 tasks and helpers on a timeline']);
                helpers = ['Helpers that worked', 'Time of tasks, on their own', 'Time of helpers'];
                _y = expect;
                return [4 /*yield*/, Promise.all(helpers.map(value))];
            case 25:
                _y.apply(void 0, [_23.sent()]).toEqual(['1', '30m', '10m']);
                // The model that used the most tokens
                _z = expect;
                return [4 /*yield*/, value('Favourite model')];
            case 26:
                // The model that used the most tokens
                _z.apply(void 0, [_23.sent()]).toBe('Opus 5.5');
                _0 = expect;
                return [4 /*yield*/, value('Cache reads')];
            case 27:
                _0.apply(void 0, [_23.sent()]).toBe('0% · 0');
                _1 = expect;
                return [4 /*yield*/, value('Written by the models')];
            case 28:
                _1.apply(void 0, [_23.sent()]).toBe('100% · 1.5M');
                _2 = expect;
                return [4 /*yield*/, value('$30.00')];
            case 29:
                _2.apply(void 0, [_23.sent()]).toBe('API cost');
                // Four ranges to count over, today chosen
                _3 = expect;
                return [4 /*yield*/, keyed(stats, 'range-7 days')];
            case 30:
                // Four ranges to count over, today chosen
                _3.apply(void 0, [(_18 = (_23.sent())) === null || _18 === void 0 ? void 0 : _18.props.label]).toBe('7 days');
                _4 = expect;
                return [4 /*yield*/, keyed(stats, 'range-30 days')];
            case 31:
                _4.apply(void 0, [(_19 = (_23.sent())) === null || _19 === void 0 ? void 0 : _19.props.label]).toBe('30 days');
                // From the person's message to the chat's last response or tool result before the next message: 20 seconds here
                _5 = expect;
                return [4 /*yield*/, value('Chat time per message, on average')];
            case 32:
                // From the person's message to the chat's last response or tool result before the next message: 20 seconds here
                _5.apply(void 0, [_23.sent()]).toBe('20s');
                _6 = expect;
                return [4 /*yield*/, stats.find({ type: 'Text', text: /^A message’s time runs from when the chat takes it to the chat’s last step/ })];
            case 33:
                _6.apply(void 0, [_23.sent()]).toBeDefined();
                // The sums are kept, so the transcripts are read again only when they change
                expect(JSON.parse((_20 = files.get("".concat(MEMORY, "/stats/chats/engine-id.json"))) !== null && _20 !== void 0 ? _20 : '{}').head.folder).toBe(chat);
                all = JSON.parse((_21 = files.get("".concat(MEMORY, "/stats/all.json"))) !== null && _21 !== void 0 ? _21 : '{}');
                delete all.mv;
                _loop_1 = function (one) {
                    (['ownMs', 'kidMs', 'kids'].forEach(function (name) { return delete one.part[name]; }), Object.assign(one.part, { added: 35 * M, most: 2 }));
                };
                // (as such a month added up: each task's time with its helpers' as one, so 35 minutes, two at once at most)
                for (_7 = 0, _8 = Object.values(all.months); _7 < _8.length; _7++) {
                    one = _8[_7];
                    _loop_1(one);
                }
                files.set("".concat(MEMORY, "/stats/all.json"), JSON.stringify(all));
                for (_9 = 0, _10 = __spreadArray([], files, true).filter(function (_a) {
                    var path = _a[0];
                    return path.startsWith("".concat(MEMORY, "/stats/months/"));
                }); _9 < _10.length; _9++) {
                    _11 = _10[_9], path = _11[0], text = _11[1];
                    files.set(path, text.replace(/,"hm":\[[^\]]*\]/g, '').replace(/,"o":\[[\d,]*\],"h":\[[\d,[\]]*\]\]/g, '').replace(/,"h":\[[\d,[\]]*\]\]/g, ''));
                }
                expect(__spreadArray([], files, true).filter(function (_a) {
                    var path = _a[0];
                    return path.startsWith("".concat(MEMORY, "/stats/months/"));
                }).some(function (_a) {
                    var text = _a[1];
                    return text.includes('"h"');
                })).toBe(false);
                files.set('hold:jq', '');
                return [4 /*yield*/, pressed(stats, 'scope-All chats')];
            case 34:
                _23.sent();
                _12 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, value('Time of work')];
                            case 1: return [2 /*return*/, ((_a.sent()) === '40m' ? true : undefined)];
                        }
                    }); }); })];
            case 35:
                _12.apply(void 0, [_23.sent()]).toBe(true);
                _13 = expect;
                return [4 /*yield*/, stats.find({ type: 'Text', text: 'Up to 3 at work at once' })];
            case 36:
                _13.apply(void 0, [_23.sent()]).toBeDefined();
                expect(JSON.parse((_22 = files.get("".concat(MEMORY, "/stats/all.json"))) !== null && _22 !== void 0 ? _22 : '{}').mv).toBe(2);
                expect(__spreadArray([], holding.keys(), true).filter(function (id) { return id.startsWith('jq:'); })).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
test('Stats keeps what it summed in files the engine reads whole, however much a chat did, and opened again adds nothing up twice: a transcript is summed again only once it changes', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, holding, M, now, chat, subs, sumOf, i, older, stats, value, _b, _c, kept, looked, first, _d, _e, _f, _g, second, _h, _j, _k, _l, _m, _o;
    var _p, _q, _r;
    var _this = this;
    var _s, _t, _u, _v, _w;
    return __generator(this, function (_x) {
        switch (_x.label) {
            case 0:
                _a = world(on), files = _a.files, clock = _a.clock, holding = _a.held;
                M = 60000;
                now = 1700000000000;
                chat = "".concat(HOME, "/.claude/projects/-repo");
                subs = "".concat(chat, "/engine-id/subagents");
                files.set("".concat(chat, "/engine-id.jsonl"), '{}');
                sumOf = function (i, more) {
                    if (more === void 0) { more = 0; }
                    return JSON.stringify({ s: [[now - 30 * M, now - 10 * M]], u: Array.from({ length: 1800 + more }, function (_, k) { return ["m-".concat(i, "-").concat(k), 'claude-opus-5-5', now - 30 * M + k * 500, 0, 0, 0, 0, 0, 0, 100]; }), d: [] });
                };
                for (i = 0; i < 40; i++) {
                    files.set("".concat(subs, "/agent-w").concat(i, ".jsonl"), '{}');
                    files.set("".concat(subs, "/agent-w").concat(i, ".meta.json"), JSON.stringify({ description: "Work ".concat(i), spawnDepth: 1, finished: true }));
                    files.set("".concat(subs, "/agent-w").concat(i, ".jsonl.sum"), sumOf(i));
                }
                expect(__spreadArray([], files, true).filter(function (_a) {
                    var path = _a[0];
                    return path.endsWith('.sum');
                }).reduce(function (sum, _a) {
                    var text = _a[1];
                    return sum + text.length;
                }, 0)).toBeGreaterThan(4194304);
                older = JSON.stringify({ v: 5, folder: chat, files: (_p = {}, _p["".concat(subs, "/agent-w0.jsonl")] = { size: 1, mtime: 0, sum: JSON.parse(sumOf(0).replaceAll(',100]', ',200]')) }, _p) });
                files.set("".concat(MEMORY, "/stats/engine-id.json"), older);
                files.set("mtime:".concat(MEMORY, "/stats/engine-id.json"), String(now));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _x.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'progress', props: __assign(__assign({}, LIST.props), { title: 'Progress', bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                stats = _x.sent();
                return [4 /*yield*/, pressed(stats, 'progress-shows-Stats')];
            case 3:
                _x.sent();
                value = function (name) { return __awaiter(_this, void 0, void 0, function () {
                    var rows;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, stats.findAll({ type: 'Text' })];
                            case 1:
                                rows = (_a.sent()).map(function (one) { return one.text; });
                                return [2 /*return*/, rows[rows.indexOf(name) + 1]];
                        }
                    });
                }); };
                return [4 /*yield*/, pressed(stats, 'scope-All chats')];
            case 4:
                _x.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, value('Tasks done')];
                            case 1: return [2 /*return*/, ((_a.sent()) === '40' ? true : undefined)];
                        }
                    }); }); })];
            case 5:
                _b.apply(void 0, [_x.sent()]).toBe(true);
                _c = expect;
                return [4 /*yield*/, value('Written by the models')];
            case 6:
                _c.apply(void 0, [_x.sent()]).toBe('100% · 7.4M');
                // A chat still on that older Codopus goes on using its own file, which is left as it was
                expect(files.get("".concat(MEMORY, "/stats/engine-id.json"))).toBe(older);
                kept = function () { return __spreadArray([], files, true).filter(function (_a) {
                    var path = _a[0];
                    return path.startsWith("".concat(MEMORY, "/stats/")) && path.endsWith('.json') && path !== "".concat(MEMORY, "/stats/engine-id.json");
                }); };
                expect(kept().length).toBeGreaterThan(4);
                expect(kept().filter(function (_a) {
                    var text = _a[1];
                    return text.length > 2000000;
                })).toEqual([]);
                expect(kept().filter(function (_a) {
                    var path = _a[0];
                    return /\/stats\/days\/\d+\.1\.json$/.test(path);
                }).length).toBe(1);
                // Minutes later the records are looked at again: nothing changed, so no transcript is summed (a sum asked for now would be held)
                files.set('hold:jq', '');
                looked = function () { var _a; return Number(JSON.parse((_a = files.get("".concat(MEMORY, "/stats/all.json"))) !== null && _a !== void 0 ? _a : '{}').at); };
                first = looked();
                return [4 /*yield*/, clock.advance(2 * M)];
            case 7:
                _x.sent();
                _e = (_d = stats).press;
                _q = {};
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, stats.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return one.props.label === '7 days'; })];
                        }
                    }); }); })];
            case 8: return [4 /*yield*/, _e.apply(_d, [(_q.key = (_t = (_s = (_x.sent())) === null || _s === void 0 ? void 0 : _s.key) !== null && _t !== void 0 ? _t : '', _q)])];
            case 9:
                _x.sent();
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (looked() > first ? true : undefined)];
                    }); }); })];
            case 10:
                _f.apply(void 0, [_x.sent()]).toBe(true);
                expect(__spreadArray([], holding.keys(), true).filter(function (id) { return id.startsWith('jq:'); })).toEqual([]);
                _g = expect;
                return [4 /*yield*/, value('Tasks done')];
            case 11:
                _g.apply(void 0, [_x.sent()]).toBe('40');
                // One transcript grew: it alone is summed again, and the figures follow
                files.set("".concat(subs, "/agent-w7.jsonl.sum"), sumOf(7, 1800));
                files.set("mtime:".concat(subs, "/agent-w7.jsonl"), '9');
                second = looked();
                return [4 /*yield*/, clock.advance(2 * M)];
            case 12:
                _x.sent();
                _j = (_h = stats).press;
                _r = {};
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, stats.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return one.props.label === '30 days'; })];
                        }
                    }); }); })];
            case 13: return [4 /*yield*/, _j.apply(_h, [(_r.key = (_v = (_u = (_x.sent())) === null || _u === void 0 ? void 0 : _u.key) !== null && _v !== void 0 ? _v : '', _r)])];
            case 14:
                _x.sent();
                _k = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (holding.has("jq:".concat(subs, "/agent-w7.jsonl")) ? true : undefined)];
                    }); }); })];
            case 15:
                _k.apply(void 0, [_x.sent()]).toBe(true);
                expect(__spreadArray([], holding.keys(), true).filter(function (id) { return id.startsWith('jq:'); })).toEqual(["jq:".concat(subs, "/agent-w7.jsonl")]);
                files.delete('hold:jq');
                (_w = holding.get("jq:".concat(subs, "/agent-w7.jsonl"))) === null || _w === void 0 ? void 0 : _w('');
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (looked() > second ? true : undefined)];
                    }); }); })];
            case 16:
                _l.apply(void 0, [_x.sent()]).toBe(true);
                _m = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, value('Written by the models')];
                            case 1: return [2 /*return*/, ((_a.sent()) === '100% · 7.4M' ? undefined : value('Written by the models'))];
                        }
                    }); }); })];
            case 17:
                _m.apply(void 0, [_x.sent()]).toBe('100% · 7.6M');
                // Days after the last chat on the older Codopus wrote its file, it is cleared away
                files.set("mtime:".concat(MEMORY, "/stats/engine-id.json"), String(now - 4 * 1440 * M));
                return [4 /*yield*/, clock.advance(2 * M)];
            case 18:
                _x.sent();
                return [4 /*yield*/, pressed(stats, 'scope-This chat')];
            case 19:
                _x.sent();
                _o = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (files.has("".concat(MEMORY, "/stats/engine-id.json")) ? undefined : true)];
                    }); }); })];
            case 20:
                _o.apply(void 0, [_x.sent()]).toBe(true);
                return [2 /*return*/];
        }
    });
}); });
// The progress folder of a made-up shop: a north star, two goals, three areas (one under no goal, each with steps once kept), and one area's entries: a task at
// work, a result set aside with its reason, a milestone with its picture, and two tasks of a day
var progressFiles = function (files) {
    var P = "".concat(MEMORY, "/progress");
    files.set("".concat(P, "/picture.json"), JSON.stringify({ star: { text: 'A shop that sells seeds to every garden', said: '2023-11-01' }, goals: [{ id: 'g-grow', name: 'More gardens', words: '', said: '' }, { id: 'g-calm', name: 'A calm company', words: '', said: '' }], updated: '' }));
    var next = function (id, text, state) { return ({ id: id, text: text, state: state, at: '' }); };
    files.set("".concat(P, "/areas.json"), JSON.stringify({ areas: [
            { id: 'seed-shop', name: 'Seed shop', goal: 'g-grow', aim: 'Seeds bought in two taps.', next: [next('n1', 'Card form works on phones', 'open'), next('n2', 'Saved addresses show first', 'done'), next('n3', 'Seeds by post abroad', 'aside')], updated: '' },
            { id: 'books', name: 'Bookkeeping', goal: 'g-calm', aim: 'The books close each month.', next: [next('n4', 'Monthly report sent by itself', 'open')], updated: '' },
            { id: 'cafe', name: 'Cafe menu', goal: '', aim: '', next: [], updated: '' },
        ] }));
    var entry = function (task, title, at, kind, more) {
        if (more === void 0) { more = {}; }
        return (__assign({ task: task, title: title, at: at, kind: kind, outcome: '', report: '', pictures: [], live: '', reason: '' }, more));
    };
    files.set("".concat(P, "/areas/seed-shop.json"), JSON.stringify({ entries: [
            entry('a1', 'Seed photos on every page', '2023-11-14T20:00:00Z', 'task'),
            entry('t2', 'Seed scanner tried in the shed', '2023-11-13T12:00:00Z', 'aside', { report: 'r-scan', reason: 'Good data, but not now.' }),
            entry('t3', 'Checkout in two taps', '2023-11-12T12:00:00Z', 'milestone', { report: 'r-pay', pictures: ["".concat(MEMORY, "/reports/r-pay/checkout.png")], live: 'https://example.com/shop', outcome: 'Most buyers pay in under a minute' }),
            entry('t4', 'Read the old orders', '2023-11-12T10:00:00Z', 'task'),
            entry('t5', 'Plan the seed pages', '2023-11-12T09:00:00Z', 'task'),
        ] }));
    files.set("".concat(P, "/areas/books.json"), JSON.stringify({ entries: [entry('t6', 'October books closed', '2023-11-02T12:00:00Z', 'milestone')] }));
    files.set("".concat(P, "/areas/cafe.json"), JSON.stringify({ entries: [entry('t7', 'Menu printed', '2023-10-20T12:00:00Z', 'task')] }));
    for (var _i = 0, _a = [['r-pay', 'Checkout in two taps', 'checkout.png'], ['r-scan', 'Seed scanner tried', '']]; _i < _a.length; _i++) {
        var _b = _a[_i], id = _b[0], title = _b[1], picture = _b[2];
        files.set("".concat(MEMORY, "/reports/").concat(id, "/meta.json"), JSON.stringify({ id: id, title: title, subject: 'Shop', at: 1699000000000, chat: 'c', chatId: 'c', folder: '/repo', gist: 'Done.', files: picture ? [picture] : [], agent: '' }));
        files.set("".concat(MEMORY, "/reports/").concat(id, "/report.md"), 'Done.\n');
        // with the result's small copy, and the smaller one a row shows
        if (picture)
            for (var _c = 0, _d = [picture, "thumbs/".concat(picture, ".jpg"), "thumbs/".concat(picture, ".small.jpg")]; _c < _d.length; _c++) {
                var path = _d[_c];
                files.set("".concat(MEMORY, "/reports/").concat(id, "/").concat(path), 'jpg');
            }
    }
};
test('the Progress tab opens from its button beside Results: one month\'s chart under the north star whose rows are the areas, a square for each result, an earlier month a press away, an area opened with its timeline and no next steps, and nothing says anything waits', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var sips, bytes, complete, _a, files, opened, tabs, submitted, clock, completed, _i, _b, n, pane, _c, tab, texts, head, _d, _e, _f, _g, strips, _h, _j, _k, _l, _m, _o, id, _p, _q, _r, text, _s, _t, _u, id, _v, _w, _x, _y, _z, _0, P, extra, _1, extra_1, one, _2, _3, _4, _5, _6, _7, _8, _9, _10, text, _11, _12, _13, _14, text, _15, _16, _17, _18, text, _19, _20, _21, _22, _23, _24, _25, _26, _27, _28, _29, recount, starHead, _30, picks, _31, _32, text, _33, _34, text, _35, _36, _37, said, _38, _39, _40, _41, _42, text, _43, _44, _45, _46, _47, _48, _49, _50, _51, text, _52, _53, _54, _55, _56, _57, _58;
    var _59, _60;
    var _this = this;
    var _61, _62, _63, _64, _65, _66, _67, _68;
    return __generator(this, function (_69) {
        switch (_69.label) {
            case 0:
                sips = function (argv) { return (argv.join(' ').startsWith('sips -g') ? 'pixelWidth: 480\npixelHeight: 300' : ''); };
                bytes = function (path) { return (path.includes('/thumbs/') ? 'B'.repeat(path.endsWith('.small.jpg') ? 4000 : 30000) : undefined); };
                complete = function (e) { var _a; return (((_a = e.system) === null || _a === void 0 ? void 0 : _a.includes('north star for one month')) ? JSON.stringify({ text: e.prompt.includes('The month: October 2023') ? 'A menu people come back for' : 'Seeds in every garden', own: false }) : undefined); };
                _a = world(on, { sips: sips, bytes: bytes, complete: complete }), files = _a.files, opened = _a.opened, tabs = _a.tabs, submitted = _a.submitted, clock = _a.clock, completed = _a.completed;
                progressFiles(files);
                // Past results still being sorted: 10 read in, 4 left in the queue
                files.set("".concat(MEMORY, "/progress/backfilled"), '2023-11-14T10:00:00Z\n10\n');
                for (_i = 0, _b = [1, 2, 3, 4]; _i < _b.length; _i++) {
                    n = _b[_i];
                    files.set("".concat(MEMORY, "/progress/queue/00169999999000").concat(n, "-x.json"), JSON.stringify({ kind: 'result', at: 0, chat: '', task: '', report: "r".concat(n), title: '', topic: '', files: [], text: 'Old work.', isBackfill: true }));
                }
                // A kept result that was never counted, as its task had reported before: read in again once, only to be counted
                files.set("".concat(MEMORY, "/reports/r-more/meta.json"), JSON.stringify({ id: 'r-more', title: 'Checkout tried on phones', subject: 'Shop', at: 1699000100000, chat: 'c', chatId: 'c', folder: '/repo', gist: 'Done.', files: [], agent: 't3' }));
                files.set("".concat(MEMORY, "/reports/r-more/report.md"), 'Done.\n');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _69.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Seed photos on every page', prompt: 'Put seed photos on every page.' }))];
            case 2:
                _69.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 3:
                pane = _69.sent();
                _c = expect;
                return [4 /*yield*/, keyed(pane, 'progress-open')];
            case 4:
                _c.apply(void 0, [(_61 = (_69.sent())) === null || _61 === void 0 ? void 0 : _61.props.label]).toBe('Progress');
                return [4 /*yield*/, pressed(pane, 'progress-open')];
            case 5:
                _69.sent();
                expect(opened).toContain('progress');
                expect(tabs).toContain('progress: Progress');
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'progress', props: __assign(__assign({}, LIST.props), { title: 'Progress', bodyColumns: 104 }), surface: 'desktop' }))];
            case 6:
                tab = _69.sent();
                texts = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, tab.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); })
                            // The chart is the areas themselves: the north star on top, then a row for each area worked on this month with its results, the
                            // one at work in purple, each opened by the press beside it; the menu, last touched in October, is not among them
                            // (this month's north star the one kept until its own is picked, with nothing said of whose it is)
                        ];
                    }
                }); }); };
                head = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return String(one.props.alt).includes('Results a day in'); })];
                    }
                }); }); };
                _d = expect;
                _e = String;
                return [4 /*yield*/, until(head)];
            case 7:
                _d.apply(void 0, [_e.apply(void 0, [(_62 = (_69.sent())) === null || _62 === void 0 ? void 0 : _62.props.alt])]).toContain('Seed shop: 5 results in November 2023, working now.');
                _f = expect;
                _g = String;
                return [4 /*yield*/, head()];
            case 8:
                _f.apply(void 0, [_g.apply(void 0, [(_63 = (_69.sent())) === null || _63 === void 0 ? void 0 : _63.props.alt])]).toMatch(/^“A shop that sells seeds to every garden” Results a day in November 2023/);
                strips = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return String(one.props.source); }).join('\n')];
                    }
                }); }); };
                _h = expect;
                return [4 /*yield*/, strips()];
            case 9:
                _h.apply(void 0, [(_69.sent()).length]).toBeLessThanOrEqual(131072);
                _j = expect;
                return [4 /*yield*/, strips()];
            case 10:
                _j.apply(void 0, [_69.sent()]).toMatch(/fill="#8A63F0" font-weight="600">Seed shop</);
                _k = expect;
                return [4 /*yield*/, strips()];
            case 11:
                _k.apply(void 0, [_69.sent()]).toContain('>Bookkeeping</text>');
                _l = expect;
                return [4 /*yield*/, strips()];
            case 12:
                _l.apply(void 0, [_69.sent()]).not.toContain('>Cafe menu</text>');
                _m = 0, _o = ['seed-shop', 'books'];
                _69.label = 13;
            case 13:
                if (!(_m < _o.length)) return [3 /*break*/, 16];
                id = _o[_m];
                _p = expect;
                return [4 /*yield*/, keyed(tab, "progress-area-".concat(id))];
            case 14:
                _p.apply(void 0, [_69.sent()]).toBeDefined();
                _69.label = 15;
            case 15:
                _m++;
                return [3 /*break*/, 13];
            case 16:
                _q = 0, _r = ['More gardens', 'A calm company', 'No goal', '1 area', 'Working', 'Seed photos on every page', 'October books closed'];
                _69.label = 17;
            case 17:
                if (!(_q < _r.length)) return [3 /*break*/, 20];
                text = _r[_q];
                _s = expect;
                return [4 /*yield*/, texts()];
            case 18:
                _s.apply(void 0, [_69.sent()]).toContain(text);
                _69.label = 19;
            case 19:
                _q++;
                return [3 /*break*/, 17];
            case 20:
                _t = 0, _u = ['seed-shop', 'books'];
                _69.label = 21;
            case 21:
                if (!(_t < _u.length)) return [3 /*break*/, 24];
                id = _u[_t];
                _v = expect;
                return [4 /*yield*/, keyed(tab, "progress-boxname-".concat(id))];
            case 22:
                _v.apply(void 0, [_69.sent()]).toBeDefined();
                _69.label = 23;
            case 23:
                _t++;
                return [3 /*break*/, 21];
            case 24:
                _w = expect;
                return [4 /*yield*/, keyed(tab, 'progress-boxname-cafe')];
            case 25:
                _w.apply(void 0, [_69.sent()]).toBeUndefined();
                _x = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
                            case 1: return [2 /*return*/, ((_a.sent()).some(function (one) { return one.props.alt === 'Seed shop' && String(one.props.source).includes('base64,BBBB'); }) ? true : undefined)];
                        }
                    }); }); })];
            case 26:
                _x.apply(void 0, [_69.sent()]).toBe(true);
                _y = expect;
                _0 = (_z = JSON).stringify;
                return [4 /*yield*/, tab.drawn()];
            case 27:
                _y.apply(void 0, [_0.apply(_z, [_69.sent()])]).not.toMatch(/\bnext\b/i);
                P = "".concat(MEMORY, "/progress");
                extra = [1, 2, 3, 4, 5, 6, 7].map(function (n) { return ({ id: "x".concat(n), name: "Extra ".concat(n), goal: '', aim: '', next: [], updated: '' }); });
                files.set("".concat(P, "/areas.json"), JSON.stringify({ areas: __spreadArray(__spreadArray([], JSON.parse((_64 = files.get("".concat(P, "/areas.json"))) !== null && _64 !== void 0 ? _64 : '{}').areas, true), extra, true) }));
                for (_1 = 0, extra_1 = extra; _1 < extra_1.length; _1++) {
                    one = extra_1[_1];
                    files.set("".concat(P, "/areas/").concat(one.id, ".json"), JSON.stringify({ entries: [{ task: "t-".concat(one.id), title: "Did ".concat(one.name), at: '2023-11-10T12:00:00Z', kind: 'task', outcome: '', report: '', pictures: [], live: '', reason: '' }] }));
                }
                // An earlier month is a press away, with its own areas: only the menu was worked on in October; and this month a press back
                _2 = expect;
                return [4 /*yield*/, texts()];
            case 28:
                // An earlier month is a press away, with its own areas: only the menu was worked on in October; and this month a press back
                _2.apply(void 0, [_69.sent()]).toContain('November 2023');
                return [4 /*yield*/, pressed(tab, 'progress-month-earlier')];
            case 29:
                _69.sent();
                _3 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('October 2023') ? true : undefined)];
                        }
                    }); }); })];
            case 30:
                _3.apply(void 0, [_69.sent()]).toBe(true);
                // (with no north star, as none was picked for it yet)
                _4 = expect;
                _5 = String;
                return [4 /*yield*/, head()];
            case 31:
                // (with no north star, as none was picked for it yet)
                _4.apply(void 0, [_5.apply(void 0, [(_65 = (_69.sent())) === null || _65 === void 0 ? void 0 : _65.props.alt])]).toMatch(/^Results a day in October 2023/);
                _6 = expect;
                return [4 /*yield*/, strips()];
            case 32:
                _6.apply(void 0, [_69.sent()]).toContain('>Cafe menu</text>');
                _7 = expect;
                return [4 /*yield*/, strips()];
            case 33:
                _7.apply(void 0, [_69.sent()]).not.toContain('>Seed shop</text>');
                _8 = expect;
                return [4 /*yield*/, keyed(tab, 'progress-area-cafe')];
            case 34:
                _8.apply(void 0, [_69.sent()]).toBeDefined();
                _9 = 0, _10 = ['Menu printed'];
                _69.label = 35;
            case 35:
                if (!(_9 < _10.length)) return [3 /*break*/, 38];
                text = _10[_9];
                _11 = expect;
                return [4 /*yield*/, texts()];
            case 36:
                _11.apply(void 0, [_69.sent()]).toContain(text);
                _69.label = 37;
            case 37:
                _9++;
                return [3 /*break*/, 35];
            case 38:
                _12 = expect;
                return [4 /*yield*/, keyed(tab, 'progress-boxname-cafe')];
            case 39:
                _12.apply(void 0, [_69.sent()]).toBeDefined();
                _13 = 0, _14 = ['More gardens', 'Seed photos on every page'];
                _69.label = 40;
            case 40:
                if (!(_13 < _14.length)) return [3 /*break*/, 43];
                text = _14[_13];
                _15 = expect;
                return [4 /*yield*/, texts()];
            case 41:
                _15.apply(void 0, [_69.sent()]).not.toContain(text);
                _69.label = 42;
            case 42:
                _13++;
                return [3 /*break*/, 40];
            case 43: return [4 /*yield*/, pressed(tab, 'progress-month-later')];
            case 44:
                _69.sent();
                _16 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('November 2023') ? true : undefined)];
                        }
                    }); }); })];
            case 45:
                _16.apply(void 0, [_69.sent()]).toBe(true);
                _17 = 0, _18 = ['Other', 'Extra 6, Extra 7', '2 areas', '8 areas'];
                _69.label = 46;
            case 46:
                if (!(_17 < _18.length)) return [3 /*break*/, 49];
                text = _18[_17];
                _19 = expect;
                return [4 /*yield*/, texts()];
            case 47:
                _19.apply(void 0, [_69.sent()]).toContain(text);
                _69.label = 48;
            case 48:
                _17++;
                return [3 /*break*/, 46];
            case 49:
                _20 = expect;
                return [4 /*yield*/, strips()];
            case 50:
                _20.apply(void 0, [_69.sent()]).toContain('>Extra 5</text>');
                _21 = expect;
                return [4 /*yield*/, strips()];
            case 51:
                _21.apply(void 0, [_69.sent()]).not.toContain('>Extra 6</text>');
                return [4 /*yield*/, pressed(tab, 'progress-other-shut')];
            case 52:
                _69.sent();
                _22 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, strips()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('>Extra 7</text>') ? true : undefined)];
                        }
                    }); }); })];
            case 53:
                _22.apply(void 0, [_69.sent()]).toBe(true);
                _23 = expect;
                return [4 /*yield*/, keyed(tab, 'progress-area-x7')];
            case 54:
                _23.apply(void 0, [_69.sent()]).toBeDefined();
                return [4 /*yield*/, pressed(tab, 'progress-other-open')];
            case 55:
                _69.sent();
                _24 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, strips()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('>Extra 7</text>') ? undefined : true)];
                        }
                    }); }); })];
            case 56:
                _24.apply(void 0, [_69.sent()]).toBe(true);
                // The areas under no goal get their boxes by a press on No goal
                _25 = expect;
                return [4 /*yield*/, texts()];
            case 57:
                // The areas under no goal get their boxes by a press on No goal
                _25.apply(void 0, [_69.sent()]).not.toContain('Did Extra 7');
                return [4 /*yield*/, pressed(tab, 'progress-nogoal-shut')];
            case 58:
                _69.sent();
                _26 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Did Extra 7') ? true : undefined)];
                        }
                    }); }); })];
            case 59:
                _26.apply(void 0, [_69.sent()]).toBe(true);
                _27 = expect;
                return [4 /*yield*/, keyed(tab, 'progress-boxname-x7')];
            case 60:
                _27.apply(void 0, [_69.sent()]).toBeDefined();
                // Above the chart, how far the sorting has got: the 4 past results left, the one to count again and the start of the task above
                _28 = expect;
                return [4 /*yield*/, texts()];
            case 61:
                // Above the chart, how far the sorting has got: the 4 past results left, the one to count again and the start of the task above
                _28.apply(void 0, [_69.sent()]).toContain('Sorting your past results into areas: 5 of 10 done. This page fills in as it goes.');
                // Once the sorting starts, the result never counted is queued to be, once, and those with an entry are left alone
                return [4 /*yield*/, clock.advance(5000)];
            case 62:
                // Once the sorting starts, the result never counted is queued to be, once, and those with an entry are left alone
                _69.sent();
                _29 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, files.get("".concat(MEMORY, "/progress/recounted"))];
                    }); }); })];
            case 63:
                _29.apply(void 0, [_69.sent()]).toMatch(/\n1\n$/);
                recount = __spreadArray([], files, true).filter(function (_a) {
                    var path = _a[0], text = _a[1];
                    return path.startsWith("".concat(MEMORY, "/progress/queue/")) && text.includes('"isEntryOnly":true');
                }).map(function (_a) {
                    var text = _a[1];
                    return JSON.parse(text).report;
                });
                expect(recount).toEqual(['r-more']);
                starHead = function (text) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return String(one.props.alt).startsWith(text); })];
                    }
                }); }); };
                _30 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, starHead('“Seeds in every garden” November’s north star, picked from your work')];
                    }); }); })];
            case 64:
                _30.apply(void 0, [_69.sent()]).toBeDefined();
                picks = completed.filter(function (e) { var _a; return (_a = e.system) === null || _a === void 0 ? void 0 : _a.includes('north star for one month'); }).map(function (e) { return e.prompt; });
                expect(picks.map(function (prompt) { var _a; return (_a = /The month: (\w+ \d+)/.exec(prompt)) === null || _a === void 0 ? void 0 : _a[1]; })).toEqual(['October 2023', 'November 2023']);
                for (_31 = 0, _32 = ['- Seed shop (Seeds bought in two taps.): 5 · Seed photos on every page; Seed scanner tried in the shed; Checkout in two taps', '- Bookkeeping (The books close each month.): 1 · October books closed', '- Shop: 3 · ', "The month before's north star (the same words only where this month's work was mostly for the same): A menu people come back for"]; _31 < _32.length; _31++) {
                    text = _32[_31];
                    expect(picks[1]).toContain(text);
                }
                expect(picks[0]).toContain('- Cafe menu: 1 · Menu printed');
                expect(picks[0]).not.toContain('Seed shop');
                _33 = 0, _34 = ['North stars', 'November 2023', 'October 2023', 'Seeds in every garden', 'A menu people come back for'];
                _69.label = 65;
            case 65:
                if (!(_33 < _34.length)) return [3 /*break*/, 68];
                text = _34[_33];
                _35 = expect;
                return [4 /*yield*/, texts()];
            case 66:
                _35.apply(void 0, [_69.sent()]).toContain(text);
                _69.label = 67;
            case 67:
                _33++;
                return [3 /*break*/, 65];
            case 68: return [4 /*yield*/, pressed(tab, 'progress-star-2023-10')];
            case 69:
                _69.sent();
                _36 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, starHead('“A menu people come back for” October’s north star, picked from your work')];
                    }); }); })];
            case 70:
                _36.apply(void 0, [_69.sent()]).toBeDefined();
                return [4 /*yield*/, pressed(tab, 'progress-month-later')];
            case 71:
                _69.sent();
                _37 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, starHead('“Seeds in every garden”')];
                    }); }); })];
            case 72:
                _37.apply(void 0, [_69.sent()]).toBeDefined();
                expect(JSON.parse((_66 = files.get("".concat(P, "/picture.json"))) !== null && _66 !== void 0 ? _66 : '{}').star.text).toBe('Seeds in every garden');
                said = function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _b = (_a = JSON).stringify;
                            return [4 /*yield*/, tab.drawn()];
                        case 1: return [2 /*return*/, _b.apply(_a, [_c.sent()])];
                    }
                }); }); };
                _38 = expect;
                return [4 /*yield*/, said()];
            case 73:
                _38.apply(void 0, [_69.sent()]).not.toMatch(/wait/i);
                _39 = expect;
                return [4 /*yield*/, said()];
            case 74:
                _39.apply(void 0, [(_69.sent()).length]).toBeLessThan(230000);
                // An area opened: its aim, what was done in numbers, and its timeline with the task at work, what was set aside and why, and the milestone
                return [4 /*yield*/, pressed(tab, 'progress-area-seed-shop')];
            case 75:
                // An area opened: its aim, what was done in numbers, and its timeline with the task at work, what was set aside and why, and the milestone
                _69.sent();
                _40 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Seeds bought in two taps.') ? true : undefined)];
                        }
                    }); }); })];
            case 76:
                _40.apply(void 0, [_69.sent()]).toBe(true);
                _41 = 0, _42 = ['3 done', '1 aside', 'Done', 'set aside', 'Good data, but not now.', 'Checkout in two taps', 'live', 'Most buyers pay in under a minute'];
                _69.label = 77;
            case 77:
                if (!(_41 < _42.length)) return [3 /*break*/, 80];
                text = _42[_41];
                _43 = expect;
                return [4 /*yield*/, texts()];
            case 78:
                _43.apply(void 0, [_69.sent()]).toContain(text);
                _69.label = 79;
            case 79:
                _41++;
                return [3 /*break*/, 77];
            case 80:
                _44 = expect;
                return [4 /*yield*/, tab.findAll({ type: 'Svg' })];
            case 81:
                _44.apply(void 0, [(_69.sent()).some(function (one) { return one.props.alt === 'Checkout in two taps' && String(one.props.source).includes('base64,BBBB'); })]).toBe(true);
                // The two other tasks of that day are folded, and open
                _45 = expect;
                return [4 /*yield*/, texts()];
            case 82:
                // The two other tasks of that day are folded, and open
                _45.apply(void 0, [_69.sent()]).not.toContain('Read the old orders');
                _47 = (_46 = tab).press;
                _59 = {};
                _48 = String;
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 83: return [4 /*yield*/, _47.apply(_46, [(_59.key = _48.apply(void 0, [(_67 = (_69.sent()).find(function (one) { var _a; return /^progress-day-.*-shut-\d+$/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })) === null || _67 === void 0 ? void 0 : _67.key]), _59)])];
            case 84:
                _69.sent();
                _49 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('Read the old orders') ? true : undefined)];
                        }
                    }); }); })];
            case 85:
                _49.apply(void 0, [_69.sent()]).toBe(true);
                _50 = 0, _51 = ['Next', 'Card form works on phones', 'Saved addresses show first', 'Seeds by post abroad'];
                _69.label = 86;
            case 86:
                if (!(_50 < _51.length)) return [3 /*break*/, 89];
                text = _51[_50];
                _52 = expect;
                return [4 /*yield*/, texts()];
            case 87:
                _52.apply(void 0, [_69.sent()]).not.toContain(text);
                _69.label = 88;
            case 88:
                _50++;
                return [3 /*break*/, 86];
            case 89:
                _53 = expect;
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 90:
                _53.apply(void 0, [(_69.sent()).some(function (one) { var _a; return /next/i.test(String((_a = one.props.label) !== null && _a !== void 0 ? _a : '')); })]).toBe(false);
                _55 = (_54 = tab).press;
                _60 = {};
                _56 = String;
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 91: 
            // Pick up again starts a task naming what was set aside and its result, with nothing said in the chat
            return [4 /*yield*/, _55.apply(_54, [(_60.key = _56.apply(void 0, [(_68 = (_69.sent()).find(function (one) { return one.props.label === 'Pick up again'; })) === null || _68 === void 0 ? void 0 : _68.key]), _60)])];
            case 92:
                // Pick up again starts a task naming what was set aside and its result, with nothing said in the chat
                _69.sent();
                _57 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, prompts.find(function (text) { return text.includes('set aside earlier: Seed scanner tried in the shed.') && text.includes('/reports/r-scan/report.md'); })];
                    }); }); })];
            case 93:
                _57.apply(void 0, [_69.sent()]).toBeDefined();
                expect(submitted.filter(function (text) { return text.includes('Seed scanner'); })).toEqual([]);
                // Back to every area
                return [4 /*yield*/, pressed(tab, 'progress-back')];
            case 94:
                // Back to every area
                _69.sent();
                _58 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('November 2023') ? true : undefined)];
                        }
                    }); }); })];
            case 95:
                _58.apply(void 0, [_69.sent()]).toBe(true);
                return [2 /*return*/];
        }
    });
}); });
test('the leaderboard is sent the work in the records where Claude Code keeps them, CLAUDE_CONFIG_DIR when it is set, since the memory folder was made, and a chat whose records were not found is looked for again a day later', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, boarded, clock, M, now, sum, at, _i, _b, id, tokens, _c, late, kept, _d;
    var _this = this;
    var _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                _a = world(on, { env: { CLAUDE_CONFIG_DIR: "".concat(HOME, "/.claude-3") } }), files = _a.files, boarded = _a.boarded, clock = _a.clock;
                M = 60000;
                now = 1700000000000;
                sum = function (output) { return JSON.stringify({ s: [[now - 30 * M, now]], u: [["m".concat(output), 'claude-opus-5-5', now - M, 0, 0, 0, 0, 0, 0, output]], d: [] }); };
                at = function (project, id, output) { return (files.set("".concat(HOME, "/.claude-3/projects/").concat(project, "/").concat(id, ".jsonl"), '{}'), files.set("".concat(HOME, "/.claude-3/projects/").concat(project, "/").concat(id, ".jsonl.sum"), sum(output))); };
                at('-repo', 'engine-id', 100);
                at('-elsewhere', 'other-chat', 200);
                for (_i = 0, _b = ['other-chat', 'late-chat']; _i < _b.length; _i++) {
                    id = _b[_i];
                    files.set("".concat(MEMORY, "/finished/").concat(id, ".json"), '[]');
                }
                // The install date a load wrote as it could read neither it nor the memory folder (4 Dec 2026): later than the folder's birth, so
                // the board dropped all the work before it. The folder's birth wins, and is written back
                files.set("".concat(MEMORY, "/installed.json"), JSON.stringify({ at: now }));
                files.set("born:".concat(MEMORY), "".concat((now - 60 * M) / 1000, "\n"));
                files.set("".concat(MEMORY, "/leaderboard.json"), JSON.stringify({ name: 'valchy', token: 'secret-1', isPublic: true, sentAt: 0 }));
                files.set('board:lb_send', '"ok"\n200');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _g.sent();
                tokens = function () { return boarded.filter(function (one) { return one.fn === 'lb_send'; }).map(function (one) { var _a; return (_a = one.body.p_stats.all) === null || _a === void 0 ? void 0 : _a.tokens; }).filter(function (n) { return n !== undefined; }); };
                return [4 /*yield*/, clock.advance(4 * M)];
            case 2:
                _g.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tokens().at(-1)];
                    }); }); })];
            case 3:
                _c.apply(void 0, [_g.sent()]).toBe(300);
                expect(JSON.parse((_e = files.get("".concat(MEMORY, "/installed.json"))) !== null && _e !== void 0 ? _e : '{}')).toEqual({ at: now - 60 * M });
                // A chat whose records were nowhere when it was looked for comes to count once they are there, with no Stats tab open: a look the
                // leaderboard makes every few minutes looks for them again once the last was a day ago
                at('-elsewhere', 'late-chat', 400);
                late = "".concat(MEMORY, "/stats/chats/late-chat.json");
                kept = JSON.parse((_f = files.get(late)) !== null && _f !== void 0 ? _f : '{}');
                expect(kept.head).toMatchObject({ folder: '', sought: expect.any(Number) });
                return [4 /*yield*/, clock.advance(4 * M)];
            case 4:
                _g.sent();
                expect(tokens().at(-1)).toBe(300);
                files.set(late, JSON.stringify(__assign(__assign({}, kept), { head: __assign(__assign({}, kept.head), { sought: now - 1441 * M }) })));
                return [4 /*yield*/, clock.advance(4 * M)];
            case 5:
                _g.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (tokens().at(-1) === 700 ? true : undefined)];
                    }); }); })];
            case 6:
                _d.apply(void 0, [_g.sent()]).toBe(true);
                return [2 /*return*/];
        }
    });
}); });
test('the Leaderboard tab shows the board and is where you join with a username nobody has; nothing is sent before, then your sums go every few minutes, public or private, until you leave', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, boarded, clock, shown, opened, tabs, holding, M, now, chat, pane, stats, said, field, _i, _b, text, _c, _d, _e, _f, _g, _h, _j, text, _k, _l, _m, _o, _p, _q, _r, _s, joins, _t, _u, _v, _w, _x, _y, id, go, sends, first, sent, _z, mark, _0, sentAt, joinedAt, _1, second, _2, again, _3, _4, _5, last, _6, _7, pushes;
    var _8, _9, _10;
    var _this = this;
    var _11, _12, _13, _14, _15, _16, _17, _18, _19, _20, _21, _22, _23, _24, _25;
    return __generator(this, function (_26) {
        switch (_26.label) {
            case 0:
                _a = world(on), files = _a.files, boarded = _a.boarded, clock = _a.clock, shown = _a.shown, opened = _a.opened, tabs = _a.tabs, holding = _a.held;
                M = 60000;
                now = 1700000000000;
                chat = "".concat(HOME, "/.claude/projects/-repo");
                files.set("".concat(chat, "/engine-id.jsonl"), '{}');
                files.set("".concat(chat, "/engine-id.jsonl.sum"), JSON.stringify({ s: [[now - 30 * M, now]], u: [['m1', 'claude-opus-5-5', now - M, 0, 0, 10, 20, 0, 70, 100], ['m0', 'claude-opus-5-5', now - 3 * 60 * M, 0, 0, 1, 1, 1, 1, 1]], d: [] }));
                // Codopus was installed an hour ago: the response before it never counts
                files.set("".concat(MEMORY, "/installed.json"), JSON.stringify({ at: now - 60 * M }));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _26.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))
                    // The board's top 10, read as Leaderboard is chosen in Progress; nobody's own row is sent to read it
                ];
            case 2:
                pane = _26.sent();
                // The board's top 10, read as Leaderboard is chosen in Progress; nobody's own row is sent to read it
                files.set('board:lb_board', "".concat(JSON.stringify([{ rank: 1, name: 'mira_k', is_public: true, total: 2, model: 'claude-opus-5-5', f: { work: 2 * 1440 * M + 3 * 60 * M, clock: 30 * 60 * M } }, { rank: 2, name: 'octavia', is_public: false, total: 2, model: '', f: { work: 45 * M, clock: 30 * M } }]), "\n200"));
                return [4 /*yield*/, pressed(pane, 'progress-open')];
            case 3:
                _26.sent();
                expect(opened).toContain('progress');
                expect(tabs).toContain('progress: Progress');
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'progress', props: __assign(__assign({}, LIST.props), { title: 'Progress', bodyColumns: 80 }), surface: 'desktop' }))];
            case 4:
                stats = _26.sent();
                return [4 /*yield*/, pressed(stats, 'progress-shows-Leaderboard')];
            case 5:
                _26.sent();
                said = function (text) { return until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    return [2 /*return*/, stats.find({ type: 'Text', text: text })];
                }); }); }); };
                field = function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, stats.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_b = (_a = (_c.sent())[0]) === null || _a === void 0 ? void 0 : _a.key) !== null && _b !== void 0 ? _b : ''
                            // A table with headings: time of work in days, hours and minutes, efficiency and favourite model, each a column of its own, the
                            // first place in gold; a public name opens their page on codopus.ai
                        ];
                    }
                }); }); };
                _i = 0, _b = ['Time of work', 'Efficiency', 'Model', '2d 3h 00m', '1.70×', 'Opus 5.5', '45m', '1.50×'];
                _26.label = 6;
            case 6:
                if (!(_i < _b.length)) return [3 /*break*/, 9];
                text = _b[_i];
                _c = expect;
                return [4 /*yield*/, said(new RegExp("^".concat(text.replace('.', '\\.'), "$")))];
            case 7:
                _c.apply(void 0, [_26.sent()]).toBeDefined();
                _26.label = 8;
            case 8:
                _i++;
                return [3 /*break*/, 6];
            case 9:
                _d = expect;
                return [4 /*yield*/, said(/^1$/)];
            case 10:
                _d.apply(void 0, [(_11 = (_26.sent())) === null || _11 === void 0 ? void 0 : _11.props.color]).toBe('#E3B341');
                _e = expect;
                return [4 /*yield*/, said(/^2 people on the board$/)];
            case 11:
                _e.apply(void 0, [_26.sent()]).toBeDefined();
                return [4 /*yield*/, pressed(stats, 'board-person-mira_k')];
            case 12:
                _26.sent();
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, shown.find(function (one) { return one.includes('https://codopus.ai/leaderboard/mira_k'); })];
                    }); }); })];
            case 13:
                _f.apply(void 0, [_26.sent()]).toBeDefined();
                return [4 /*yield*/, pressed(stats, 'board-site')];
            case 14:
                _26.sent();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, shown.find(function (one) { return one.includes('https://codopus.ai/leaderboard'); })];
                    }); }); })];
            case 15:
                _g.apply(void 0, [_26.sent()]).toBeDefined();
                _h = 0, _j = [/^Your username, time of work/, /^Chat titles, your words/, /^As you join, then every 3 minutes/, /^Your stats and your timeline stay private/, /^Off deletes your username and stats/];
                _26.label = 16;
            case 16:
                if (!(_h < _j.length)) return [3 /*break*/, 19];
                text = _j[_h];
                _k = expect;
                return [4 /*yield*/, said(text)];
            case 17:
                _k.apply(void 0, [_26.sent()]).toBeDefined();
                _26.label = 18;
            case 18:
                _h++;
                return [3 /*break*/, 16];
            case 19: 
            // Minutes pass with the tab open: the board is read again, and nothing of yours is sent
            return [4 /*yield*/, clock.advance(10 * M)];
            case 20:
                // Minutes pass with the tab open: the board is read again, and nothing of yours is sent
                _26.sent();
                expect(boarded.filter(function (one) { return one.fn !== 'lb_board'; })).toEqual([]);
                _m = (_l = stats).input;
                _8 = {};
                return [4 /*yield*/, field()];
            case 21: 
            // A username with a space is refused here, before anything is sent
            return [4 /*yield*/, _m.apply(_l, [(_8.key = _26.sent(), _8.text = 'my name', _8)])];
            case 22:
                // A username with a space is refused here, before anything is sent
                _26.sent();
                _o = expect;
                return [4 /*yield*/, said(/^A username is 3 to 20 letters/)];
            case 23:
                _o.apply(void 0, [_26.sent()]).toBeDefined();
                expect(boarded.filter(function (one) { return one.fn !== 'lb_board'; })).toEqual([]);
                // Join answers at once, however long every chat's records take to read (half a minute after a reload, on 0.2.261 a Join that showed
                // nothing at all for that long): what it is doing shows as it is pressed, and someone has the name already
                files.set('hold:jq', '');
                files.set('hold:lb_join', '');
                files.set('board:lb_join', '{"code":"23505","message":"taken"}\n409');
                _q = (_p = stats).input;
                _9 = {};
                return [4 /*yield*/, field()];
            case 24: return [4 /*yield*/, _q.apply(_p, [(_9.key = _26.sent(), _9.text = 'dima', _9)])];
            case 25:
                _26.sent();
                _r = expect;
                return [4 /*yield*/, said(/^Joining as dima…$/)];
            case 26:
                _r.apply(void 0, [_26.sent()]).toBeDefined();
                files.delete('hold:lb_join');
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, holding.has('lb_join')];
                    }); }); })];
            case 27:
                _26.sent();
                (_12 = holding.get('lb_join')) === null || _12 === void 0 ? void 0 : _12('');
                _s = expect;
                return [4 /*yield*/, said(/^Someone already has the username dima/)];
            case 28:
                _s.apply(void 0, [_26.sent()]).toBeDefined();
                joins = boarded.filter(function (one) { return one.fn === 'lb_join'; });
                expect(joins.length).toBe(1);
                // With it go only the sums kept so far, if any: never a timeline
                expect(Object.keys((_13 = joins[0]) === null || _13 === void 0 ? void 0 : _13.body.p_stats).filter(function (key) { return !['today', 'd7', 'd30', 'all'].includes(key); })).toEqual([]);
                // Joined: the secret is kept in the memory folder, then the figures follow
                files.set('board:lb_join', '"secret-1"\n200');
                files.set('board:lb_send', '"ok"\n200');
                _u = (_t = stats).input;
                _10 = {};
                return [4 /*yield*/, field()];
            case 29: return [4 /*yield*/, _u.apply(_t, [(_10.key = _26.sent(), _10.text = 'dima', _10)])];
            case 30:
                _26.sent();
                _v = expect;
                return [4 /*yield*/, said(/^✓ You joined as dima/)];
            case 31:
                _v.apply(void 0, [_26.sent()]).toBeDefined();
                expect(JSON.parse((_14 = files.get("".concat(MEMORY, "/leaderboard.json"))) !== null && _14 !== void 0 ? _14 : '{}')).toMatchObject({ name: 'dima', token: 'secret-1', isPublic: false });
                files.delete('hold:jq');
                for (_w = 0, _x = __spreadArray([], holding, true); _w < _x.length; _w++) {
                    _y = _x[_w], id = _y[0], go = _y[1];
                    if (id.startsWith('jq:'))
                        (holding.delete(id), go(''));
                }
                sends = function () { return boarded.filter(function (one) { return one.fn === 'lb_send'; }); };
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, sends().find(function (one) { return one.body.p_token === 'secret-1'; })];
                    }); }); })];
            case 32:
                first = _26.sent();
                sent = first === null || first === void 0 ? void 0 : first.body.p_stats;
                expect(Object.keys(sent)).toEqual(['today', 'd7', 'd30', 'all']);
                expect([(_15 = sent.all) === null || _15 === void 0 ? void 0 : _15.tokens, (_16 = sent.all) === null || _16 === void 0 ? void 0 : _16.read, (_17 = sent.all) === null || _17 === void 0 ? void 0 : _17.write, (_18 = sent.all) === null || _18 === void 0 ? void 0 : _18.input]).toEqual([200, 70, 20, 10]);
                expect(JSON.stringify(sent)).not.toContain('repo');
                // Your part of the tab is titled with your username, and says where you stand in the range chosen
                _z = expect;
                return [4 /*yield*/, said(/^Not in the top 10 for this range$/)];
            case 33:
                // Your part of the tab is titled with your username, and says where you stand in the range chosen
                _z.apply(void 0, [_26.sent()]).toBeDefined();
                // The first time everything goes, as nothing of this Mac's is on the board; what the board then holds is kept beside the secret,
                // with the mark it was sent under
                expect([first === null || first === void 0 ? void 0 : first.body.p_was, first === null || first === void 0 ? void 0 : first.body.p_public, typeof (first === null || first === void 0 ? void 0 : first.body.p_now)]).toEqual([null, false, 'string']);
                mark = function () { var _a; return JSON.parse((_a = files.get("".concat(MEMORY, "/leaderboard-sent.json"))) !== null && _a !== void 0 ? _a : '{}'); };
                _0 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (mark().rev === (first === null || first === void 0 ? void 0 : first.body.p_now) ? true : undefined)];
                    }); }); })];
            case 34:
                _0.apply(void 0, [_26.sent()]).toBe(true);
                sentAt = function () { var _a; return Number(JSON.parse((_a = files.get("".concat(MEMORY, "/leaderboard.json"))) !== null && _a !== void 0 ? _a : '{}').sentAt); };
                joinedAt = sentAt();
                return [4 /*yield*/, clock.advance(4 * M)];
            case 35:
                _26.sent();
                _1 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (sentAt() > joinedAt ? true : undefined)];
                    }); }); })];
            case 36:
                _1.apply(void 0, [_26.sent()]).toBe(true);
                // A response more: the figures that changed go, on top of what the board holds, and nothing else
                files.set("".concat(chat, "/engine-id.jsonl.sum"), JSON.stringify({ s: [[now - 30 * M, now]], u: [['m1', 'claude-opus-5-5', now - M, 0, 0, 10, 20, 0, 70, 100], ['m0', 'claude-opus-5-5', now - 3 * 60 * M, 0, 0, 1, 1, 1, 1, 1], ['m2', 'claude-opus-5-5', now, 0, 0, 0, 0, 0, 0, 100]], d: [] }));
                files.set("mtime:".concat(chat, "/engine-id.jsonl"), '5');
                return [4 /*yield*/, clock.advance(4 * M)];
            case 37:
                _26.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, sends().find(function (one) { return one.body.p_was === (first === null || first === void 0 ? void 0 : first.body.p_now); })];
                    }); }); })];
            case 38:
                second = _26.sent();
                expect(sends().length).toBe(2);
                expect((_19 = (second === null || second === void 0 ? void 0 : second.body.p_stats).all) === null || _19 === void 0 ? void 0 : _19.tokens).toBe(300);
                expect(second === null || second === void 0 ? void 0 : second.body).toMatchObject({ p_token: 'secret-1', p_public: false, p_timeline: false });
                _2 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (mark().rev === (second === null || second === void 0 ? void 0 : second.body.p_now) ? true : undefined)];
                    }); }); })];
            case 39:
                _2.apply(void 0, [_26.sent()]).toBe(true);
                // The board holds something else (an older Codopus on another Mac sent since): it says so, and everything goes again
                files.set('board:lb_send', '"full"\n200');
                files.set("".concat(chat, "/engine-id.jsonl.sum"), JSON.stringify({ s: [[now - 30 * M, now]], u: [['m1', 'claude-opus-5-5', now - M, 0, 0, 10, 20, 0, 70, 100], ['m2', 'claude-opus-5-5', now, 0, 0, 0, 0, 0, 0, 100], ['m3', 'claude-opus-5-5', now, 0, 0, 0, 0, 0, 0, 50]], d: [] }));
                files.set("mtime:".concat(chat, "/engine-id.jsonl"), '6');
                return [4 /*yield*/, clock.advance(4 * M)];
            case 40:
                _26.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (sends().length >= 4 ? sends().slice(2, 4) : undefined)];
                    }); }); })];
            case 41:
                again = _26.sent();
                expect(again === null || again === void 0 ? void 0 : again.map(function (one) { return one.body.p_was; })).toEqual([second === null || second === void 0 ? void 0 : second.body.p_now, null]);
                expect(Object.keys((_20 = again === null || again === void 0 ? void 0 : again[1]) === null || _20 === void 0 ? void 0 : _20.body.p_stats)).toEqual(['today', 'd7', 'd30', 'all']);
                expect((_22 = ((_21 = again === null || again === void 0 ? void 0 : again[1]) === null || _21 === void 0 ? void 0 : _21.body.p_stats).all) === null || _22 === void 0 ? void 0 : _22.tokens).toBe(350);
                files.set('board:lb_send', '"ok"\n200');
                // Stats public: the timeline stays private, and isn't sent
                return [4 /*yield*/, pressed(stats, 'board-stats-switch-Public')];
            case 42:
                // Stats public: the timeline stays private, and isn't sent
                _26.sent();
                _3 = expect;
                return [4 /*yield*/, said(/^✓ Your stats are public/)];
            case 43:
                _3.apply(void 0, [_26.sent()]).toBeDefined();
                expect(JSON.parse((_23 = files.get("".concat(MEMORY, "/leaderboard.json"))) !== null && _23 !== void 0 ? _23 : '{}')).toMatchObject({ isPublic: true, isTimelinePublic: false });
                expect((_24 = sends().at(-1)) === null || _24 === void 0 ? void 0 : _24.body).toMatchObject({ p_public: true, p_timeline: false, p_was: second === null || second === void 0 ? void 0 : second.body.p_now });
                expect(Object.keys((_25 = sends().at(-1)) === null || _25 === void 0 ? void 0 : _25.body.p_stats)).toEqual(['today', 'd7', 'd30', 'all']);
                _4 = expect;
                return [4 /*yield*/, said(/and a breakdown by model$/)];
            case 44:
                _4.apply(void 0, [_26.sent()]).toBeDefined();
                // The timeline, with no task names, goes only once it is switched to public, on a switch of its own
                return [4 /*yield*/, pressed(stats, 'board-timeline-switch-Public')];
            case 45:
                // The timeline, with no task names, goes only once it is switched to public, on a switch of its own
                _26.sent();
                _5 = expect;
                return [4 /*yield*/, said(/^✓ Your timeline is public/)];
            case 46:
                _5.apply(void 0, [_26.sent()]).toBeDefined();
                last = sends().at(-1);
                expect(last === null || last === void 0 ? void 0 : last.body).toMatchObject({ p_public: true, p_timeline: true });
                expect(Object.keys(last === null || last === void 0 ? void 0 : last.body.p_stats)).toEqual(['timeline']);
                _6 = expect;
                return [4 /*yield*/, said(/and a timeline with no task names$/)];
            case 47:
                _6.apply(void 0, [_26.sent()]).toBeDefined();
                // Off takes you off the board at once
                files.set('board:lb_leave', 'true\n200');
                return [4 /*yield*/, pressed(stats, 'board-on-switch-Off')];
            case 48:
                _26.sent();
                _7 = expect;
                return [4 /*yield*/, said(/^✓ You left the leaderboard/)];
            case 49:
                _7.apply(void 0, [_26.sent()]).toBeDefined();
                expect(boarded.filter(function (one) { return one.fn === 'lb_leave'; })).toEqual([{ fn: 'lb_leave', body: { p_token: 'secret-1' } }]);
                expect(files.get("".concat(MEMORY, "/leaderboard-sent.json"))).toBe('{}');
                pushes = sends().length;
                return [4 /*yield*/, clock.advance(10 * M)];
            case 50:
                _26.sent();
                expect(sends().length).toBe(pushes);
                return [2 /*return*/];
        }
    });
}); });
test('another Mac or Claude account links to a name already on the board with a code made there, and from then on sends its own work, which the board adds to that row; it leaves the stats and timeline settings to the account that joined, and Off unlinks only it', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, boarded, clock, M, now, chat, stats, said, linkField, sends, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, link, first, _m, _o, _p, _q, _r, _s, copy, _t, _u, _v;
    var _w, _x, _y;
    var _this = this;
    var _z, _0, _1;
    return __generator(this, function (_2) {
        switch (_2.label) {
            case 0:
                _a = world(on), files = _a.files, boarded = _a.boarded, clock = _a.clock;
                M = 60000;
                now = 1700000000000;
                chat = "".concat(HOME, "/.claude/projects/-repo");
                files.set("".concat(chat, "/engine-id.jsonl"), '{}');
                files.set("".concat(chat, "/engine-id.jsonl.sum"), JSON.stringify({ s: [[now - 30 * M, now]], u: [['m1', 'claude-opus-5-5', now - M, 0, 0, 10, 20, 0, 70, 100]], d: [] }));
                files.set("".concat(MEMORY, "/installed.json"), JSON.stringify({ at: now - 60 * M }));
                files.set('board:lb_board', '[]\n200');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _2.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'progress', props: __assign(__assign({}, LIST.props), { title: 'Progress', bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                stats = _2.sent();
                return [4 /*yield*/, pressed(stats, 'progress-shows-Leaderboard')];
            case 3:
                _2.sent();
                said = function (text) { return until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    return [2 /*return*/, stats.find({ type: 'Text', text: text })];
                }); }); }); };
                linkField = function () { return __awaiter(_this, void 0, void 0, function () {
                    var _this = this;
                    var _a, _b;
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0: return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, stats.findAll({ type: 'Input' })];
                                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return String(one.key).startsWith('board-link'); })];
                                    }
                                }); }); })];
                            case 1: return [2 /*return*/, (_b = (_a = (_c.sent())) === null || _a === void 0 ? void 0 : _a.key) !== null && _b !== void 0 ? _b : ''];
                        }
                    });
                }); };
                sends = function () { return boarded.filter(function (one) { return one.fn === 'lb_send'; }); };
                // Beside Join, a box for a code made on the account already on the board; anything but 8 letters and digits is refused here
                _b = expect;
                return [4 /*yield*/, said(/^Your other Macs or Claude accounts add to the same row/)];
            case 4:
                // Beside Join, a box for a code made on the account already on the board; anything but 8 letters and digits is refused here
                _b.apply(void 0, [_2.sent()]).toBeDefined();
                _d = (_c = stats).input;
                _w = {};
                return [4 /*yield*/, linkField()];
            case 5: return [4 /*yield*/, _d.apply(_c, [(_w.key = _2.sent(), _w.text = 'dima', _w)])];
            case 6:
                _2.sent();
                _e = expect;
                return [4 /*yield*/, said(/^A code is 8 letters and digits/)];
            case 7:
                _e.apply(void 0, [_2.sent()]).toBeDefined();
                expect(boarded.filter(function (one) { return one.fn !== 'lb_board'; })).toEqual([]);
                // A code the board doesn't know, or one used already or too old
                files.set('board:lb_link', 'null\n200');
                _g = (_f = stats).input;
                _x = {};
                return [4 /*yield*/, linkField()];
            case 8: return [4 /*yield*/, _g.apply(_f, [(_x.key = _2.sent(), _x.text = 'abcd-efgh', _x)])];
            case 9:
                _2.sent();
                _h = expect;
                return [4 /*yield*/, said(/^That code is wrong, used already or more than 30 minutes old/)];
            case 10:
                _h.apply(void 0, [_2.sent()]).toBeDefined();
                // Linked: the name and its own secret are kept; the person's stats are public and their timeline private, so none is sent
                files.set('board:lb_link', "".concat(JSON.stringify({ name: 'dima', token: 'secret-2', is_public: true, timeline_public: false }), "\n200"));
                files.set('board:lb_send', '"ok private"\n200');
                _k = (_j = stats).input;
                _y = {};
                return [4 /*yield*/, linkField()];
            case 11: return [4 /*yield*/, _k.apply(_j, [(_y.key = _2.sent(), _y.text = 'WXYZ-2345', _y)])];
            case 12:
                _2.sent();
                _l = expect;
                return [4 /*yield*/, said(/^✓ This account is linked to dima/)];
            case 13:
                _l.apply(void 0, [_2.sent()]).toBeDefined();
                link = boarded.filter(function (one) { return one.fn === 'lb_link'; }).at(-1);
                expect(link === null || link === void 0 ? void 0 : link.body.p_code).toBe('WXYZ-2345');
                expect(Object.keys(link === null || link === void 0 ? void 0 : link.body.p_stats).filter(function (key) { return !['today', 'd7', 'd30', 'all'].includes(key); })).toEqual([]);
                expect(JSON.parse((_z = files.get("".concat(MEMORY, "/leaderboard.json"))) !== null && _z !== void 0 ? _z : '{}')).toMatchObject({ name: 'dima', token: 'secret-2', isLinked: true, isPublic: true, isTimelinePublic: false });
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, sends().find(function (one) { return one.body.p_token === 'secret-2'; })];
                    }); }); })];
            case 14:
                first = _2.sent();
                expect(first === null || first === void 0 ? void 0 : first.body).toMatchObject({ p_was: null, p_timeline: false });
                expect((_0 = (first === null || first === void 0 ? void 0 : first.body.p_stats).all) === null || _0 === void 0 ? void 0 : _0.tokens).toBe(200);
                // Whether the stats and the timeline are public is not this account's to switch
                _m = expect;
                return [4 /*yield*/, said(/^Linked to this name$/)];
            case 15:
                // Whether the stats and the timeline are public is not this account's to switch
                _m.apply(void 0, [_2.sent()]).toBeDefined();
                _o = expect;
                return [4 /*yield*/, said(/^This account’s work is added to dima’s other accounts/)];
            case 16:
                _o.apply(void 0, [_2.sent()]).toBeDefined();
                _p = expect;
                return [4 /*yield*/, stats.findAll({ type: 'Button' })];
            case 17:
                _p.apply(void 0, [(_2.sent()).filter(function (one) { return /^board-(stats|timeline)-switch/.test(String(one.key)); })]).toEqual([]);
                // The person makes their timeline public on the account that joined: the board answers this one's next send with ok, and
                // the send after carries its timeline
                files.set('board:lb_send', '"ok"\n200');
                files.set("".concat(chat, "/engine-id.jsonl.sum"), JSON.stringify({ s: [[now - 30 * M, now]], u: [['m1', 'claude-opus-5-5', now - M, 0, 0, 10, 20, 0, 70, 100], ['m2', 'claude-opus-5-5', now, 0, 0, 0, 0, 0, 0, 100]], d: [] }));
                files.set("mtime:".concat(chat, "/engine-id.jsonl"), '5');
                return [4 /*yield*/, clock.advance(4 * M)];
            case 18:
                _2.sent();
                _q = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (JSON.parse((_a = files.get("".concat(MEMORY, "/leaderboard.json"))) !== null && _a !== void 0 ? _a : '{}').isTimelinePublic === true ? true : undefined)];
                    }); }); })];
            case 19:
                _q.apply(void 0, [_2.sent()]).toBe(true);
                return [4 /*yield*/, clock.advance(4 * M)];
            case 20:
                _2.sent();
                _r = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, sends().find(function (one) { return one.body.p_timeline === true && 'timeline' in one.body.p_stats; })];
                    }); }); })];
            case 21:
                _r.apply(void 0, [_2.sent()]).toBeDefined();
                // This account, too, makes a code that links yet another, shown with a Copy until it is 30 minutes old
                files.set('board:lb_link_code', '"QRST-6789"\n200');
                return [4 /*yield*/, pressed(stats, 'board-code')];
            case 22:
                _2.sent();
                _s = expect;
                return [4 /*yield*/, said(/enter QRST-6789 under Link to your name/)];
            case 23:
                _s.apply(void 0, [_2.sent()]).toBeDefined();
                expect(boarded.filter(function (one) { return one.fn === 'lb_link_code'; })).toEqual([{ fn: 'lb_link_code', body: { p_token: 'secret-2' } }]);
                copy = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, stats.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return String(one.key).startsWith('board-copy'); })];
                    }
                }); }); };
                _t = expect;
                return [4 /*yield*/, until(copy)];
            case 24:
                _t.apply(void 0, [(_1 = (_2.sent())) === null || _1 === void 0 ? void 0 : _1.props.label]).toBe('⧉ QRST-6789');
                return [4 /*yield*/, clock.advance(31 * M)];
            case 25:
                _2.sent();
                _u = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, copy()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 26:
                _u.apply(void 0, [_2.sent()]).toBe(true);
                // Off unlinks only this account
                files.set('board:lb_leave', 'true\n200');
                return [4 /*yield*/, pressed(stats, 'board-on-switch-Off')];
            case 27:
                _2.sent();
                _v = expect;
                return [4 /*yield*/, said(/^✓ This account is no longer linked to dima/)];
            case 28:
                _v.apply(void 0, [_2.sent()]).toBeDefined();
                expect(files.get("".concat(MEMORY, "/leaderboard.json"))).toBe('{}');
                return [2 /*return*/];
        }
    });
}); });
test('Stats draws whatever the history: the timeline of 240 pieces of work at once, each busy a minute in ten, in one drawing the app takes, and the rest of the tab as ever', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, M, t0, chat, subs, spans, i, stats, allTime, timeline, _a, _b, _c;
    var _this = this;
    var _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                files = world(on).files;
                M = 60000;
                t0 = 1700000000000 - 1000 * M;
                chat = "".concat(HOME, "/.claude/projects/-repo");
                subs = "".concat(chat, "/engine-id/subagents");
                files.set("".concat(chat, "/engine-id.jsonl"), '{}');
                files.set("".concat(chat, "/engine-id.jsonl.sum"), JSON.stringify({ s: [], u: [], d: [] }));
                spans = Array.from({ length: 100 }, function (_, k) { return [t0 + k * 10 * M, t0 + k * 10 * M + M]; });
                for (i = 0; i < 240; i++) {
                    files.set("".concat(subs, "/agent-w").concat(i, ".jsonl"), '{}');
                    files.set("".concat(subs, "/agent-w").concat(i, ".meta.json"), JSON.stringify({ description: "Work ".concat(i), spawnDepth: 1, finished: true }));
                    files.set("".concat(subs, "/agent-w").concat(i, ".jsonl.sum"), JSON.stringify({ s: spans, u: [["m-".concat(i), 'claude-opus-5-5', t0 + M, 0, 0, 0, 0, 0, 0, 1000]], d: [] }));
                }
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _e.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'progress', props: __assign(__assign({}, LIST.props), { title: 'Progress', bodyColumns: 60 }), surface: 'desktop' }))];
            case 2:
                stats = _e.sent();
                return [4 /*yield*/, pressed(stats, 'progress-shows-Stats')];
            case 3:
                _e.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, stats.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return one.props.label === 'All time'; })];
                        }
                    }); }); })];
            case 4:
                allTime = _e.sent();
                return [4 /*yield*/, stats.press({ key: (_d = allTime === null || allTime === void 0 ? void 0 : allTime.key) !== null && _d !== void 0 ? _d : '' })
                    // The timeline is drawn, its bars on a coarser grid, in one drawing the app takes
                ];
            case 5:
                _e.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, stats.findAll({ type: 'Svg' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return String(one.props.alt) === '240 tasks and helpers on a timeline'; })];
                        }
                    }); }); })];
            case 6:
                timeline = _e.sent();
                expect(String(timeline === null || timeline === void 0 ? void 0 : timeline.props.source)).toContain('#8A63F0');
                _a = expect;
                return [4 /*yield*/, stats.findAll({ type: 'Svg' })];
            case 7:
                _a.apply(void 0, [(_e.sent()).filter(function (one) { return String(one.props.source).length > 131072; })]).toEqual([]);
                // The rest of the tab is drawn as ever
                _b = expect;
                return [4 /*yield*/, stats.find({ type: 'Text', text: 'Saved by running at once' })];
            case 8:
                // The rest of the tab is drawn as ever
                _b.apply(void 0, [_e.sent()]).toBeDefined();
                _c = expect;
                return [4 /*yield*/, stats.find({ type: 'Text', text: '240k' })];
            case 9:
                _c.apply(void 0, [_e.sent()]).toBeDefined();
                return [2 /*return*/];
        }
    });
}); });
test('the bar keeps its buttons whole on a row of their own under the header, wrapping in a narrow pane', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var pane, row, term, _a, _b, _c, _d, _e, _f;
    var _this = this;
    var _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                world(on);
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _h.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 30 }), surface: 'desktop' }))];
            case 2:
                pane = _h.sent();
                return [4 /*yield*/, pane.findAll({ type: 'Box' })];
            case 3:
                row = (_h.sent()).find(function (one) { return one.key === 'head-buttons'; });
                expect(row === null || row === void 0 ? void 0 : row.props.flexWrap).toBe('wrap');
                // Wrapped rows are as far apart as the buttons beside each other, so they never touch
                expect(row === null || row === void 0 ? void 0 : row.props.columnGap).toBe(1);
                expect(row === null || row === void 0 ? void 0 : row.props.rowGap).toBe(1);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 30 }), surface: 'terminal' }))];
            case 4:
                term = _h.sent();
                _a = expect;
                return [4 /*yield*/, term.findAll({ type: 'Box' })];
            case 5:
                _a.apply(void 0, [(_g = (_h.sent()).find(function (one) { return one.key === 'head-buttons'; })) === null || _g === void 0 ? void 0 : _g.props.rowGap]).toBe(0);
                _b = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 6:
                _b.apply(void 0, [(_h.sent()).map(function (b) { return b.props.label; })]).toEqual(['Progress', 'Config', 'About', 'All', 'Planned', 'Waiting', 'Delivered', 'Working', 'Done', '🔍', '★']);
                // (a terminal has no box to type a search in, so no search icon; Done, empty, still says so under its own tab)
                _c = expect;
                return [4 /*yield*/, term.findAll({ type: 'Button' })];
            case 7:
                // (a terminal has no box to type a search in, so no search icon; Done, empty, still says so under its own tab)
                _c.apply(void 0, [(_h.sent()).map(function (b) { return b.props.label; }).slice(-2)]).toEqual(['Done', '★']);
                return [4 /*yield*/, pressed(pane, 'tasks-finished')];
            case 8:
                _h.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, pane.find({ type: 'Text', text: 'Done 0' })];
                    }); }); })];
            case 9:
                _e = [_h.sent()];
                return [4 /*yield*/, pane.find({ type: 'Text', text: 'No task has finished yet.' })];
            case 10:
                _d.apply(void 0, [_e.concat([_h.sent()]).map(Boolean)]).toEqual([true, true]);
                return [4 /*yield*/, pressed(pane, 'tasks-all')
                    // The chat's size is no longer squeezed beside the buttons
                ];
            case 11:
                _h.sent();
                // The chat's size is no longer squeezed beside the buttons
                _f = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /^This chat / })];
            case 12:
                // The chat's size is no longer squeezed beside the buttons
                _f.apply(void 0, [_h.sent()]).toBeDefined();
                return [2 /*return*/];
        }
    });
}); });
test('the header names the version this chat loaded beside Codopus, and a newer one the Mac has installed, on the same line', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, version, pane, name, shown, _a, later, _b, narrow, whole, _c, same, _d;
    var _this = this;
    var _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                files = world(on).files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _g.sent();
                version = function (pane) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return /^v\d/.test((_a = one.text) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 60 }), surface: 'desktop' }))];
            case 2:
                pane = _g.sent();
                return [4 /*yield*/, pane.findAll({ type: 'Box' })];
            case 3:
                name = (_g.sent()).find(function (one) { return one.key === 'head-name'; });
                expect(name === null || name === void 0 ? void 0 : name.props.flexDirection).toBe('row');
                return [4 /*yield*/, version(pane)];
            case 4:
                shown = _g.sent();
                expect(shown === null || shown === void 0 ? void 0 : shown.text).toBe('v0.1.0');
                expect(shown === null || shown === void 0 ? void 0 : shown.props.dimColor).toBe(true);
                // The header keeps its three lines: the name, what runs, this chat's size
                _a = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /^This chat / })];
            case 5:
                // The header keeps its three lines: the name, what runs, this chat's size
                _a.apply(void 0, [_g.sent()]).toBeDefined();
                // The installed version is Claude Code's own record, not the last look's: a copy run from a folder of its code has none, so a
                // newer version in update.json names nothing (an installed copy's is read from installed_plugins.json, tested in update.test)
                return [4 /*yield*/, pane.unmount()];
            case 6:
                // The installed version is Claude Code's own record, not the last look's: a copy run from a folder of its code has none, so a
                // newer version in update.json names nothing (an installed copy's is read from installed_plugins.json, tested in update.test)
                _g.sent();
                files.set("".concat(MEMORY, "/update.json"), JSON.stringify({ at: 1, version: '0.1.1', result: 'updated' }));
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 60 }), surface: 'desktop' }))];
            case 7:
                later = _g.sent();
                _b = expect;
                return [4 /*yield*/, version(later)];
            case 8:
                _b.apply(void 0, [(_e = (_g.sent())) === null || _e === void 0 ? void 0 : _e.text]).toBe('v0.1.0');
                return [4 /*yield*/, later.unmount()
                    // In a narrow pane the name stays whole; only the version shortens
                ];
            case 9:
                _g.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 24 }), surface: 'desktop' }))];
            case 10:
                narrow = _g.sent();
                return [4 /*yield*/, narrow.findAll({ type: 'Box' })];
            case 11:
                whole = (_g.sent()).find(function (one) { return one.key === 'head-name'; });
                expect(whole === null || whole === void 0 ? void 0 : whole.props.minWidth).toBe(0);
                _c = expect;
                return [4 /*yield*/, narrow.find({ type: 'Text', text: 'Codopus' })];
            case 12:
                _c.apply(void 0, [_g.sent()]).toBeDefined();
                return [4 /*yield*/, narrow.unmount()];
            case 13:
                _g.sent();
                files.set("".concat(MEMORY, "/update.json"), JSON.stringify({ at: 2, version: '0.1.0', result: 'none' }));
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 60 }), surface: 'desktop' }))];
            case 14:
                same = _g.sent();
                _d = expect;
                return [4 /*yield*/, version(same)];
            case 15:
                _d.apply(void 0, [(_f = (_g.sent())) === null || _f === void 0 ? void 0 : _f.text]).toBe('v0.1.0');
                return [2 /*return*/];
        }
    });
}); });
test('About says what Codopus is, its version and the app\'s, and links the site, the code and its licence', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, tabs, list, _b, _c, about, _d, _e, _f, links, _g;
    var _this = this;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                _a = world(on), files = _a.files, tabs = _a.tabs;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _h.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                list = _h.sent();
                return [4 /*yield*/, pressed(list, 'about-open')];
            case 3:
                _h.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tabs.find(function (tab) { return tab === 'about: About'; })];
                    }); }); })];
            case 4:
                _b.apply(void 0, [_h.sent()]).toBe('about: About');
                // A press that reached its button is one line in the log, naming the button, so landed presses can be counted against dropped ones
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        return [2 /*return*/, (_b = ((_a = files.get("".concat(MEMORY, "/log.md"))) !== null && _a !== void 0 ? _a : '').match(/press landed: about-open-\d+ in codopus \(desktop\)/)) === null || _b === void 0 ? void 0 : _b[0]];
                    }); }); })];
            case 5:
                // A press that reached its button is one line in the log, naming the button, so landed presses can be counted against dropped ones
                _c.apply(void 0, [_h.sent()]).toBeDefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'about', props: __assign(__assign({}, LIST.props), { title: 'About', bodyColumns: 60 }), surface: 'desktop' }))];
            case 6:
                about = _h.sent();
                _d = expect;
                return [4 /*yield*/, about.find({ type: 'Text', text: 'Version 0.1.0 · Claude Code 2.1.321' })];
            case 7:
                _d.apply(void 0, [_h.sent()]).toBeDefined();
                _e = expect;
                return [4 /*yield*/, about.find({ type: 'Text', text: 'What it does' })];
            case 8:
                _e.apply(void 0, [_h.sent()]).toBeDefined();
                // The principles are not shown there
                _f = expect;
                return [4 /*yield*/, about.find({ type: 'Text', text: 'My words are the spec.' })];
            case 9:
                // The principles are not shown there
                _f.apply(void 0, [_h.sent()]).toBeUndefined();
                return [4 /*yield*/, about.findAll({ type: 'Link' })];
            case 10:
                links = (_h.sent()).map(function (one) { return one.props.href; });
                expect(links).toEqual(['https://codopus.ai', 'https://github.com/dimka3553/codopus', 'https://github.com/dimka3553/codopus/blob/main/LICENSE']);
                _g = expect;
                return [4 /*yield*/, about.find({ type: 'Text', text: /a star on GitHub/ })];
            case 11:
                _g.apply(void 0, [_h.sent()]).toBeDefined();
                return [2 /*return*/];
        }
    });
}); });
// ---- The changelog and the update screen ----
var CHANGELOG = [
    '# Changelog',
    '',
    '## 0.1.0 · 13 November 2026',
    '- The panel shows what changed.',
    '- A second change.',
    '',
    '## 0.0.9 · 12 November 2026',
    '- Pictures open large.',
    '',
    '## 0.0.8 · 11 November 2026',
    '- An old change.',
    '',
].join('\n');
test('About opens the changelog in a tab of its own, every version newest first, the one this chat runs marked', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var tabs, about, _a, _b, log, texts;
    var _this = this;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                tabs = world(on, { changelog: CHANGELOG }).tabs;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'about', props: __assign(__assign({}, LIST.props), { title: 'About', bodyColumns: 60 }), surface: 'desktop' }))];
            case 2:
                about = _d.sent();
                _a = expect;
                return [4 /*yield*/, keyed(about, 'about-changelog')];
            case 3:
                _a.apply(void 0, [(_c = (_d.sent())) === null || _c === void 0 ? void 0 : _c.props.label]).toBe('Changelog');
                return [4 /*yield*/, pressed(about, 'about-changelog')];
            case 4:
                _d.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tabs.find(function (tab) { return tab === 'changelog: Changelog'; })];
                    }); }); })];
            case 5:
                _b.apply(void 0, [_d.sent()]).toBe('changelog: Changelog');
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'changelog', props: __assign(__assign({}, LIST.props), { title: 'Changelog', bodyColumns: 60 }), surface: 'desktop' }))];
            case 6:
                log = _d.sent();
                return [4 /*yield*/, log.findAll({ type: 'Text' })];
            case 7:
                texts = (_d.sent()).map(function (one) { return one.text; });
                expect(texts.filter(function (one) { return /^v0\./.test(one); })).toEqual(['v0.1.0', 'v0.0.9', 'v0.0.8']);
                expect(texts).toContain('13 November 2026 · this chat runs it');
                expect(texts).toContain('Pictures open large.');
                return [2 /*return*/];
        }
    });
}); });
test('a chat that moved to a newer version than the one whose changes were seen says so in one quiet note in the header, with What\'s new, until closed', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, pane, _a, _b, _c, _d, again, _e, _f;
    var _this = this;
    var _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                files = world(on, { changelog: CHANGELOG }).files;
                files.set("".concat(MEMORY, "/seen.json"), JSON.stringify({ version: '0.0.8' }));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _h.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 60 }), surface: 'desktop' }))];
            case 2:
                pane = _h.sent();
                _a = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, pane.find({ type: 'Text', text: 'Updated to Codopus v0.1.0' })];
                    }); }); })];
            case 3:
                _a.apply(void 0, [_h.sent()]).toBeDefined();
                _b = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: '· from v0.0.8, 2 versions' })];
            case 4:
                _b.apply(void 0, [_h.sent()]).toBeDefined();
                // The panel stays whole beneath it: its header buttons are there
                _c = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 5:
                // The panel stays whole beneath it: its header buttons are there
                _c.apply(void 0, [(_h.sent()).map(function (b) { return b.props.label; })]).toContain('Progress');
                return [4 /*yield*/, pressed(pane, 'update-close')];
            case 6:
                _h.sent();
                expect(JSON.parse((_g = files.get("".concat(MEMORY, "/seen.json"))) !== null && _g !== void 0 ? _g : '{}').version).toBe('0.1.0');
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, pane.find({ type: 'Text', text: 'Updated to Codopus v0.1.0' })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 7:
                _d.apply(void 0, [_h.sent()]).toBe(true);
                // A load of the same version again shows nothing
                return [4 /*yield*/, pane.unmount()];
            case 8:
                // A load of the same version again shows nothing
                _h.sent();
                return [4 /*yield*/, $.session.start(start)];
            case 9:
                _h.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 60 }), surface: 'desktop' }))];
            case 10:
                again = _h.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, again.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (b) { return b.props.label === 'Progress'; })];
                        }
                    }); }); })];
            case 11:
                _e.apply(void 0, [_h.sent()]).toBeDefined();
                _f = expect;
                return [4 /*yield*/, again.find({ type: 'Text', text: 'Updated to Codopus v0.1.0' })];
            case 12:
                _f.apply(void 0, [_h.sent()]).toBeUndefined();
                return [2 /*return*/];
        }
    });
}); });
test('a first install starts the record of changes seen at its own version, and shows no update screen', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, pane, _a, _b;
    var _this = this;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                files = world(on, { changelog: CHANGELOG }).files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                expect(JSON.parse((_c = files.get("".concat(MEMORY, "/seen.json"))) !== null && _c !== void 0 ? _c : '{}').version).toBe('0.1.0');
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 60 }), surface: 'desktop' }))];
            case 2:
                pane = _d.sent();
                _a = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, pane.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (b) { return b.props.label === 'Progress'; })];
                        }
                    }); }); })];
            case 3:
                _a.apply(void 0, [_d.sent()]).toBeDefined();
                _b = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: 'Updated to Codopus v0.1.0' })];
            case 4:
                _b.apply(void 0, [_d.sent()]).toBeUndefined();
                return [2 /*return*/];
        }
    });
}); });
// "Nothing to show yet": the app asks a tab for its drawing as it shows it, and asks again only when told something changed; one
// empty answer (the chat out of reach that moment) left Stats, About or a result empty for good, as none of them reads anything that
// changes. A tab open and never asked for since is drawn again until it is
test('a tab opened but not asked for its drawing is drawn again within seconds, and one asked for costs nothing more', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var live, clock, redraws, pane, before, asked;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                live = [{ id: 'codopus', isShown: true, isPlaced: true }];
                clock = world(on, { live: live }).clock;
                redraws = 0;
                on('ui.invalidate', function () { return ((redraws += 1), { value: undefined }); });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _a.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                pane = _a.sent();
                return [4 /*yield*/, pressed(pane, 'about-open')];
            case 3:
                _a.sent();
                return [4 /*yield*/, clock.advance(500)];
            case 4:
                _a.sent();
                before = redraws;
                // The app's ask for About never came: two seconds on, the mod draws again, and asks the app to
                return [4 /*yield*/, clock.advance(2000)];
            case 5:
                // The app's ask for About never came: two seconds on, the mod draws again, and asks the app to
                _a.sent();
                expect(redraws).toBeGreaterThan(before);
                // Opened again and asked for at once: no redraw of its own follows
                return [4 /*yield*/, pressed(pane, 'about-open')];
            case 6:
                // Opened again and asked for at once: no redraw of its own follows
                _a.sent();
                return [4 /*yield*/, clock.advance(100)];
            case 7:
                _a.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'about', props: __assign(__assign({}, LIST.props), { title: 'About', bodyColumns: 80 }), surface: 'desktop' }))];
            case 8:
                _a.sent();
                return [4 /*yield*/, clock.advance(500)];
            case 9:
                _a.sent();
                asked = redraws;
                return [4 /*yield*/, clock.advance(20000)];
            case 10:
                _a.sent();
                expect(redraws).toBe(asked);
                return [2 /*return*/];
        }
    });
}); });
test('a tab left open as the mod loads, after an update or a reload, is drawn again if the app does not ask for it, and the log names the chat', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var live, _a, clock, files, redraws, before, _b;
    var _this = this;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                live = [{ id: 'codopus', isShown: false, isPlaced: false }, { id: 'progress', isShown: false, isPlaced: false }];
                _a = world(on, { live: live }), clock = _a.clock, files = _a.files;
                redraws = 0;
                on('ui.invalidate', function () { return ((redraws += 1), { value: undefined }); });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _c.sent();
                return [4 /*yield*/, clock.advance(500)];
            case 2:
                _c.sent();
                before = redraws;
                return [4 /*yield*/, clock.advance(2000)];
            case 3:
                _c.sent();
                expect(redraws).toBeGreaterThan(before);
                // Four times at most, while nothing asks for it: a tab behind the others is never asked for
                return [4 /*yield*/, clock.advance(60000)];
            case 4:
                // Four times at most, while nothing asks for it: a tab behind the others is never asked for
                _c.sent();
                expect(redraws - before).toBeLessThanOrEqual(4);
                // The app asks only the chat it shows: the line names this one, so a chat in sight left unasked can be told from those out of sight
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        return [2 /*return*/, (_b = ((_a = files.get("".concat(MEMORY, "/log.md"))) !== null && _a !== void 0 ? _a : '').match(/tab [^\n]* not asked for in 40s after this code loaded in chat engine-id: drawn again/)) === null || _b === void 0 ? void 0 : _b[0]];
                    }); }); })];
            case 5:
                // The app asks only the chat it shows: the line names this one, so a chat in sight left unasked can be told from those out of sight
                _b.apply(void 0, [_c.sent()]).toBeDefined();
                return [2 /*return*/];
        }
    });
}); });
test("a Details tab too big for the app is drawn with less in it, its ended commands folded; one too big even so says so, with the way back", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, opened, runs, card, helpers, share, line, list, id, tab, labels, _b, size, _c, shown, endedRows, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, before, _r;
    var _s;
    var _this = this;
    var _t, _u, _v, _w, _x;
    return __generator(this, function (_y) {
        switch (_y.label) {
            case 0:
                _a = world(on), files = _a.files, clock = _a.clock, opened = _a.opened;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _y.sent();
                runs = function (owner, n) {
                    return Array.from({ length: n }, function (_, i) { return ({ id: "".concat(owner, "-r").concat(i), what: "Check fix ".concat(i, " of ").concat(owner), cmd: 'npm test', at: NOW - 600000 + i, endedAt: NOW - 500000 + i, how: i % 5 ? 'finished' : 'failed', kind: 'script', named: { why: 'Disk is full, so the build could not write its files' } }); });
                };
                card = function (items) { return ({ id: 'b1', parentId: '', isFork: false, tokens: 0, model: 'claude-opus-5-5', title: 'Fix the security findings one by one', words: 'fix them', items: items, entries: [{ at: NOW, kind: 'note', text: 'Fixing S12.' }], answer: '', startedAt: NOW - 3600000, endedAt: 0, status: 'working', endedRuns: runs('b1', 20) }); };
                helpers = Array.from({ length: 30 }, function (_, n) { return ({ id: "h".concat(n), parentId: 'b1', isFork: false, tokens: 0, title: "Build fix S".concat(n), words: '', items: [], entries: [], answer: 'Done.', startedAt: NOW - 3000000 + n, endedAt: NOW - 1000000, status: 'done', endedRuns: runs("h".concat(n), 9) }); });
                share = function (items) { return function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    return [2 /*return*/, files.set("".concat(MEMORY, "/live/chat-b.json"), JSON.stringify({ chat: 'chat-b', title: 'Security fixes', folder: '/repo/codopus', host: '', at: NOW + 10000, cards: [card(items)], helpers: helpers }))];
                }); }); }; };
                line = function (one) { return JSON.stringify(one); };
                files.set("".concat(HOME, "/.claude/projects/-repo-codopus/chat-b/subagents/agent-b1.jsonl"), __spreadArray([
                    line({ type: 'user', message: { role: 'user', content: 'fix them' } })
                ], Array.from({ length: 200 }, function (_, n) { return [
                    line({ type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: "Fix S".concat(n, " is merged and its checks pass.") }, { type: 'tool_use', id: "tu".concat(n), name: 'Bash', input: { command: 'npm test', description: "Test fix S".concat(n) } }] } }),
                    line({ type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: "tu".concat(n), content: 'ok' }] } }),
                ]; }).flat(), true).join('\n'));
                return [4 /*yield*/, share([{ text: 'Fix S12', state: 'doing' }])()];
            case 2:
                _y.sent();
                return [4 /*yield*/, clock.advance(5000)];
            case 3:
                _y.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                list = _y.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a = (_b.sent()).find(function (b) { var _a; return ((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith('open-r-'); })) === null || _a === void 0 ? void 0 : _a.key];
                        }
                    }); }); })];
            case 5:
                id = (_u = (_t = (_y.sent())) === null || _t === void 0 ? void 0 : _t.replace(/^open-/, '').replace(/-\d+$/, '')) !== null && _u !== void 0 ? _u : '';
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: "work-".concat(id), props: __assign(__assign({}, LIST.props), { bodyColumns: 74 }), surface: 'desktop' }))];
            case 6:
                tab = _y.sent();
                labels = function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            _a = [[]];
                            return [4 /*yield*/, tab.findAll({ type: 'Text' })];
                        case 1:
                            _b = [__spreadArray.apply(void 0, _a.concat([(_c.sent()).map(function (t) { var _a; return (_a = t.text) !== null && _a !== void 0 ? _a : ''; }), true]))];
                            return [4 /*yield*/, tab.findAll({ type: 'Button' })];
                        case 2: return [2 /*return*/, __spreadArray.apply(void 0, _b.concat([(_c.sent()).map(function (b) { return String(b.props.label); }), true]))];
                    }
                }); }); };
                // Drawn whole, it is far past the app's limits: drawn with less in it, its title, helpers, commands and conversation all there
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, labels()];
                            case 1:
                                _a = (_b.sent()).some(function (text) { return /^Fix S199 is merged/.test(text); });
                                if (_a) return [3 /*break*/, 3];
                                return [4 /*yield*/, tab.findAll({ type: 'Markdown' })];
                            case 2:
                                _a = (_b.sent()).some(function (m) { return /^Fix S199 is merged/.test(String(m.props.text)); });
                                _b.label = 3;
                            case 3: return [2 /*return*/, (_a ? true : undefined)];
                        }
                    }); }); })];
            case 7:
                // Drawn whole, it is far past the app's limits: drawn with less in it, its title, helpers, commands and conversation all there
                _b.apply(void 0, [_y.sent()]).toBe(true);
                _c = appDraws;
                return [4 /*yield*/, tab.drawn()];
            case 8:
                size = _c.apply(void 0, [_y.sent()]);
                expect(size).toMatchObject({ isDrawn: true });
                return [4 /*yield*/, labels()];
            case 9:
                shown = _y.sent();
                expect(shown).toContain('Fix the security findings one by one');
                expect(shown).toContain('Helpers and commands');
                expect(shown).toContain('Conversation');
                // Each group of ended commands is one row that opens on a press
                expect(shown.filter(function (text) { return /^\d+ commands ended.* · show$/.test(text); }).length).toBe(31);
                endedRows = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, tab.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (b) { var _a; return ((_a = b.key) !== null && _a !== void 0 ? _a : '').startsWith('ended-open-'); }).length];
                    }
                }); }); };
                _d = expect;
                return [4 /*yield*/, endedRows()];
            case 10:
                _d.apply(void 0, [_y.sent()]).toBe(0);
                _f = (_e = tab).press;
                _s = {};
                return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 11: return [4 /*yield*/, _f.apply(_e, [(_s.key = (_w = (_v = (_y.sent()).find(function (b) { var _a; return /^open-ended-group-.*h3-\d+$/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); })) === null || _v === void 0 ? void 0 : _v.key) !== null && _w !== void 0 ? _w : 'ended-group-h3', _s)])];
            case 12:
                _y.sent();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, endedRows()];
                            case 1: return [2 /*return*/, ((_a.sent()) === 9 ? true : undefined)];
                        }
                    }); }); })];
            case 13:
                _g.apply(void 0, [_y.sent()]).toBe(true);
                _h = expect;
                _j = appDraws;
                return [4 /*yield*/, tab.drawn()];
            case 14:
                _h.apply(void 0, [_j.apply(void 0, [_y.sent()]).isDrawn]).toBe(true);
                _k = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        return [2 /*return*/, (_b = ((_a = files.get("".concat(MEMORY, "/log.md"))) !== null && _a !== void 0 ? _a : '').match(/tab work-[^\n]* drawn with less in it/)) === null || _b === void 0 ? void 0 : _b[0]];
                    }); }); })];
            case 15:
                _k.apply(void 0, [_y.sent()]).toBeDefined();
                // Too big even with the least in it: never a drawing the app throws away, but what happened in plain words and the way back
                return [4 /*yield*/, share(Array.from({ length: 2500 }, function (_, n) { return ({ text: "Check finding ".concat(n), state: 'open' }); }))()];
            case 16:
                // Too big even with the least in it: never a drawing the app throws away, but what happened in plain words and the way back
                _y.sent();
                return [4 /*yield*/, clock.advance(6000)];
            case 17:
                _y.sent();
                _l = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, tab.find({ type: 'Text', text: "Codopus couldn't show this tab" })];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 18:
                _l.apply(void 0, [_y.sent()]).toBeDefined();
                // (the log says by how much, each count beside its limit, and how wide the pane was)
                _m = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        return [2 /*return*/, (_b = ((_a = files.get("".concat(MEMORY, "/log.md"))) !== null && _a !== void 0 ? _a : '').match(/tab work-\S+ not given: its drawing is past what the app draws \(\d+ of 1800 parts, \d+ of 230000 characters, \d+ of 30 deep, 74 columns wide\)/)) === null || _b === void 0 ? void 0 : _b[0]];
                    }); }); })];
            case 19:
                // (the log says by how much, each count beside its limit, and how wide the pane was)
                _m.apply(void 0, [_y.sent()]).toBeDefined();
                _o = expect;
                _p = appDraws;
                return [4 /*yield*/, tab.drawn()];
            case 20:
                _o.apply(void 0, [_p.apply(void 0, [_y.sent()]).isDrawn]).toBe(true);
                // (and Refresh, which puts the panel back as it first opens)
                _q = expect;
                return [4 /*yield*/, keyed(tab, 'too-big-refresh')];
            case 21:
                // (and Refresh, which puts the panel back as it first opens)
                _q.apply(void 0, [(_x = (_y.sent())) === null || _x === void 0 ? void 0 : _x.props.label]).toBe('Refresh');
                before = opened.length;
                return [4 /*yield*/, pressed(tab, 'too-big-back')];
            case 22:
                _y.sent();
                _r = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (opened.slice(before).includes(LIST.requestId) ? true : undefined)];
                    }); }); })];
            case 23:
                _r.apply(void 0, [_y.sent()]).toBe(true);
                return [4 /*yield*/, tab.unmount()];
            case 24:
                _y.sent();
                return [4 /*yield*/, list.unmount()];
            case 25:
                _y.sent();
                return [2 /*return*/];
        }
    });
}); });
// Pressing in the panel closes and opens it again to let go of the keys, which puts it last: it ended on the right of Stats
test('the Codopus tab stays first whichever tabs are opened, closed and opened again after it', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var live, clock, pane, order, _a, _b, _c, _d;
    var _this = this;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                live = [{ id: 'codopus', isShown: true, isPlaced: true, isFocused: true }];
                clock = world(on, { live: live }).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _e.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                pane = _e.sent();
                order = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    return [2 /*return*/, live.map(function (one) { return one.id; })];
                }); }); };
                return [4 /*yield*/, pressed(pane, 'progress-open')];
            case 3:
                _e.sent();
                return [4 /*yield*/, clock.advance(500)];
            case 4:
                _e.sent();
                _a = expect;
                return [4 /*yield*/, order()];
            case 5:
                _a.apply(void 0, [(_e.sent())[0]]).toBe('codopus');
                return [4 /*yield*/, pressed(pane, 'about-open')];
            case 6:
                _e.sent();
                return [4 /*yield*/, clock.advance(500)];
            case 7:
                _e.sent();
                _b = expect;
                return [4 /*yield*/, order()];
            case 8:
                _b.apply(void 0, [_e.sent()]).toEqual(['codopus', 'progress', 'about']);
                // Closed, and the panel pressed in again, whichever way round
                live.splice.apply(live, __spreadArray([0, live.length], live.filter(function (one) { return one.id !== 'progress'; }), false));
                live[0].isFocused = true;
                return [4 /*yield*/, pressed(pane, 'progress-open')];
            case 9:
                _e.sent();
                return [4 /*yield*/, clock.advance(500)];
            case 10:
                _e.sent();
                _c = expect;
                return [4 /*yield*/, order()];
            case 11:
                _c.apply(void 0, [(_e.sent())[0]]).toBe('codopus');
                _d = expect;
                return [4 /*yield*/, order()];
            case 12:
                _d.apply(void 0, [_e.sent()]).toContain('progress');
                return [2 /*return*/];
        }
    });
}); });
// The list near the app's limit: a pane as wide as the window put a few thousand more characters into the same cards, and the whole
// list said only that it couldn't show this tab, then came back once narrowed (21-22 Nov, a chat with 10 open cards and 24 helpers).
// Here 10 tasks, each with a question, 2 commands and 2 helpers with one each: beside the chat about 224,000 characters as the panel
// counts them, as wide as the window about 234,000, past its 230,000 (22 Nov)
test('the list too big for the app at a wide pane is drawn with less in it, every card still there, and the log says by how much', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var agents, kinds, parents, _a, clock, files, more, said, titles, id, use, t, me, call, i, c, h, kid, shown, _b, _c;
    var _this = this;
    var _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                agents = {};
                kinds = {};
                parents = {};
                _a = world(on, { agents: agents, kinds: kinds, parents: parents, jobs: { output: function () { return 'Rendering frame 12 of 400 for the long video of the head turning slowly from the left side\n'; }, wroteAt: function () { return NOW; } } }), clock = _a.clock, files = _a.files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _f.sent();
                more = function (n) { return 'and checks each measured point against the scan again '.repeat(n); };
                said = function (what, n) { return "".concat(what, " ").concat(n, ": ").concat('I am comparing every measurement of the nose with the scan, writing down where each one differs, and fixing them one by one before the next check runs. '.repeat(6)); };
                titles = [];
                id = 0;
                use = 0;
                t = 1;
                _f.label = 2;
            case 2:
                if (!(t <= 10)) return [3 /*break*/, 23];
                me = "a".concat((id += 1));
                kinds[me] = 'general-purpose';
                titles.push("Task number ".concat(t, " with a fairly long title that says what it does in plain words ").concat(more(25)).trim());
                return [4 /*yield*/, $.prompt.submit({ text: "job ".concat(t), wait: false, origin: composer })];
            case 3:
                _f.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: titles[t - 1], prompt: "job ".concat(t) }))];
            case 4:
                _f.sent();
                call = function (agentId, tool, input) { return $.tool.call(__assign({ tool: tool, tool_use_id: "u".concat((use += 1)), agentId: agentId }, input)); };
                i = 0;
                _f.label = 5;
            case 5:
                if (!(i < 8)) return [3 /*break*/, 8];
                return [4 /*yield*/, call(me, 'mcp__codopus__todo', { item: "Step ".concat(i, " of task ").concat(t, ", which does one part of the whole job carefully"), state: i < 3 ? 'done' : i === 3 ? 'doing' : 'open' })];
            case 6:
                _f.sent();
                _f.label = 7;
            case 7:
                i += 1;
                return [3 /*break*/, 5];
            case 8: return [4 /*yield*/, call(me, 'mcp__codopus__note', { text: said('Note', t) })];
            case 9:
                _f.sent();
                c = 0;
                _f.label = 10;
            case 10:
                if (!(c < 2)) return [3 /*break*/, 13];
                return [4 /*yield*/, call(me, 'Bash', { command: "python3 render.py --part ".concat(c), description: "Render part ".concat(c, " of the long video for task ").concat(t, " with every frame at full size, then compare each frame with the one before it and write down which ones changed ").concat(more(5)), run_in_background: true })];
            case 11:
                _f.sent();
                _f.label = 12;
            case 12:
                c += 1;
                return [3 /*break*/, 10];
            case 13:
                h = 0;
                _f.label = 14;
            case 14:
                if (!(h < 2)) return [3 /*break*/, 19];
                kid = "a".concat((id += 1));
                kinds[kid] = 'general-purpose';
                parents[kid] = me;
                return [4 /*yield*/, $.agent.spawn({ subagentType: 'general-purpose', background: true, description: "Helper ".concat(h, " of task ").concat(t, " that measures a part of the head carefully, writes every number down and compares each one with the scan from last week ").concat(more(5)), prompt: 'go', parentAgentId: me })];
            case 15:
                _f.sent();
                return [4 /*yield*/, call(kid, 'mcp__codopus__note', { text: said('Helper note', h) })];
            case 16:
                _f.sent();
                return [4 /*yield*/, call(kid, 'Bash', { command: 'python3 measure.py', description: "Measure part ".concat(h, " of the head for task ").concat(t, " at full detail, every point of it, against the scan from last week and the one before ").concat(more(5)), run_in_background: true })];
            case 17:
                _f.sent();
                _f.label = 18;
            case 18:
                h += 1;
                return [3 /*break*/, 14];
            case 19: return [4 /*yield*/, call(me, 'mcp__codopus__ask', { text: "".concat(said('Question', t), " May I go on?"), details: more(30).slice(0, 1450), choices: ['Go on', 'Stop here'] })];
            case 20:
                _f.sent();
                return [4 /*yield*/, clock.advance(100)];
            case 21:
                _f.sent();
                _f.label = 22;
            case 22:
                t += 1;
                return [3 /*break*/, 2];
            case 23: return [4 /*yield*/, clock.advance(30000)];
            case 24:
                _f.sent();
                shown = function (columns) { return __awaiter(_this, void 0, void 0, function () {
                    var list, titled, seen, _a, _b;
                    var _c;
                    var _this = this;
                    return __generator(this, function (_d) {
                        switch (_d.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: columns }), surface: 'desktop' }))];
                            case 1:
                                list = _d.sent();
                                titled = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, list.findAll({ type: 'Text' })];
                                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { return titles.includes(String(one.text)); }).length];
                                    }
                                }); }); };
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                                        switch (_b.label) {
                                            case 0: return [4 /*yield*/, titled()];
                                            case 1:
                                                _a = (_b.sent()) === 10;
                                                if (_a) return [3 /*break*/, 3];
                                                return [4 /*yield*/, list.find({ type: 'Text', text: "Codopus couldn't show this tab" })];
                                            case 2:
                                                _a = (_b.sent());
                                                _b.label = 3;
                                            case 3: return [2 /*return*/, (_a ? true : undefined)];
                                        }
                                    }); }); })];
                            case 2:
                                _d.sent();
                                _c = {};
                                return [4 /*yield*/, titled()];
                            case 3:
                                _c.titles = _d.sent();
                                _a = Boolean;
                                return [4 /*yield*/, list.find({ type: 'Text', text: "Codopus couldn't show this tab" })];
                            case 4:
                                _c.isTooBig = _a.apply(void 0, [_d.sent()]);
                                _b = appDraws;
                                return [4 /*yield*/, list.drawn()];
                            case 5:
                                seen = (_c.isDrawn = _b.apply(void 0, [_d.sent()]).isDrawn, _c);
                                return [4 /*yield*/, list.unmount()];
                            case 6:
                                _d.sent();
                                return [2 /*return*/, seen];
                        }
                    });
                }); };
                // As wide as the window and beside the chat: every card, within what the app draws, never the line that it couldn't
                // (the wide pane first, as this list needs less in it beside the chat too, and the log says only when that changes)
                _b = expect;
                return [4 /*yield*/, shown(300)];
            case 25:
                // As wide as the window and beside the chat: every card, within what the app draws, never the line that it couldn't
                // (the wide pane first, as this list needs less in it beside the chat too, and the log says only when that changes)
                _b.apply(void 0, [_f.sent()]).toEqual({ titles: 10, isTooBig: false, isDrawn: true });
                _c = expect;
                return [4 /*yield*/, shown(79)];
            case 26:
                _c.apply(void 0, [_f.sent()]).toEqual({ titles: 10, isTooBig: false, isDrawn: true });
                // The log says how much less, and how big it was whole beside each limit, and how wide the pane was
                expect((_e = ((_d = files.get("".concat(MEMORY, "/log.md"))) !== null && _d !== void 0 ? _d : '').match(/tab codopus drawn with less in it \(\d of 3\) to fit what the app draws \(whole: \d+ of 1800 parts, \d+ of 230000 characters, \d+ of 30 deep, 300 columns wide\)/)) === null || _e === void 0 ? void 0 : _e[0]).toBeDefined();
                return [2 /*return*/];
        }
    });
}); });
test("Plans stand in the panel's own list under Planned, each with how far it has got; a plan and each task of it open in a tab of their own, every task of it has Start, a task goes from Planned through its card's stages to Done once the person marks it done, and no press puts a message in the chat", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, opened, submitted, clock, plan, markdown, kept, pane, _b, _c, _d, _e, _f, _g, tab, shows, _h, _j, _k, _i, _l, text, _m, lines, _o, _p, _q, one, _r, _s, _t, _u, _v, _w, asked, _x, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, band, box, _11, _12, _13, talked, _14, _15, _16, _17, _18, about, _19, _20, _21, _22, farm, heads, _23, keys;
    var _24, _25, _26;
    var _this = this;
    var _27, _28, _29, _30, _31, _32, _33, _34, _35;
    return __generator(this, function (_36) {
        switch (_36.label) {
            case 0:
                _a = world(on), files = _a.files, opened = _a.opened, submitted = _a.submitted, clock = _a.clock;
                plan = { id: 'shop', title: 'Seed shop', about: "Seeds sold to every garden.\n\n".concat('First the checkout, then the bank. '.repeat(50).trim()), folder: '/repo', doc: '/repo/plan.md', phases: [{ name: 'Phase 1', about: 'People can pay.' }], items: [{ id: '1', text: 'Fit the checkout so that cards, receipts and refunds all work from the first day the shop opens', group: 'Phase 1', detail: 'Cards, receipts and refunds.', sections: ['4'] }, { id: '2', text: 'Open the bank account', group: 'Only you', you: true }] };
                files.set("".concat(MEMORY, "/plans/shop.json"), JSON.stringify(plan));
                files.set('/repo/plan.md', '# Seed shop\n## 4. Checkout\nStripe takes the cards.\n## 5. Bank\nLater.');
                // Each phase is drawn once, in the order the plan names them, however its to-dos lie in the file (5 Dec: to-dos of Phase 1 added
                // at the end drew Phase 1 a second time, under Phase 3); one put off says Later, comes after the rest, and has no Start phase
                files.set("".concat(MEMORY, "/plans/farm.json"), JSON.stringify({ id: 'farm', title: 'Farm', phases: [{ name: 'Sell', later: true }, { name: 'Sow' }, { name: 'Only you' }], items: [{ id: '1', text: 'Dig the beds', group: 'Sow' }, { id: '2', text: 'Open a stall', group: 'Sell' }, { id: '3', text: 'Build a till', group: 'Sell' }, { id: 'o1', text: 'Buy seeds', group: 'Only you', you: true }, { id: '4', text: 'Plant the seeds', group: 'Sow' }] }));
                markdown = function () {
                    var args_1 = [];
                    for (var _i = 0; _i < arguments.length; _i++) {
                        args_1[_i] = arguments[_i];
                    }
                    return __awaiter(_this, __spreadArray([], args_1, true), void 0, function (from) {
                        if (from === void 0) { from = tab; }
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, from.findAll({ type: 'Markdown' })];
                                case 1: return [2 /*return*/, (_a.sent()).map(function (one) { return String(one.props.text); })];
                            }
                        });
                    });
                };
                kept = function (id) {
                    var _a;
                    if (id === void 0) { id = 'shop'; }
                    return JSON.parse((_a = files.get("".concat(MEMORY, "/plans/").concat(id, ".json"))) !== null && _a !== void 0 ? _a : '{}');
                };
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _36.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))
                    // (no button in the header and no tab of their own: the plans are in the list under Planned, and nothing of them under All)
                ];
            case 2:
                pane = _36.sent();
                // (no button in the header and no tab of their own: the plans are in the list under Planned, and nothing of them under All)
                _b = expect;
                return [4 /*yield*/, keyed(pane, 'plans-open')];
            case 3:
                // (no button in the header and no tab of their own: the plans are in the list under Planned, and nothing of them under All)
                _b.apply(void 0, [_36.sent()]).toBeUndefined();
                _c = expect;
                return [4 /*yield*/, keyed(pane, 'tasks-planned')];
            case 4:
                _c.apply(void 0, [(_27 = (_36.sent())) === null || _27 === void 0 ? void 0 : _27.props.label]).toBe('Planned 2');
                _d = expect;
                return [4 /*yield*/, keyed(pane, 'plan-row-shop')];
            case 5:
                _d.apply(void 0, [_36.sent()]).toBeUndefined();
                return [4 /*yield*/, pressed(pane, 'tasks-planned')
                    // (no title over the plans: the filter says what they are)
                ];
            case 6:
                _36.sent();
                // (no title over the plans: the filter says what they are)
                _e = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /^Plans/ })];
            case 7:
                // (no title over the plans: the filter says what they are)
                _e.apply(void 0, [_36.sent()]).toBeUndefined();
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, pane.find({ type: 'Text', text: '0 of 2 tasks done' })];
                    }); }); })];
            case 8:
                _f.apply(void 0, [_36.sent()]).toBeDefined();
                // A plan opens by its name in a tab of its own, named after it, as a task's card does; the list stays where it was
                return [4 /*yield*/, pressed(pane, 'plan-row-shop')];
            case 9:
                // A plan opens by its name in a tab of its own, named after it, as a task's card does; the list stays where it was
                _36.sent();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (opened.includes('plan-shop') ? true : undefined)];
                    }); }); })];
            case 10:
                _g.apply(void 0, [_36.sent()]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'plan-shop', props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 11:
                tab = _36.sent();
                shows = function (text) { return until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    return [2 /*return*/, tab.find({ type: 'Text', text: text })];
                }); }); }); };
                _h = expect;
                return [4 /*yield*/, shows('People can pay.')];
            case 12:
                _h.apply(void 0, [_36.sent()]).toBeDefined();
                _j = expect;
                return [4 /*yield*/, keyed(pane, 'plan-row-shop')];
            case 13:
                _j.apply(void 0, [_36.sent()]).toBeDefined();
                _k = expect;
                return [4 /*yield*/, keyed(tab, 'plan-back')];
            case 14:
                _k.apply(void 0, [_36.sent()]).toBeUndefined();
                _i = 0, _l = ['Seed shop', 'Phase 1', 'People can pay.', '0 of 1', 'Only you'];
                _36.label = 15;
            case 15:
                if (!(_i < _l.length)) return [3 /*break*/, 18];
                text = _l[_i];
                _m = expect;
                return [4 /*yield*/, shows(text)];
            case 16:
                _m.apply(void 0, [_36.sent()]).toBeDefined();
                _36.label = 17;
            case 17:
                _i++;
                return [3 /*break*/, 15];
            case 18: return [4 /*yield*/, tab.findAll({ type: 'Button' })];
            case 19:
                lines = (_36.sent()).filter(function (one) { var _a; return /^plan-todo-1-l\d+-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); }).map(function (one) { return String(one.props.label); });
                expect(lines.length).toBeGreaterThan(1);
                expect(lines.join(' ')).toBe('Fit the checkout so that cards, receipts and refunds all work from the first day the shop opens');
                expect(lines.every(function (line) { return line.length <= 44; })).toBe(true);
                // The plan says its whole idea above its to-dos; a to-do opens in full, with the part of the plan's document it rests on, and the
                // whole document is a press away
                _o = expect;
                return [4 /*yield*/, markdown()];
            case 20:
                // The plan says its whole idea above its to-dos; a to-do opens in full, with the part of the plan's document it rests on, and the
                // whole document is a press away
                _o.apply(void 0, [_36.sent()]).toEqual(['Seeds sold to every garden.']);
                return [4 /*yield*/, pressed(tab, 'plan-about')];
            case 21:
                _36.sent();
                _p = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, markdown()];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())[0]) === null || _a === void 0 ? void 0 : _a.endsWith('then the bank.')) ? true : undefined)];
                        }
                    }); }); })];
            case 22:
                _p.apply(void 0, [_36.sent()]).toBe(true);
                // (a task of the plan opens in a tab of its own too, with a question about it a press away)
                return [4 /*yield*/, pressed(tab, 'plan-todo-1-l1')];
            case 23:
                // (a task of the plan opens in a tab of its own too, with a question about it a press away)
                _36.sent();
                _q = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (opened.includes('plan-shop__1') ? true : undefined)];
                    }); }); })];
            case 24:
                _q.apply(void 0, [_36.sent()]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'plan-shop__1', props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 25:
                one = _36.sent();
                _r = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, one.find({ type: 'Text', text: '4. Checkout' })];
                    }); }); })];
            case 26:
                _r.apply(void 0, [_36.sent()]).toBeDefined();
                _s = expect;
                return [4 /*yield*/, markdown(one)];
            case 27:
                _s.apply(void 0, [_36.sent()]).toEqual(['Cards, receipts and refunds.', 'Stripe takes the cards.']);
                _t = expect;
                return [4 /*yield*/, keyed(one, 'plan-ask-1')];
            case 28:
                _t.apply(void 0, [(_28 = (_36.sent())) === null || _28 === void 0 ? void 0 : _28.props.label]).toBe('Ask about this task');
                return [4 /*yield*/, pressed(tab, 'plan-read')];
            case 29:
                _36.sent();
                _u = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, markdown()];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())[0]) === null || _a === void 0 ? void 0 : _a.includes('## 5. Bank')) ? true : undefined)];
                        }
                    }); }); })];
            case 30:
                _u.apply(void 0, [_36.sent()]).toBe(true);
                return [4 /*yield*/, pressed(tab, 'plan-back')];
            case 31:
                _36.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, markdown()];
                            case 1: return [2 /*return*/, (((_a = (_b.sent())[0]) === null || _a === void 0 ? void 0 : _a.startsWith('Seeds sold to every garden.')) ? true : undefined)];
                        }
                    }); }); })
                    // (no task is left for the person: one an older plan's file marks as theirs has Start too, and a task does it)
                ];
            case 32:
                _36.sent();
                // (no task is left for the person: one an older plan's file marks as theirs has Start too, and a task does it)
                _v = expect;
                return [4 /*yield*/, keyed(tab, 'plan-start-2')];
            case 33:
                // (no task is left for the person: one an older plan's file marks as theirs has Start too, and a task does it)
                _v.apply(void 0, [_36.sent()]).toBeDefined();
                _w = expect;
                return [4 /*yield*/, tab.find({ type: 'Text', text: 'For you' })];
            case 34:
                _w.apply(void 0, [_36.sent()]).toBeUndefined();
                return [4 /*yield*/, pressed(tab, 'plan-start-1')
                    // Start begins the task itself, with the line the plan follows it by and nothing said in the chat, even where the app starts none
                    // for the panel, as in this test world: the panel then says so for a moment, and Start stands again
                ];
            case 35:
                _36.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, prompts.find(function (text) { return text.includes('this is your job: Fit the checkout so that cards'); })];
                    }); }); })];
            case 36:
                asked = _36.sent();
                expect(asked).toContain('Plan to-do: shop/1');
                _x = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, pane.find({ type: 'Text', text: /^“Fit the checkout so that cards.*” didn't start\. Press it again\.$/ })];
                    }); }); })];
            case 37:
                _x.apply(void 0, [_36.sent()]).toBeDefined();
                _y = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (kept().items.find(function (one) { return one.id === '1' && !('asked' in one); }) ? keyed(tab, 'plan-start-1') : undefined)];
                    }); }); })];
            case 38:
                _y.apply(void 0, [_36.sent()]).toBeDefined();
                // (its task is the second this world numbers: the panel's own start, which the world answers nothing, was the first)
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Fit the checkout', prompt: "Fit the checkout in /repo.\nPlan to-do: shop/1" }))];
            case 39:
                // (its task is the second this world numbers: the panel's own start, which the world answers nothing, was the first)
                _36.sent();
                _z = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, kept().items.find(function (one) { return one.task === 'a2'; })];
                    }); }); })];
            case 40:
                _z.apply(void 0, [_36.sent()]).toMatchObject({ state: 'working' });
                // Among the cards the task stands under its plan's name and bar, which a plan with nothing up has not; the name opens the plan
                return [4 /*yield*/, pressed(pane, 'tasks-all')];
            case 41:
                // Among the cards the task stands under its plan's name and bar, which a plan with nothing up has not; the name opens the plan
                _36.sent();
                _0 = expect;
                return [4 /*yield*/, until(function () { return keyed(pane, 'plan-go-shop'); })];
            case 42:
                _0.apply(void 0, [_36.sent()]).toBeDefined();
                _1 = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Box' })];
            case 43:
                _1.apply(void 0, [(_36.sent()).filter(function (one) { var _a; return /^(plan-head-shop|todo-a2)$/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); }).map(function (one) { return one.key; })]).toEqual(['plan-head-shop', 'todo-a2']);
                opened.length = 0;
                return [4 /*yield*/, pressed(pane, 'plan-go-shop')];
            case 44:
                _36.sent();
                _2 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (opened.includes('plan-shop') ? true : undefined)];
                    }); }); })];
            case 45:
                _2.apply(void 0, [_36.sent()]).toBe(true);
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a2', message: 'Fitted: the checkout takes cards and the receipt is sent.' })];
            case 46:
                _36.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', agentId: 'a2' })];
            case 47:
                _36.sent();
                return [4 /*yield*/, clock.advance(21000)
                    // Delivered is not yet done: the task's line says the first line of its result, and Mark as done makes it Done
                ];
            case 48:
                _36.sent();
                // Delivered is not yet done: the task's line says the first line of its result, and Mark as done makes it Done
                _3 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, kept().items.find(function (one) { return one.id === '1' && one.state === 'delivered'; })];
                    }); }); })];
            case 49:
                // Delivered is not yet done: the task's line says the first line of its result, and Mark as done makes it Done
                _3.apply(void 0, [_36.sent()]).toMatchObject({ done: false, result: 'Fitted: the checkout takes cards and the receipt is sent.' });
                _4 = expect;
                return [4 /*yield*/, shows('0 of 2 tasks done · 1 delivered')];
            case 50:
                _4.apply(void 0, [_36.sent()]).toBeDefined();
                // (delivered, its card stays in its plan among the cards, under the plan's line, and does not go to the top of the panel)
                return [4 /*yield*/, pressed(pane, 'tasks-all')];
            case 51:
                // (delivered, its card stays in its plan among the cards, under the plan's line, and does not go to the top of the panel)
                _36.sent();
                _5 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                _a = (function (order) { return (order.length === 2 ? order : undefined); });
                                return [4 /*yield*/, pane.findAll({ type: 'Box' })];
                            case 1: return [2 /*return*/, (_a.apply(void 0, [(_b.sent()).filter(function (one) { var _a; return /^(plan-head-shop|todo-a2)$/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); }).map(function (one) { return one.key; })]))];
                        }
                    }); }); })];
            case 52:
                _5.apply(void 0, [_36.sent()]).toEqual(['plan-head-shop', 'todo-a2']);
                _6 = expect;
                return [4 /*yield*/, until(function () { return keyed(tab, 'plan-task-1'); })];
            case 53:
                _6.apply(void 0, [(_29 = (_36.sent())) === null || _29 === void 0 ? void 0 : _29.props.label]).toBe('Fitted: the checkout takes cards and the receipt is sent.');
                return [4 /*yield*/, pressed(tab, 'plan-done-1')];
            case 54:
                _36.sent();
                _7 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, kept().items.find(function (one) { return one.id === '1' && one.done; })];
                    }); }); })];
            case 55:
                _7.apply(void 0, [_36.sent()]).toBeDefined();
                _8 = expect;
                return [4 /*yield*/, shows('1 of 2 tasks done')];
            case 56:
                _8.apply(void 0, [_36.sent()]).toBeDefined();
                // The person ticks what they did themselves. No to-do is typed in: the plan is talked over with Claude in the box above the chat,
                // whose words start a task that changes the plan, with nothing said in the chat; the plan then says Claude is on it
                return [4 /*yield*/, pressed(tab, 'plan-tick-2')];
            case 57:
                // The person ticks what they did themselves. No to-do is typed in: the plan is talked over with Claude in the box above the chat,
                // whose words start a task that changes the plan, with nothing said in the chat; the plan then says Claude is on it
                _36.sent();
                _9 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, kept().items.find(function (one) { return one.id === '2' && one.done; })];
                    }); }); })];
            case 58:
                _9.apply(void 0, [_36.sent()]).toBeDefined();
                _10 = expect;
                return [4 /*yield*/, tab.findAll({ type: 'Input' })];
            case 59:
                _10.apply(void 0, [(_36.sent()).length]).toBe(0);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 60:
                band = _36.sent();
                box = function (id) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, band.findAll({ type: 'Input' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return String(one.key).startsWith("band-".concat(id, "-reply-plan-")); })];
                    }
                }); }); };
                return [4 /*yield*/, pressed(tab, 'plan-talk')];
            case 61:
                _36.sent();
                _11 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, band.find({ type: 'Text', text: '↳ About the plan “Seed shop”' })];
                    }); }); })];
            case 62:
                _11.apply(void 0, [_36.sent()]).toBeDefined();
                _13 = (_12 = band).input;
                _24 = {};
                return [4 /*yield*/, until(function () { return box('shop'); })];
            case 63: return [4 /*yield*/, _13.apply(_12, [(_24.key = (_31 = (_30 = (_36.sent())) === null || _30 === void 0 ? void 0 : _30.key) !== null && _31 !== void 0 ? _31 : '', _24.text = 'Add refunds before the bank', _24)])];
            case 64:
                _36.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, prompts.find(function (text) { return text.includes('"Add refunds before the bank"'); })];
                    }); }); })];
            case 65:
                talked = _36.sent();
                expect(talked).toContain('Plan to work on: shop');
                expect(talked).toContain("".concat(MEMORY, "/plans/shop.json"));
                // (changed in place: a new to-do goes into its phase, never into a second phase of the same name added at the end)
                expect(talked).toContain('never into a second phase of the same name');
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Work on the seed shop plan', prompt: "".concat(talked) }))];
            case 66:
                _36.sent();
                _14 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, kept().planner];
                    }); }); })];
            case 67:
                _14.apply(void 0, [_36.sent()]).toMatchObject({ state: 'working' });
                _15 = expect;
                return [4 /*yield*/, shows('Claude is on it · Working')];
            case 68:
                _15.apply(void 0, [_36.sent()]).toBeDefined();
                // A question about one task, asked from its tab, names that task
                return [4 /*yield*/, pressed(one, 'plan-ask-1')];
            case 69:
                // A question about one task, asked from its tab, names that task
                _36.sent();
                _16 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, band.find({ type: 'Text', text: /^↳ About the task “Fit the checkout/ })];
                    }); }); })];
            case 70:
                _16.apply(void 0, [_36.sent()]).toBeDefined();
                _18 = (_17 = band).input;
                _25 = {};
                return [4 /*yield*/, until(function () { return box('shop/1'); })];
            case 71: return [4 /*yield*/, _18.apply(_17, [(_25.key = (_33 = (_32 = (_36.sent())) === null || _32 === void 0 ? void 0 : _32.key) !== null && _33 !== void 0 ? _33 : '', _25.text = 'Which cards does it take?', _25)])];
            case 72:
                _36.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, prompts.find(function (text) { return text.includes('Which cards does it take?'); })];
                    }); }); })];
            case 73:
                about = _36.sent();
                expect(about).toContain('the task 1, "Fit the checkout');
                expect(about).toContain('Plan to work on: shop');
                // A new plan the same way: said in the box, never named by hand
                return [4 /*yield*/, pressed(pane, 'tasks-planned')];
            case 74:
                // A new plan the same way: said in the box, never named by hand
                _36.sent();
                return [4 /*yield*/, pressed(pane, 'plan-new')];
            case 75:
                _36.sent();
                _19 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, band.find({ type: 'Text', text: '↳ A new plan' })];
                    }); }); })];
            case 76:
                _19.apply(void 0, [_36.sent()]).toBeDefined();
                _21 = (_20 = band).input;
                _26 = {};
                return [4 /*yield*/, until(function () { return box('plans-new'); })];
            case 77: return [4 /*yield*/, _21.apply(_20, [(_26.key = (_35 = (_34 = (_36.sent())) === null || _34 === void 0 ? void 0 : _34.key) !== null && _35 !== void 0 ? _35 : '', _26.text = 'Garden beds for spring', _26)])];
            case 78:
                _36.sent();
                _22 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, prompts.find(function (text) { return text.includes('wants a new plan, said in the panel: "Garden beds for spring"'); })];
                    }); }); })];
            case 79:
                _22.apply(void 0, [_36.sent()]).toContain('Plan to work on: plans-new');
                expect(submitted.filter(function (text) { return /Plan to (?:do|work on):|in the panel/.test(text); })).toEqual([]);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'plan-farm', props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 80:
                farm = _36.sent();
                heads = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, farm.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { var _a, _b; return String((_b = (_a = one.props.children) !== null && _a !== void 0 ? _a : one.text) !== null && _b !== void 0 ? _b : ''); }).filter(function (text) { return ['Sow', 'Sell', 'Only you', 'Later'].includes(text); })];
                    }
                }); }); };
                _23 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                _a = (function (found) { return (found.length ? found : undefined); });
                                return [4 /*yield*/, heads()];
                            case 1: return [2 /*return*/, (_a.apply(void 0, [_b.sent()]))];
                        }
                    }); }); })];
            case 81:
                _23.apply(void 0, [_36.sent()]).toEqual(['Sow', 'Only you', 'Sell', 'Later']);
                return [4 /*yield*/, farm.findAll({ type: 'Button' })];
            case 82:
                keys = (_36.sent()).map(function (one) { var _a; return (_a = one.key) !== null && _a !== void 0 ? _a : ''; });
                expect(keys.filter(function (key) { return /^plan-todo-\d-l0-/.test(key); }).map(function (key) { return key.split('-')[2]; })).toEqual(['1', '4', '2', '3']);
                expect(keys.filter(function (key) { return key.startsWith('plan-many-farm-'); }).map(function (key) { return key.split('-')[4]; })).toEqual(['0']);
                return [2 /*return*/];
        }
    });
}); });
parked("Talk on a plan, a phase of it, a task of it and in the bar opens the talking window over the chat at once, about what it stood beside, with nothing said in the chat; a meeting asked for in the chat opens it too; and what is said aloud there comes into the chat as the person's own message, whose reply the voice says back", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, opened, submitted, own, hear, clock, plan, tab, band, _b, _c, _d, windows, aboutOf, ended, _e, _f, _g, _h, _j, _k, _l, heard, _m, _o, _p, _q, _r, one, _s, _t, _i, _u, _v, typed, name_1, was, r, _w, _x;
    var _this = this;
    var _y, _z, _0, _1, _2, _3, _4, _5;
    return __generator(this, function (_6) {
        switch (_6.label) {
            case 0:
                _a = world(on), files = _a.files, opened = _a.opened, submitted = _a.submitted, own = _a.own, hear = _a.hear, clock = _a.clock;
                plan = { id: 'shop', title: 'Seed shop', folder: '/repo', phases: [{ name: 'Phase 1', about: 'People can pay.' }], items: [{ id: '1', text: 'Fit the checkout', group: 'Phase 1', task: 'a9', chat: 'other', state: 'delivered' }, { id: '2', text: 'Send the receipts', group: 'Phase 1' }] };
                files.set("".concat(MEMORY, "/plans/shop.json"), JSON.stringify(plan));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _6.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'plan-shop', props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                tab = _6.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 3:
                band = _6.sent();
                return [4 /*yield*/, clock.advance(1000)
                    // Talk stands beside Talk about this plan, beside Start phase on each phase, and in the bar above the chat with nothing at work
                ];
            case 4:
                _6.sent();
                // Talk stands beside Talk about this plan, beside Start phase on each phase, and in the bar above the chat with nothing at work
                _b = expect;
                return [4 /*yield*/, until(function () { return keyed(tab, 'plan-meet-plan'); })];
            case 5:
                // Talk stands beside Talk about this plan, beside Start phase on each phase, and in the bar above the chat with nothing at work
                _b.apply(void 0, [(_y = (_6.sent())) === null || _y === void 0 ? void 0 : _y.props.label]).toBe('🎙 Talk');
                _c = expect;
                return [4 /*yield*/, keyed(tab, 'plan-meet-group-0')];
            case 6:
                _c.apply(void 0, [(_z = (_6.sent())) === null || _z === void 0 ? void 0 : _z.props.label]).toBe('🎙 Talk');
                _d = expect;
                return [4 /*yield*/, until(function () { return keyed(band, 'band-talk'); })];
            case 7:
                _d.apply(void 0, [(_0 = (_6.sent())) === null || _0 === void 0 ? void 0 : _0.props.label]).toBe('🎙 Talk');
                windows = function () { return own.filter(function (argv) { return String(argv[0]).endsWith('/bin/meet') && argv[1] === 'open'; }).map(function (argv) { return __spreadArray([String(argv[2]).replace(/^.*\/meetings\/\d{4}-\d\d-\d\d-/, '')], argv.slice(3, 4), true); }); };
                aboutOf = function (name) { var _a, _b; return JSON.parse((_b = (_a = __spreadArray([], files.entries(), true).find(function (_a) {
                    var path = _a[0];
                    return new RegExp("/meetings/\\d{4}-\\d\\d-\\d\\d-".concat(name, "/about\\.json$")).test(path);
                })) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : '{}'); };
                ended = function () { return __awaiter(_this, void 0, void 0, function () {
                    var _a;
                    var _this = this;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, pressed(band, 'band-talk-end')];
                            case 1:
                                _b.sent();
                                _a = ['ended'];
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, keyed(band, 'band-talk')];
                                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                                        }
                                    }); }); })];
                            case 2: return [2 /*return*/, (_a.concat([_b.sent()]))
                                // The press opens the window at once, about the plan, and the plan says it is talking in Talk's place; the bar, that a talk is on
                            ];
                        }
                    });
                }); };
                // The press opens the window at once, about the plan, and the plan says it is talking in Talk's place; the bar, that a talk is on
                return [4 /*yield*/, pressed(tab, 'plan-meet-plan')];
            case 8:
                // The press opens the window at once, about the plan, and the plan says it is talking in Talk's place; the bar, that a talk is on
                _6.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (windows().length === 1 ? windows() : undefined)];
                    }); }); })];
            case 9:
                _e.apply(void 0, [_6.sent()]).toEqual([['seed-shop', '--talk']]);
                expect(aboutOf('seed-shop')).toEqual({ kind: 'plan', about: 'shop', title: 'Seed shop', plan: "".concat(MEMORY, "/plans/shop.json") });
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tab.find({ type: 'Text', text: '● Talking' })];
                    }); }); })];
            case 10:
                _f.apply(void 0, [_6.sent()]).toBeDefined();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, band.find({ type: 'Text', text: '● Talking' })];
                    }); }); })];
            case 11:
                _g.apply(void 0, [_6.sent()]).toBeDefined();
                // (pressed again while it is open, beside another thing, its window comes to the front and opens no second one)
                return [4 /*yield*/, pressed(tab, 'plan-meet-group-0')];
            case 12:
                // (pressed again while it is open, beside another thing, its window comes to the front and opens no second one)
                _6.sent();
                _h = expect;
                _j = ['joined'];
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (own.some(function (argv) { return argv[1] === 'join'; }) ? true : undefined)];
                    }); }); })];
            case 13:
                _h.apply(void 0, [_j.concat([_6.sent()])]).toEqual(['joined', true]);
                expect(windows()).toHaveLength(1);
                // What is said aloud goes into the chat as the person's message, with what the talk is about; the turn's reply goes back to the
                // voice, its gist only, under the id it was handed over with
                hear({ kind: 'question', id: 'd1', said: 'What is left on this plan?', text: 'You: What is left on this plan?' });
                // (they go into the chat from the bar's next drawing, a hook of the mod's own)
                return [4 /*yield*/, clock.advance(1000)];
            case 14:
                // (they go into the chat from the bar's next drawing, a hook of the mod's own)
                _6.sent();
                _k = expect;
                _l = ['into the chat'];
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (submitted.includes('What is left on this plan?') ? true : undefined)];
                    }); }); })];
            case 15:
                _k.apply(void 0, [_l.concat([_6.sent()])]).toEqual(['into the chat', true]);
                return [4 /*yield*/, $.prompt.submit({ text: 'What is left on this plan?', wait: false, origin: composer })];
            case 16:
                heard = _6.sent();
                expect((_1 = heard.context) === null || _1 === void 0 ? void 0 : _1.join('\n')).toMatch(/said this aloud, in the talking window over this chat/);
                expect((_2 = heard.context) === null || _2 === void 0 ? void 0 : _2.join('\n')).toContain('It is about the phase “Phase 1” (shop/Phase 1).');
                expect(files.get("".concat(MEMORY, "/words/engine-id.said.md"))).toMatch(/\(said aloud in a talk\)\nWhat is left on this plan\?/);
                return [4 /*yield*/, $.turn.start({ text: 'What is left on this plan?', turnId: 'talk-1' })];
            case 17:
                _6.sent();
                return [4 /*yield*/, $.turn.complete({ answer: 'Only **the receipts** are left; I started them.\n\n- Send the receipts\n\n/repo/plan.md', durationMs: 1, isAborted: false, turnId: 'talk-1', reason: 'answer' })];
            case 18:
                _6.sent();
                _m = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (_a = own.find(function (argv) { return argv[1] === 'say'; })) === null || _a === void 0 ? void 0 : _a.slice(3)];
                    }); }); })];
            case 19:
                _m.apply(void 0, [_6.sent()]).toEqual(['--to', 'd1', 'Only the receipts are left; I started them.']);
                // End talk ends it; the next Talk, in the bar, just starts a new one, about nothing in particular
                _o = expect;
                return [4 /*yield*/, ended()];
            case 20:
                // End talk ends it; the next Talk, in the bar, just starts a new one, about nothing in particular
                _o.apply(void 0, [_6.sent()]).toEqual(['ended', true]);
                return [4 /*yield*/, pressed(band, 'band-talk')];
            case 21:
                _6.sent();
                _p = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (windows().length === 2 ? windows()[1] : undefined)];
                    }); }); })];
            case 22:
                _p.apply(void 0, [_6.sent()]).toEqual(['talk', '--talk']);
                _q = expect;
                return [4 /*yield*/, ended()];
            case 23:
                _q.apply(void 0, [_6.sent()]).toEqual(['ended', true]);
                // On a task of the plan, beside Ask about this task
                return [4 /*yield*/, pressed(tab, 'plan-todo-2-l0')];
            case 24:
                // On a task of the plan, beside Ask about this task
                _6.sent();
                _r = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (opened.includes('plan-shop__2') ? true : undefined)];
                    }); }); })];
            case 25:
                _r.apply(void 0, [_6.sent()]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'plan-shop__2', props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 26:
                one = _6.sent();
                return [4 /*yield*/, pressed(one, 'plan-meet-todo-2')];
            case 27:
                _6.sent();
                _s = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (windows().length === 3 ? windows()[2] : undefined)];
                    }); }); })];
            case 28:
                _s.apply(void 0, [_6.sent()]).toEqual(['send-the-receipts', '--talk']);
                expect(aboutOf('send-the-receipts')).toMatchObject({ kind: 'todo', about: 'shop/2' });
                _t = expect;
                return [4 /*yield*/, ended()];
            case 29:
                _t.apply(void 0, [_6.sent()]).toEqual(['ended', true]);
                _i = 0, _u = [['meet about the to-do', 'send-the-receipts'], ["Let's have a meeting about a garden shop", 'a-garden-shop']];
                _6.label = 30;
            case 30:
                if (!(_i < _u.length)) return [3 /*break*/, 34];
                _v = _u[_i], typed = _v[0], name_1 = _v[1];
                was = submitted.length;
                return [4 /*yield*/, $.prompt.submit({ text: typed !== null && typed !== void 0 ? typed : '', wait: false, origin: composer })];
            case 31:
                r = _6.sent();
                expect((_3 = r.context) === null || _3 === void 0 ? void 0 : _3.join('\n')).toMatch(/Codopus opened the talking window over this chat/);
                expect((_4 = windows().at(-1)) === null || _4 === void 0 ? void 0 : _4[0]).toMatch(new RegExp("^".concat(name_1)));
                expect(submitted.slice(was).filter(function (text) { return !text.startsWith('From Codopus'); })).toEqual([]);
                _w = expect;
                return [4 /*yield*/, ended()];
            case 32:
                _w.apply(void 0, [_6.sent()]).toEqual(['ended', true]);
                _6.label = 33;
            case 33:
                _i++;
                return [3 /*break*/, 30];
            case 34:
                // A message that only mentions a meeting opens none
                _x = expect;
                return [4 /*yield*/, $.prompt.submit({ text: 'how did the meeting about pricing go?', wait: false, origin: composer })];
            case 35:
                // A message that only mentions a meeting opens none
                _x.apply(void 0, [(_5 = (_6.sent()).context) === null || _5 === void 0 ? void 0 : _5.join('\n')]).not.toMatch(/talking window/);
                return [2 /*return*/];
        }
    });
}); });
