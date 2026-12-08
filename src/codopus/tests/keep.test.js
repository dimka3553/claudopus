// The chat's process: what is at work is recorded beside it, a card found at work after the process was replaced says the app
// closed while it worked, and the watcher that brings Codopus back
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
var LEDGER = "".concat(MEMORY, "/ledger/engine-id");
var KEEP_NOW = 1700000000000;
test("every task is written to the chat's ledger as it changes, with the chat's folder and process: its title, state, to-dos, last note, worktree and branch, the instructions it was started with and its saved transcript; a delivered task stays in it until it is marked done; no keeper is started, whatever runs the chat", SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, kept, task, _b, list, made, _c;
    var _this = this;
    var _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                _a = world(on, { env: { CLAUDE_SSH_DAEMON_CHILD: '1' } }), files = _a.files, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _e.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'solve the cameras', wait: false, origin: composer })];
            case 2:
                _e.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Solve the cameras', prompt: 'Solve the cameras with the new rig: Sam wants all 158 frames placed.' }))];
            case 3:
                _e.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__todo', tool_use_id: 'd1', agentId: 'a1', item: 'Place the frames', state: 'doing' })];
            case 4:
                _e.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__note', tool_use_id: 'n1', agentId: 'a1', text: 'I am placing frame 40 of 158.' })];
            case 5:
                _e.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'w1', agentId: 'a1', command: 'cd /work/rig && git worktree add -b cams ../rig-cams origin/main' })];
            case 6:
                _e.sent();
                kept = function () { var _a; return JSON.parse((_a = files.get("".concat(LEDGER, ".json"))) !== null && _a !== void 0 ? _a : '{}'); };
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (_a = kept().tasks) === null || _a === void 0 ? void 0 : _a.find(function (one) { return one.id === 'a1'; })];
                    }); }); })];
            case 7:
                task = _e.sent();
                expect([kept().chat, kept().folder, kept().pid]).toEqual(['engine-id', '/repo', '4242']);
                expect(task).toMatchObject({ title: 'Solve the cameras', state: 'working', note: 'I am placing frame 40 of 158.', transcript: "".concat(HOME, "/.claude/projects/-repo/engine-id/subagents/agent-a1.jsonl"), card: { items: [{ text: 'Place the frames' }], worktree: '/work/rig-cams', branch: 'cams' } });
                // (the instructions as the chat wrote them, before the rules every task is given)
                expect(files.get("".concat(LEDGER, "/a1.brief.md"))).toBe('Solve the cameras with the new rig: Sam wants all 158 frames placed.');
                // It hands in its result, its to-do ticked: delivered, and still in the ledger for the person to look at
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__todo', tool_use_id: 'd2', agentId: 'a1', item: 'Place the frames', state: 'done' })];
            case 8:
                // It hands in its result, its to-do ticked: delivered, and still in the ledger for the person to look at
                _e.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: 'Solved: all 158 frames placed, and the report is written with every number.\n\nReport added: https://os.example.com/reports/9' })];
            case 9:
                _e.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', agentId: 'a1' })];
            case 10:
                _e.sent();
                return [4 /*yield*/, clock.advance(21000)];
            case 11:
                _e.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (_a = kept().tasks) === null || _a === void 0 ? void 0 : _a.find(function (one) { return one.id === 'a1' && one.state === 'delivered'; })];
                    }); }); })];
            case 12:
                _b.apply(void 0, [_e.sent()]).toBeDefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 13:
                list = _e.sent();
                made = function () { var _a, _b, _c, _d; return (_d = (_c = (_b = (_a = kept().tasks) === null || _a === void 0 ? void 0 : _a.find(function (one) { return one.id === 'a1'; })) === null || _b === void 0 ? void 0 : _b.card) === null || _c === void 0 ? void 0 : _c.made) === null || _d === void 0 ? void 0 : _d.made.map(function (one) { return one.path; }); };
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, ((_a = made()) === null || _a === void 0 ? void 0 : _a.length) ? made() : undefined];
                    }); }); })];
            case 14:
                _c.apply(void 0, [_e.sent()]).toEqual(['https://os.example.com/reports/9']);
                return [4 /*yield*/, list.unmount()];
            case 15:
                _e.sent();
                expect((_d = files.get("".concat(MEMORY, "/log.md"))) !== null && _d !== void 0 ? _d : '').not.toContain('keeper');
                expect(__spreadArray([], files.keys(), true).filter(function (path) { return /\/keep\/engine-id\.(state|handover)$/.test(path); })).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
test('each chat beats for the watcher that brings Codopus back from the start of its load, naming its process, the key its copy has in the settings, the settings file and its load, and starts the watcher', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, beat, order, _b, first, load, rest;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _a = world(on), files = _a.files, clock = _a.clock;
                // This copy is loaded from a marketplace that is a folder on this Mac, as Codopus's own checkout: its key is that marketplace's
                files.set("".concat(HOME, "/.claude/plugins/known_marketplaces.json"), JSON.stringify({ other: { installLocation: '/elsewhere' }, mine: { installLocation: PLUGIN.replace(/\/mods\/codopus$/, '') } }));
                beat = "".concat(MEMORY, "/keep/engine-id.beat");
                // The beat is written before the rest of the start (here, the index a first start writes): a busy Mac took over a minute to reach
                // the end of a start, and the watcher took each fresh load for one switched off and loaded it again (27 Nov)
                files.delete("".concat(MEMORY, "/index.md"));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                order = __spreadArray([], files.keys(), true);
                expect(order.indexOf(beat)).toBeGreaterThan(-1);
                expect(order.indexOf(beat)).toBeLessThan(order.indexOf("".concat(MEMORY, "/index.md")));
                _b = ((_c = files.get(beat)) !== null && _c !== void 0 ? _c : '').split('\n'), first = _b[0], load = _b[1], rest = _b.slice(2);
                expect(first).toBe("4242\tcodopus@mine\t".concat(HOME, "/.claude/settings.json"));
                expect(load).toMatch(/^\d{15}-[a-z0-9]+$/);
                expect(rest).toEqual(['']);
                expect(files.get("".concat(MEMORY, "/log.md"))).not.toContain('was not started');
                files.set(beat, 'old');
                return [4 /*yield*/, clock.advance(3000)];
            case 2:
                _d.sent();
                expect(files.get(beat)).toContain('4242');
                return [2 /*return*/];
        }
    });
}); });
test("each chat's start gives its tasks the hour's prompt cache in the person's own Claude Code settings, every other key as it was; a value of theirs, or a file that is not a plain JSON object, stays as it is", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, settings, theirs, _i, _a, text;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                files = world(on).files;
                settings = "".concat(HOME, "/.claude/settings.json");
                theirs = { model: 'opus', env: { SOME_SETTING: '1' }, permissions: { allow: ['Bash(ls:*)'] }, enabledPlugins: { 'codopus@codopus': true }, statusLine: { text: 'café' } };
                files.set(settings, JSON.stringify(theirs));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _c.sent();
                expect(files.get(settings)).toBe("".concat(JSON.stringify(__assign(__assign({}, theirs), { subagentPromptCacheTtl: '1h' }), null, 2), "\n"));
                _i = 0, _a = [JSON.stringify(__assign(__assign({}, theirs), { subagentPromptCacheTtl: '5m' })), '{ "model": "opus", ', '{ "id": 12345678901234567 }', '[]'];
                _c.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 5];
                text = _a[_i];
                files.set(settings, text);
                return [4 /*yield*/, $.session.start(start)];
            case 3:
                _c.sent();
                expect(files.get(settings)).toBe(text);
                _c.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5:
                // A Mac with no settings file yet has one with only this
                files.delete(settings);
                return [4 /*yield*/, $.session.start(start)];
            case 6:
                _c.sent();
                expect(JSON.parse((_b = files.get(settings)) !== null && _b !== void 0 ? _b : '{}')).toEqual({ subagentPromptCacheTtl: '1h' });
                return [2 /*return*/];
        }
    });
}); });
test("after the chat's process was replaced, as when the app quits or drops the chat, every task comes back from the ledger: one that was at work, or stopped by no one as the process ended, is Interrupted, never done, its edge orange even while it acted on a reply, and goes on by itself in its own run from the end of the chat's next turn, unless it went on so less than half an hour before, when it waits for Carry on; one that only waited on its question still waits, its buttons on it, and its answer goes to that same task; delivered and stopped by the person stay so; what Claude Code runs again stays at work; the chat is told nothing, and a reload in the same process cuts nothing; one that takes a step, however it was started, is at work again; Carry on shows the card at work from the press, before its message has gone, and leaves the other cards' Carry on as they were", SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var sent, isSlow, going, _a, files, clock, resumed, submitted, at, card, cards, lastProcess, lines, _b, now, look, _c, _d, _e, _f, _g, _, e_1_1, _h, _j, _k, pane, _l, _m, ledgerNow, _o, before, other, press, _p, _q, texts, pressedLook, _r, _s, _t, _u, _v, _w, _x, _y;
    var _z, _0;
    var _this = this;
    var _1, e_1, _2, _3;
    var _4, _5, _6, _7, _8, _9, _10;
    return __generator(this, function (_11) {
        switch (_11.label) {
            case 0:
                sent = function () { return undefined; };
                isSlow = false;
                going = new Promise(function (done) { return (sent = done); });
                _a = world(on, { agents: { a8: 'running' }, ended: new Set(['a9']), slow: function (what) { return (isSlow && what === 'send a7' ? going : undefined); } }), files = _a.files, clock = _a.clock, resumed = _a.resumed, submitted = _a.submitted;
                at = KEEP_NOW - 600000;
                card = function (id, title, more) {
                    if (more === void 0) { more = {}; }
                    return (__assign({ id: id, parentId: '', isFork: false, tokens: 0, title: title, words: '', items: [], entries: [], answer: '', startedAt: at - 60000, endedAt: 0, status: 'working', model: 'claude-opus-5-5' }, more));
                };
                cards = [
                    card('a7', 'Solve the cameras', { items: [{ text: 'Place the frames', state: 'done' }, { text: 'Write the report', state: 'doing' }], entries: [{ at: at, kind: 'note', text: 'I am writing the report.' }], worktree: '/work/rig-cams', branch: 'cams' }),
                    card('a8', 'Train the splats'),
                    card('a9', 'Clean the frames', { ask: { text: 'May I delete the 12 old frames?', choices: ['Delete them', 'Keep them'], from: 'a9', at: at } }),
                    // (cut off before, then answered in words, which carries it on)
                    card('a3', 'Sort the takes', { status: 'failed', why: 'The app closed while it worked', endedAt: at, up: true, ask: { text: 'Which take first?', from: 'a3', at: at, replied: { text: 'the best one', at: at, isWaking: true } } }),
                    card('a5', 'Check the totals', { status: 'done', endedAt: at, up: true, reportAt: at, answer: 'March adds up.' }),
                    card('a6', 'Draw the chart', { status: 'stopped', endedAt: at, up: true, byYou: { at: at } }),
                    // (stopped by no one, as the app's quit stops every task, as the process ended)
                    card('a4', 'Fit the ears', { status: 'stopped', endedAt: at - 1000, up: true, stoppedUnasked: true }),
                ];
                lastProcess = function (pid) { return files.set("".concat(LEDGER, ".json"), JSON.stringify({ chat: 'engine-id', title: '', folder: '/repo', pid: pid, savedAt: at, tasks: cards.map(function (one) { return ({ id: one.id, title: one.title, state: '', note: '', transcript: '', card: one }); }) })); };
                files.set("".concat(LEDGER, "/a7.brief.md"), 'Solve the cameras with the new rig: all 158 frames placed.');
                lines = function () { return __awaiter(_this, void 0, void 0, function () {
                    var pane, texts, buttons;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
                            case 1:
                                pane = _a.sent();
                                return [4 /*yield*/, pane.findAll({ type: 'Text' })];
                            case 2:
                                texts = (_a.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); });
                                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
                            case 3:
                                buttons = (_a.sent()).map(function (one) { var _a; return String((_a = one.props.label) !== null && _a !== void 0 ? _a : ''); });
                                return [4 /*yield*/, pane.unmount()];
                            case 4:
                                _a.sent();
                                return [2 /*return*/, { cut: texts.filter(function (text) { return text.startsWith('⏸ Interrupted'); }).length, said: texts, carry: buttons.filter(function (label) { return label === 'Carry on'; }).length, again: buttons.filter(function (label) { return label === 'Start again'; }).length }];
                        }
                    });
                }); };
                // The same process wrote it: a reload of the mod, which ends nothing
                lastProcess('4242');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _11.sent();
                return [4 /*yield*/, clock.advance(31000)];
            case 2:
                _11.sent();
                _b = expect;
                return [4 /*yield*/, lines()];
            case 3:
                _b.apply(void 0, [(_11.sent()).cut]).toBe(0);
                // Another process wrote it and is gone: what was at work ended with it, and each card comes back whole
                lastProcess('3131');
                return [4 /*yield*/, $.session.start(start)];
            case 4:
                _11.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, lines()];
                            case 1:
                                if (!((_b.sent()).cut === 3)) return [3 /*break*/, 3];
                                return [4 /*yield*/, lines()];
                            case 2:
                                _a = _b.sent();
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })
                    // (each says why, never a note of its own from before the close)
                ];
            case 5:
                now = _11.sent();
                // (each says why, never a note of its own from before the close)
                expect(now === null || now === void 0 ? void 0 : now.said.filter(function (text) { return text.startsWith('⏸ Interrupted'); })).toEqual(Array(3).fill('⏸ Interrupted · The app closed while it worked'));
                expect(now === null || now === void 0 ? void 0 : now.said).not.toContain(' · I am writing the report.');
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 6:
                look = _11.sent();
                _c = expect;
                return [4 /*yield*/, look.findAll({ type: 'Box' })];
            case 7:
                _c.apply(void 0, [(_11.sent()).filter(function (one) { return one.props.width === 1 && one.props.backgroundColor === '#F0703C'; }).length]).toBe(3);
                return [4 /*yield*/, look.unmount()
                    // (a8, which Claude Code runs again, stays at work)
                ];
            case 8:
                _11.sent();
                // (a8, which Claude Code runs again, stays at work)
                expect(now === null || now === void 0 ? void 0 : now.said).toEqual(expect.arrayContaining(['Solve the cameras', 'Fit the ears', 'May I delete the 12 old frames?', '◐ Delivered', 'Stopped', '1 waiting · 1 working', ' · 1 delivered', ' · 3 interrupted', 'Opus 5.5 · 1 of 2 to-dos done · 11m 31s']));
                expect([now === null || now === void 0 ? void 0 : now.carry, now === null || now === void 0 ? void 0 : now.again, now === null || now === void 0 ? void 0 : now.said.some(function (text) { return text.startsWith('✓ Done'); })]).toEqual([3, 1, false]);
                expect(files.get("".concat(MEMORY, "/log.md"))).toContain("the chat's process was replaced (3131 to 4242) while work was at work: a7, a4 ended with it");
                // Nothing goes before the chat's turn ends, and the chat is told to start nothing
                return [4 /*yield*/, clock.advance(91000)];
            case 9:
                // Nothing goes before the chat's turn ends, and the chat is told to start nothing
                _11.sent();
                expect([resumed, submitted.filter(function (line) { return /Carry on|again/.test(line); })]).toEqual([[], []]);
                // Loaded again in this process, the cards are as they were: cut off once, never a second time
                return [4 /*yield*/, $.session.start(start)];
            case 10:
                // Loaded again in this process, the cards are as they were: cut off once, never a second time
                _11.sent();
                return [4 /*yield*/, clock.advance(31000)];
            case 11:
                _11.sent();
                _d = expect;
                return [4 /*yield*/, lines()];
            case 12:
                _d.apply(void 0, [(_11.sent()).cut]).toBe(3);
                _11.label = 13;
            case 13:
                _11.trys.push([13, 18, 19, 24]);
                _e = true, _f = __asyncValues($.turn.step({ turnId: 'back', index: 0, model: 'm', messageCount: 2, agentId: 'a4' }));
                _11.label = 14;
            case 14: return [4 /*yield*/, _f.next()];
            case 15:
                if (!(_g = _11.sent(), _1 = _g.done, !_1)) return [3 /*break*/, 17];
                _3 = _g.value;
                _e = false;
                _ = _3;
                void _;
                _11.label = 16;
            case 16:
                _e = true;
                return [3 /*break*/, 14];
            case 17: return [3 /*break*/, 24];
            case 18:
                e_1_1 = _11.sent();
                e_1 = { error: e_1_1 };
                return [3 /*break*/, 24];
            case 19:
                _11.trys.push([19, , 22, 23]);
                if (!(!_e && !_1 && (_2 = _f.return))) return [3 /*break*/, 21];
                return [4 /*yield*/, _2.call(_f)];
            case 20:
                _11.sent();
                _11.label = 21;
            case 21: return [3 /*break*/, 23];
            case 22:
                if (e_1) throw e_1.error;
                return [7 /*endfinally*/];
            case 23: return [7 /*endfinally*/];
            case 24:
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, lines()];
                            case 1: return [2 /*return*/, ((_a.sent()).cut === 2 ? true : undefined)];
                        }
                    }); }); })];
            case 25:
                _h.apply(void 0, [_11.sent()]).toBe(true);
                // The chat's turn ends: a7 goes on by itself in its own run, told the app's close stopped it; a4, at work again already, is
                // sent nothing, and a3, cut off before this process, waits for its answer as it did
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't9', reason: 'answer' })];
            case 26:
                // The chat's turn ends: a7 goes on by itself in its own run, told the app's close stopped it; a4, at work again already, is
                // sent nothing, and a3, cut off before this process, waits for its answer as it did
                _11.sent();
                _j = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (text) { return text.startsWith('a7: The Claude app closed while you worked'); })];
                    }); }); })];
            case 27:
                _j.apply(void 0, [_11.sent()]).toContain('Codopus carries you on by itself now that the chat is back: go on from where you stopped');
                _k = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, lines()];
                            case 1: return [2 /*return*/, ((_a.sent()).cut === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 28:
                _k.apply(void 0, [_11.sent()]).toBe(true);
                expect(resumed.filter(function (text) { return text.startsWith('a4: '); })).toEqual([]);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 29:
                pane = _11.sent();
                _l = expect;
                return [4 /*yield*/, keyed(pane, "carry-small-a7")];
            case 30:
                _l.apply(void 0, [_11.sent()]).toBeUndefined();
                _m = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, pane.find({ type: 'Text', text: /Write the report/ })];
                    }); }); })];
            case 31:
                _m.apply(void 0, [_11.sent()]).toBeDefined();
                return [4 /*yield*/, pane.unmount()
                    // The process is replaced again within half an hour: what went on so is cut off and waits for Carry on this time
                ];
            case 32:
                _11.sent();
                ledgerNow = JSON.parse((_4 = files.get("".concat(LEDGER, ".json"))) !== null && _4 !== void 0 ? _4 : '{}');
                files.set("".concat(LEDGER, ".json"), JSON.stringify(__assign(__assign({}, ledgerNow), { pid: '3131' })));
                return [4 /*yield*/, $.session.start(start)];
            case 33:
                _11.sent();
                _o = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, lines()];
                            case 1: return [2 /*return*/, ((_a.sent()).cut === 3 ? true : undefined)];
                        }
                    }); }); })];
            case 34:
                _o.apply(void 0, [_11.sent()]).toBe(true);
                expect(files.get("".concat(MEMORY, "/log.md"))).toContain("left for the person's Carry on: a7, a4");
                before = resumed.length;
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't10', reason: 'answer' })];
            case 35:
                _11.sent();
                return [4 /*yield*/, clock.advance(31000)];
            case 36:
                _11.sent();
                expect(resumed.length).toBe(before);
                // Carry on: the task itself goes on in its own run, told the person pressed it; nothing is said in the chat. Its card is at
                // work from the press, before the message has gone, and the other card's Carry on keeps its key, so a press on it still lands
                isSlow = true;
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 37:
                pane = _11.sent();
                return [4 /*yield*/, keyed(pane, 'carry-small-a3')];
            case 38:
                other = (_5 = (_11.sent())) === null || _5 === void 0 ? void 0 : _5.key;
                _q = (_p = pane).press;
                _z = {};
                return [4 /*yield*/, keyed(pane, 'carry-small-a7')];
            case 39:
                press = _q.apply(_p, [(_z.key = (_7 = (_6 = (_11.sent())) === null || _6 === void 0 ? void 0 : _6.key) !== null && _7 !== void 0 ? _7 : '', _z)]);
                texts = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.findAll({ type: 'Text' })];
                        case 1: return [2 /*return*/, (_a.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, texts()];
                            case 1:
                                if (!((_b.sent()).filter(function (text) { return text.startsWith('⏸ Interrupted'); }).length === 2)) return [3 /*break*/, 3];
                                return [4 /*yield*/, texts()];
                            case 2:
                                _a = _b.sent();
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 40:
                pressedLook = _11.sent();
                _r = expect;
                _s = [pressedLook === null || pressedLook === void 0 ? void 0 : pressedLook.includes('✓ You pressed “Carry on”'), resumed.slice(before).some(function (text) { return text.startsWith('a7: '); })];
                return [4 /*yield*/, keyed(pane, 'carry-small-a3')];
            case 41:
                _r.apply(void 0, [_s.concat([(_8 = (_11.sent())) === null || _8 === void 0 ? void 0 : _8.key])]).toEqual([true, false, other]);
                sent();
                return [4 /*yield*/, press];
            case 42:
                _11.sent();
                _t = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.slice(before).find(function (text) { return text.startsWith('a7: The Claude app closed while you worked'); })];
                    }); }); })];
            case 43:
                _t.apply(void 0, [_11.sent()]).toContain('pressed Carry on: go on from where you stopped');
                return [4 /*yield*/, pane.unmount()];
            case 44:
                _11.sent();
                _u = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, lines()];
                            case 1: return [2 /*return*/, ((_a.sent()).cut === 2 ? true : undefined)];
                        }
                    }); }); })];
            case 45:
                _u.apply(void 0, [_11.sent()]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 46:
                pane = _11.sent();
                _v = expect;
                return [4 /*yield*/, keyed(pane, "carry-small-a7")];
            case 47:
                _v.apply(void 0, [_11.sent()]).toBeUndefined();
                _x = (_w = pane).press;
                _0 = {};
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 48: 
            // The question of the task that waited on it is answered as ever: the answer starts that same task again, and no fresh one
            return [4 /*yield*/, _x.apply(_w, [(_0.key = (_10 = (_9 = (_11.sent()).find(function (one) { return one.props.label === 'Delete them'; })) === null || _9 === void 0 ? void 0 : _9.key) !== null && _10 !== void 0 ? _10 : '', _0)])];
            case 49:
                // The question of the task that waited on it is answered as ever: the answer starts that same task again, and no fresh one
                _11.sent();
                _y = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, resumed.find(function (text) { return text.startsWith('a9: ') && text.includes('Delete them'); })];
                    }); }); })];
            case 50:
                _y.apply(void 0, [_11.sent()]).toBeDefined();
                expect([files.has("".concat(LEDGER, "/a9.carry.md")), submitted.some(function (text) { return text.includes('(a9)') || /Carry on/.test(text); }), prompts.filter(function (text) { return text.includes('.carry.md'); })]).toEqual([false, false, []]);
                return [4 /*yield*/, pane.unmount()];
            case 51:
                _11.sent();
                return [2 /*return*/];
        }
    });
}); });
test("a task the app stops as it quits, with no Stop of the person's or the chat's, is Interrupted in the next process; one the person stopped stays stopped", SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, pane, kept, _a, read, now;
    var _this = this;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                files = world(on).files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _b.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'two jobs', wait: false, origin: composer })];
            case 2:
                _b.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Solve the cameras', prompt: 'solve' }))];
            case 3:
                _b.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Draw the chart', prompt: 'draw' }))];
            case 4:
                _b.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 5:
                pane = _b.sent();
                return [4 /*yield*/, pane.press({ key: 'stop-a2' })];
            case 6:
                _b.sent();
                return [4 /*yield*/, pane.unmount()
                    // The app quits: it stops every task as the process ends
                ];
            case 7:
                _b.sent();
                // The app quits: it stops every task as the process ends
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: true, turnId: 't1', reason: 'answer', agentId: 'a1' })];
            case 8:
                // The app quits: it stops every task as the process ends
                _b.sent();
                kept = function () { var _a; return JSON.parse((_a = files.get("".concat(LEDGER, ".json"))) !== null && _a !== void 0 ? _a : '{}'); };
                _a = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b, _c; return __generator(this, function (_d) {
                        return [2 /*return*/, (((_b = (_a = kept().tasks) === null || _a === void 0 ? void 0 : _a.find(function (one) { return one.id === 'a1'; })) === null || _b === void 0 ? void 0 : _b.state) === 'stopped' ? (_c = kept().tasks) === null || _c === void 0 ? void 0 : _c.map(function (one) { return [one.id, one.state]; }) : undefined)];
                    }); }); })];
            case 9:
                _a.apply(void 0, [_b.sent()]).toEqual([['a1', 'stopped'], ['a2', 'stopped']]);
                // The next process
                files.set("".concat(LEDGER, ".json"), JSON.stringify(__assign(__assign({}, kept()), { pid: '3131' })));
                return [4 /*yield*/, $.session.start(start)];
            case 10:
                _b.sent();
                read = function () { return __awaiter(_this, void 0, void 0, function () {
                    var view, texts;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
                            case 1:
                                view = _a.sent();
                                return [4 /*yield*/, view.findAll({ type: 'Text' })];
                            case 2:
                                texts = (_a.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); });
                                return [4 /*yield*/, view.unmount()];
                            case 3:
                                _a.sent();
                                return [2 /*return*/, texts];
                        }
                    });
                }); };
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, read()];
                            case 1:
                                if (!(_b.sent()).includes('⏸ Interrupted · The app closed while it worked')) return [3 /*break*/, 3];
                                return [4 /*yield*/, read()];
                            case 2:
                                _a = _b.sent();
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 11:
                now = _b.sent();
                expect(now === null || now === void 0 ? void 0 : now.filter(function (text) { return text === '⏸ Interrupted · The app closed while it worked' || text === 'Stopped'; })).toEqual(['⏸ Interrupted · The app closed while it worked', 'Stopped']);
                return [2 /*return*/];
        }
    });
}); });
test("a chat of this Mac that is not open and whose process is gone lists the tasks its ledger kept at work as Interrupted under its name, the header counting them; one whose process still runs lists none, nor one of a chat in a temporary folder; each can be dismissed here, what it asked too, and stays closed in that chat's ledger", SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, at, task, ledger, list, _b, said, open, _c, _d, dismiss, _e, kept, _f, _g;
    var _this = this;
    var _h, _j, _k;
    return __generator(this, function (_l) {
        switch (_l.label) {
            case 0:
                _a = world(on), files = _a.files, clock = _a.clock;
                at = KEEP_NOW - 600000;
                task = function (id, title) { return ({ id: id, title: title, state: 'working', note: '', transcript: '', card: { id: id, parentId: '', isFork: false, tokens: 0, title: title, words: '', items: [], entries: [], answer: '', startedAt: at, endedAt: 0, status: 'working' } }); };
                ledger = function (chat, pid, title, tasks) { return files.set("".concat(MEMORY, "/ledger/").concat(chat, ".json"), JSON.stringify({ chat: chat, title: title, folder: '/repo', pid: pid, savedAt: at, link: { bridge: '', app: "local_".concat(chat) }, tasks: tasks })); };
                // (3131 ended with the app; 700 still runs)
                ledger('chat-b', '3131', 'Billing', [task('b1', 'Send the invoices')]);
                ledger('chat-c', '700', 'Rig', [task('c1', 'Train the splats')]);
                // (a test's chat in a temporary folder, its question left open: 1 Dec)
                files.set("".concat(MEMORY, "/ledger/chat-t.json"), JSON.stringify({ chat: 'chat-t', title: '', folder: '/private/tmp/x/cwd1', pid: '3131', savedAt: at, tasks: [task('t1', 'Ask colour, report hello')] }));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _l.sent();
                return [4 /*yield*/, clock.advance(5000)];
            case 2:
                _l.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 3:
                list = _l.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '⏸ Interrupted · The app closed while it worked' })];
                    }); }); })];
            case 4:
                _b.apply(void 0, [_l.sent()]).toBeDefined();
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 5:
                said = (_l.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); });
                expect(said).toEqual(expect.arrayContaining(['Send the invoices', '1 interrupted']));
                expect(said.some(function (text) { return /Train the splats|Ask colour/.test(text); })).toBe(false);
                return [4 /*yield*/, list.findAll({ type: 'Button' })];
            case 6:
                open = (_l.sent()).find(function (one) { return one.props.label === 'Open chat'; });
                expect(String(open === null || open === void 0 ? void 0 : open.key)).toMatch(/^carry-there-/);
                return [4 /*yield*/, list.press({ key: String(open === null || open === void 0 ? void 0 : open.key) })];
            case 7:
                _l.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        return [2 /*return*/, (_b = ((_a = files.get("".concat(MEMORY, "/log.md"))) !== null && _a !== void 0 ? _a : '').match(/chat chat-b opened: claude:\/\/code\/continue\?session=local_chat-b/)) === null || _b === void 0 ? void 0 : _b[0]];
                    }); }); })];
            case 8:
                _c.apply(void 0, [_l.sent()]).toBeDefined();
                // A task of a closed chat that asked something: its line says so, and Dismiss lets it go here, kept closed in that chat's ledger
                ledger('chat-d', '3131', 'Paint', [__assign(__assign({}, task('d1', 'Pick a colour')), { card: __assign(__assign({}, task('d1', 'Pick a colour').card), { ask: { text: 'Which colour?', choices: ['Blue'], from: 'd1', at: at } }) })]);
                return [4 /*yield*/, clock.advance(5000)];
            case 9:
                _l.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: 'Open its chat, “Paint”, to answer it and carry it on, or dismiss it here.' })];
                    }); }); })];
            case 10:
                _d.apply(void 0, [_l.sent()]).toBeDefined();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return one.props.label === 'Dismiss' && String(one.key).includes('-d1-'); })];
                        }
                    }); }); })];
            case 11:
                dismiss = _l.sent();
                return [4 /*yield*/, list.press({ key: String(dismiss === null || dismiss === void 0 ? void 0 : dismiss.key) })];
            case 12:
                _l.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Text' })];
                            case 1: return [2 /*return*/, ((_a.sent()).some(function (one) { var _a; return /Pick a colour|Which colour/.test(String((_a = one.text) !== null && _a !== void 0 ? _a : '')); }) ? undefined : true)];
                        }
                    }); }); })];
            case 13:
                _e.apply(void 0, [_l.sent()]).toBe(true);
                kept = JSON.parse((_h = files.get("".concat(MEMORY, "/ledger/chat-d.json"))) !== null && _h !== void 0 ? _h : '{}');
                expect([typeof ((_j = kept.tasks[0]) === null || _j === void 0 ? void 0 : _j.card.closedAt), (_k = kept.tasks[0]) === null || _k === void 0 ? void 0 : _k.card.ask]).toEqual(['number', undefined]);
                return [4 /*yield*/, clock.advance(5000)];
            case 14:
                _l.sent();
                _f = expect;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 15:
                _f.apply(void 0, [(_l.sent()).some(function (one) { var _a; return /Pick a colour/.test(String((_a = one.text) !== null && _a !== void 0 ? _a : '')); })]).toBe(false);
                _g = expect;
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 16:
                _g.apply(void 0, [(_l.sent()).some(function (one) { return one.text === 'Send the invoices'; })]).toBe(true);
                return [4 /*yield*/, list.unmount()];
            case 17:
                _l.sent();
                return [2 /*return*/];
        }
    });
}); });
// On Windows the chat's process is a Windows process, which Git's shells never name ($PPID there is 1) and Git's ps never sees: its
// number is the parent of a PowerShell the engine starts, whether one runs is tasklist's, and the watcher starts apart by PowerShell
var ENGINE_PARENT = /Win32_Process -Filter \('ProcessId=' \+ \$PID\)\)\.ParentProcessId/;
test('on a Windows PC the beat names the engine by its Windows process, and the watcher starts apart from the chat by PowerShell', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var pc, _a, files, windowsRuns, first, started;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                pc = windowsPC(on, function (run) { return (ENGINE_PARENT.test(run.argv.join(' ')) ? '6120\r\n' : undefined); });
                _a = world(pc.on, { windows: true }), files = _a.files, windowsRuns = _a.windowsRuns;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _c.sent();
                first = ((_b = files.get("".concat(WINDOWS_MEMORY, "/keep/engine-id.beat"))) !== null && _b !== void 0 ? _b : '').split('\n')[0];
                expect(first).toBe('6120\tcodopus@inline\tC:/Users/sam/.claude/settings.json');
                started = pc.runs.find(function (run) { return run.argv.join(' ').includes('Start-Process -WindowStyle Hidden'); });
                expect(started === null || started === void 0 ? void 0 : started.env.CODOPUS_BASH).toBe('C:/Program Files/Git/bin/bash.exe');
                expect(started === null || started === void 0 ? void 0 : started.env.CODOPUS_RUN).toBe("unset IFS; set +f; set -- '".concat(PLUGIN, "/bin/revive' '").concat(WINDOWS_MEMORY, "'; exec \"$1\" \"$2\" >/dev/null 2>&1 </dev/null"));
                expect(started === null || started === void 0 ? void 0 : started.argv.join(' ')).not.toContain('"');
                // in the profile, so the chat's folder is never one it holds and keeps from being removed
                expect(started === null || started === void 0 ? void 0 : started.cwd).toBe('C:\\Users\\sam');
                expect(windowsRuns.filter(function (argv) { return argv.join(' ').includes('POSIX::setsid'); })).toEqual([]);
                expect(files.get("".concat(WINDOWS_MEMORY, "/log.md"))).not.toContain('was not started');
                return [2 /*return*/];
        }
    });
}); });
test("on a Windows PC a chat that is not open whose engine is gone lists its tasks as Interrupted, as tasklist says; one whose engine runs lists none", SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var at, pc, _a, files, clock, task, ledger, list, _b, said;
    var _this = this;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                at = KEEP_NOW - 600000;
                pc = windowsPC(on, function (run) { var _a; return ENGINE_PARENT.test(run.argv.join(' ')) ? '6120\r\n' : /^tasklist/i.test((_a = run.argv[0]) !== null && _a !== void 0 ? _a : '') ? '"claude.exe","6120","Console","1","300,000 K"\r\n"claude.exe","700","Console","1","250,000 K"\r\n' : undefined; });
                _a = world(pc.on, { windows: true }), files = _a.files, clock = _a.clock;
                task = function (id, title) { return ({ id: id, title: title, state: 'working', note: '', transcript: '', card: { id: id, parentId: '', isFork: false, tokens: 0, title: title, words: '', items: [], entries: [], answer: '', startedAt: at, endedAt: 0, status: 'working' } }); };
                ledger = function (chat, pid, title, tasks) { return files.set("".concat(WINDOWS_MEMORY, "/ledger/").concat(chat, ".json"), JSON.stringify({ chat: chat, title: title, folder: 'C:/repo', pid: pid, savedAt: at, link: { bridge: '', app: "local_".concat(chat) }, tasks: tasks })); };
                ledger('chat-b', '3131', 'Billing', [task('b1', 'Send the invoices')]);
                ledger('chat-c', '700', 'Rig', [task('c1', 'Train the splats')]);
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _c.sent();
                return [4 /*yield*/, clock.advance(5000)];
            case 2:
                _c.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 3:
                list = _c.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, list.find({ type: 'Text', text: '⏸ Interrupted · The app closed while it worked' })];
                    }); }); })];
            case 4:
                _b.apply(void 0, [_c.sent()]).toBeDefined();
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 5:
                said = (_c.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); });
                expect(said).toContain('Send the invoices');
                expect(said.some(function (text) { return /Train the splats/.test(text); })).toBe(false);
                expect(pc.runs.some(function (run) { var _a; return /^tasklist/i.test((_a = run.argv[0]) !== null && _a !== void 0 ? _a : ''); })).toBe(true);
                return [4 /*yield*/, list.unmount()];
            case 6:
                _c.sent();
                return [2 /*return*/];
        }
    });
}); });
test("a chat the app's rewind starts again under a new id has every card of the chat it came from, as a restart finds them: one at work Interrupted with Carry on, told its instructions and its transcript; delivered and finished ones as they ended; the person's words kept; once, and the first chat no longer listed under its own name; a copy of a chat still running takes nothing", SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, submitted, resumed, at, kept, _b, ended, rewind, lines, now, _c, _d, pane, _e, _f, carry, _i, _g, part, _h;
    var _j;
    var _this = this;
    var _k, _l, _m;
    return __generator(this, function (_o) {
        switch (_o.label) {
            case 0:
                _a = world(on), files = _a.files, clock = _a.clock, submitted = _a.submitted, resumed = _a.resumed;
                at = KEEP_NOW - 600000;
                // The first chat: a task at work, one delivered, the person's words
                files.set('session:id', 'chat-old');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _o.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'solve the cameras', wait: false, origin: composer })];
            case 2:
                _o.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Solve the cameras', prompt: 'Solve the cameras with the new rig: all 158 frames placed.' }))];
            case 3:
                _o.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the totals', prompt: 'check' }))];
            case 4:
                _o.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a2', message: 'March adds up, and the report is written with every number.' })];
            case 5:
                _o.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', agentId: 'a2' })];
            case 6:
                _o.sent();
                return [4 /*yield*/, clock.advance(21000)];
            case 7:
                _o.sent();
                kept = function () { var _a; return JSON.parse((_a = files.get("".concat(MEMORY, "/ledger/chat-old.json"))) !== null && _a !== void 0 ? _a : '{}'); };
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        return [2 /*return*/, (((_a = kept().tasks) === null || _a === void 0 ? void 0 : _a.some(function (one) { return one.id === 'a2' && one.state === 'delivered'; })) ? (_b = kept().tasks) === null || _b === void 0 ? void 0 : _b.map(function (one) { return one.id; }) : undefined)];
                    }); }); })];
            case 8:
                _b.apply(void 0, [_o.sent()]).toEqual(['a1', 'a2']);
                ended = { id: 'a3', parentId: '', isFork: false, tokens: 0, title: 'Draw the chart', words: '', items: [], entries: [], answer: '', startedAt: at - 60000, endedAt: at, status: 'done', closedAt: at };
                files.set("".concat(MEMORY, "/finished/chat-old.json"), JSON.stringify([ended]));
                rewind = function (pid) {
                    files.set("".concat(MEMORY, "/ledger/chat-old.json"), JSON.stringify(__assign(__assign({}, kept()), { pid: pid })));
                    files.set('session:id', 'engine-id');
                    files.set("".concat(HOME, "/.claude/projects/-repo/engine-id.jsonl"), "".concat(JSON.stringify({ type: 'custom-title', customTitle: 'Rig', sessionId: 'engine-id' }), "\n").concat(JSON.stringify({ type: 'derived-from', v: 1, sessionId: 'engine-id', sessions: [{ type: 'claude_code_session', id: 'chat-old', via: 'resume' }, { type: 'claude_code_session', id: 'chat-old', via: 'fork' }] }), "\n"));
                };
                rewind('3131');
                return [4 /*yield*/, $.session.start(start)];
            case 9:
                _o.sent();
                lines = function () { return __awaiter(_this, void 0, void 0, function () {
                    var pane, texts, buttons;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
                            case 1:
                                pane = _a.sent();
                                return [4 /*yield*/, pane.findAll({ type: 'Text' })];
                            case 2:
                                texts = (_a.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); });
                                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
                            case 3:
                                buttons = (_a.sent()).map(function (one) { var _a; return String((_a = one.props.label) !== null && _a !== void 0 ? _a : ''); });
                                return [4 /*yield*/, pane.unmount()];
                            case 4:
                                _a.sent();
                                return [2 /*return*/, { texts: texts, buttons: buttons }];
                        }
                    });
                }); };
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, lines()];
                            case 1:
                                if (!(_b.sent()).texts.some(function (text) { return text.startsWith('⏸ Interrupted'); })) return [3 /*break*/, 3];
                                return [4 /*yield*/, lines()];
                            case 2:
                                _a = _b.sent();
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 10:
                now = _o.sent();
                expect(now === null || now === void 0 ? void 0 : now.texts).toEqual(expect.arrayContaining(['Solve the cameras', 'Check the totals', '◐ Delivered']));
                expect([now === null || now === void 0 ? void 0 : now.buttons.filter(function (label) { return label === 'Carry on'; }).length, now === null || now === void 0 ? void 0 : now.buttons.includes('Open chat')]).toEqual([1, false]);
                // (the finished one under Done, kept with this chat's own)
                return [4 /*yield*/, clock.advance(21000)];
            case 11:
                // (the finished one under Done, kept with this chat's own)
                _o.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        return [2 /*return*/, (_b = JSON.parse((_a = files.get("".concat(MEMORY, "/finished/engine-id.json"))) !== null && _a !== void 0 ? _a : '[]').find(function (one) { return one.id === 'a3'; })) === null || _b === void 0 ? void 0 : _b.title];
                    }); }); })];
            case 12:
                _c.apply(void 0, [_o.sent()]).toBe('Draw the chart');
                expect(files.get("".concat(MEMORY, "/words/engine-id.said.md"))).toContain('solve the cameras');
                // Loaded again, nothing is brought over twice
                return [4 /*yield*/, $.session.start(start)];
            case 13:
                // Loaded again, nothing is brought over twice
                _o.sent();
                return [4 /*yield*/, clock.advance(5000)];
            case 14:
                _o.sent();
                expect(((_k = files.get("".concat(MEMORY, "/words/engine-id.said.md"))) !== null && _k !== void 0 ? _k : '').split('solve the cameras').length).toBe(2);
                _d = expect;
                return [4 /*yield*/, lines()];
            case 15:
                _d.apply(void 0, [(_o.sent()).buttons.filter(function (label) { return label === 'Carry on'; }).length]).toBe(1);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 16:
                pane = _o.sent();
                _f = (_e = pane).press;
                _j = {};
                return [4 /*yield*/, keyed(pane, 'carry-small-a1')];
            case 17: return [4 /*yield*/, _f.apply(_e, [(_j.key = (_m = (_l = (_o.sent())) === null || _l === void 0 ? void 0 : _l.key) !== null && _m !== void 0 ? _m : '', _j)])];
            case 18:
                _o.sent();
                return [4 /*yield*/, pane.unmount()];
            case 19:
                _o.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, files.get("".concat(MEMORY, "/ledger/engine-id/a1.carry.md"))];
                    }); }); })];
            case 20:
                carry = _o.sent();
                for (_i = 0, _g = ['Solve the cameras with the new rig: all 158 frames placed.', "".concat(HOME, "/.claude/projects/-repo/chat-old/subagents/agent-a1.jsonl")]; _i < _g.length; _i++) {
                    part = _g[_i];
                    expect(carry).toContain(part);
                }
                // (its record is in the chat it came from, where Claude Code can't start it again: the panel starts a fresh task in its place,
                // never a message to it, and says nothing in the chat, even where the app starts none for the panel, as in this kit)
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, prompts.find(function (text) { return text.includes("".concat(MEMORY, "/ledger/engine-id/a1.carry.md")); })];
                    }); }); })];
            case 21:
                // (its record is in the chat it came from, where Claude Code can't start it again: the panel starts a fresh task in its place,
                // never a message to it, and says nothing in the chat, even where the app starts none for the panel, as in this kit)
                _h.apply(void 0, [_o.sent()]).toBeDefined();
                expect(submitted.filter(function (text) { return /Carry on|Solve the cameras/.test(text); })).toEqual([]);
                expect(resumed).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
test("a task no run is behind and Claude Code can't start again, as a rewind kept its card in the same process, ends Interrupted and says it can't be reached, never Working for good: one at work after nothing moved for 12 minutes, with Carry on; a delivered one at once when a message to it can't reach it, up among the cards with its result kept, never under Done until the person dismisses it, the message marked as not reached and given to the chat", SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, appended, kept, _b, texts, _c, view, box, after, _d, _e, cut, _f, _g, _h;
    var _this = this;
    var _j, _k, _l;
    return __generator(this, function (_m) {
        switch (_m.label) {
            case 0:
                _a = world(on, { ended: new Set(['a1', 'a2']), unresumable: new Set(['a1', 'a2']) }), files = _a.files, clock = _a.clock, appended = _a.appended;
                files.set('session:id', 'chat-old');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _m.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'solve the cameras', wait: false, origin: composer })];
            case 2:
                _m.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Solve the cameras', prompt: 'Solve the cameras with the new rig.' }))];
            case 3:
                _m.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Check the totals', prompt: 'check' }))];
            case 4:
                _m.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a2', message: 'March adds up, and the report is written with every number.' })];
            case 5:
                _m.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', agentId: 'a2' })];
            case 6:
                _m.sent();
                return [4 /*yield*/, clock.advance(21000)];
            case 7:
                _m.sent();
                kept = function (chat) { var _a; return JSON.parse((_a = files.get("".concat(MEMORY, "/ledger/").concat(chat, ".json"))) !== null && _a !== void 0 ? _a : '{}'); };
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (((_a = kept('chat-old').tasks) === null || _a === void 0 ? void 0 : _a.some(function (one) { return one.id === 'a2' && one.state === 'delivered'; })) ? true : undefined)];
                    }); }); })];
            case 8:
                _b.apply(void 0, [_m.sent()]).toBe(true);
                // The rewind, its copy in the same process (4242): what was at work there is kept at work, as nothing says its run ended
                files.set('session:id', 'engine-id');
                files.set("".concat(HOME, "/.claude/projects/-repo/engine-id.jsonl"), "".concat(JSON.stringify({ type: 'derived-from', v: 1, sessionId: 'engine-id', sessions: [{ type: 'claude_code_session', id: 'chat-old', via: 'fork' }] }), "\n"));
                return [4 /*yield*/, $.session.start(start)];
            case 9:
                _m.sent();
                texts = function () {
                    var args_1 = [];
                    for (var _i = 0; _i < arguments.length; _i++) {
                        args_1[_i] = arguments[_i];
                    }
                    return __awaiter(_this, __spreadArray([], args_1, true), void 0, function (request) {
                        var pane, all;
                        if (request === void 0) { request = ''; }
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign(__assign({}, LIST), (request ? { requestId: request } : {})), { surface: 'desktop' }))];
                                case 1:
                                    pane = _a.sent();
                                    return [4 /*yield*/, pane.findAll({ type: 'Text' })];
                                case 2:
                                    all = (_a.sent()).map(function (one) { var _a; return String((_a = one.text) !== null && _a !== void 0 ? _a : ''); });
                                    return [4 /*yield*/, pane.unmount()];
                                case 3:
                                    _a.sent();
                                    return [2 /*return*/, all];
                            }
                        });
                    });
                };
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        return [2 /*return*/, (((_b = (_a = kept('engine-id').tasks) === null || _a === void 0 ? void 0 : _a.find(function (one) { return one.id === 'a1'; })) === null || _b === void 0 ? void 0 : _b.state) === 'working' ? true : undefined)];
                    }); }); })];
            case 10:
                _c.apply(void 0, [_m.sent()]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'work-a2', surface: 'desktop' }))];
            case 11:
                view = _m.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, view.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return /^details-a2-reply-change-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                        }
                    }); }); })];
            case 12:
                box = _m.sent();
                return [4 /*yield*/, view.input({ key: (_j = box === null || box === void 0 ? void 0 : box.key) !== null && _j !== void 0 ? _j : '', text: 'Add April too' })];
            case 13:
                _m.sent();
                return [4 /*yield*/, view.unmount()];
            case 14:
                _m.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, texts('work-a2')];
                            case 1:
                                if (!(_b.sent()).some(function (text) { return text.includes("Interrupted · Can't be reached any more"); })) return [3 /*break*/, 3];
                                return [4 /*yield*/, texts('work-a2')];
                            case 2:
                                _a = _b.sent();
                                return [3 /*break*/, 4];
                            case 3:
                                _a = undefined;
                                _b.label = 4;
                            case 4: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
            case 15:
                after = _m.sent();
                expect(after).toEqual(expect.arrayContaining(['Add April too', "Didn't reach the task · the chat has it", "This task can't be reached any more, so the chat has your messages. Carry on starts a fresh task in its place."]));
                expect(after === null || after === void 0 ? void 0 : after.join('\n')).not.toMatch(/not read yet/i);
                expect(after === null || after === void 0 ? void 0 : after.some(function (text) { return /^You · sent \d\d:\d\d · didn't reach the task$/.test(text); })).toBe(true);
                return [4 /*yield*/, clock.advance(21000)];
            case 16:
                _m.sent();
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        return [2 /*return*/, (_b = JSON.parse((_a = files.get("".concat(MEMORY, "/finished/engine-id.json"))) !== null && _a !== void 0 ? _a : '[]').find(function (one) { return one.id === 'a2'; })) === null || _b === void 0 ? void 0 : _b.answer];
                    }); }); })];
            case 17:
                _d.apply(void 0, [_m.sent()]).toContain('March adds up');
                expect(appended).toContainEqual(expect.stringContaining("wrote to the task \"Check the totals\" on its card: \u201CAdd April too\u201D. That task can't be reached any more"));
                // (only the person's press puts it under Done: 6 Dec, the person, "done should be just when I click done")
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        return [2 /*return*/, (_a = kept('engine-id').tasks) === null || _a === void 0 ? void 0 : _a.find(function (one) { return one.id === 'a2' && one.state === 'interrupted'; })];
                    }); }); })];
            case 18:
                // (only the person's press puts it under Done: 6 Dec, the person, "done should be just when I click done")
                _e.apply(void 0, [_m.sent()]).toBeDefined();
                cut = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, texts()];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (text) { return text === "⏸ Interrupted · Can't be reached any more"; }).length];
                    }
                }); }); };
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, cut()];
                            case 1: return [2 /*return*/, ((_a.sent()) === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 19:
                _f.apply(void 0, [_m.sent()]).toBe(true);
                // The one at work, with nothing moving under it, ends so once 12 minutes have passed with nothing new, never before
                return [4 /*yield*/, clock.advance(10 * 60000)];
            case 20:
                // The one at work, with nothing moving under it, ends so once 12 minutes have passed with nothing new, never before
                _m.sent();
                _g = expect;
                return [4 /*yield*/, cut()];
            case 21:
                _g.apply(void 0, [_m.sent()]).toBe(1);
                return [4 /*yield*/, clock.advance(3 * 60000)];
            case 22:
                _m.sent();
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, cut()];
                            case 1: return [2 /*return*/, ((_a.sent()) === 2 ? true : undefined)];
                        }
                    }); }); })];
            case 23:
                _h.apply(void 0, [_m.sent()]).toBe(true);
                expect((_l = (_k = kept('engine-id').tasks) === null || _k === void 0 ? void 0 : _k.find(function (one) { return one.id === 'a1'; })) === null || _l === void 0 ? void 0 : _l.state).toBe('interrupted');
                return [2 /*return*/];
        }
    });
}); });
test("a copy of a chat that still runs in its own process is a chat of its own: it takes none of that chat's cards", SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, clock, card;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _a = world(on), files = _a.files, clock = _a.clock;
                card = { id: 'b1', parentId: '', isFork: false, tokens: 0, title: 'Send the invoices', words: '', items: [], entries: [], answer: '', startedAt: KEEP_NOW, endedAt: 0, status: 'working' };
                // (700 still runs)
                files.set("".concat(MEMORY, "/ledger/chat-old.json"), JSON.stringify({ chat: 'chat-old', title: '', folder: '/repo', pid: '700', savedAt: KEEP_NOW, tasks: [{ id: 'b1', title: 'Send the invoices', state: 'working', note: '', transcript: '', card: card }] }));
                files.set("".concat(HOME, "/.claude/projects/-repo/engine-id.jsonl"), "".concat(JSON.stringify({ type: 'derived-from', v: 1, sessionId: 'engine-id', sessions: [{ type: 'claude_code_session', id: 'chat-old', via: 'fork' }] }), "\n"));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _c.sent();
                return [4 /*yield*/, clock.advance(5000)];
            case 2:
                _c.sent();
                expect(((_b = files.get("".concat(MEMORY, "/log.md"))) !== null && _b !== void 0 ? _b : '').includes('goes on from')).toBe(false);
                expect(files.has("".concat(MEMORY, "/keep/engine-id.from"))).toBe(false);
                return [2 /*return*/];
        }
    });
}); });
