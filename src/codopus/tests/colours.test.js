// Task colours and links at the end of chat replies, each a switch in Config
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
test("with Task colours on, as it comes, a reply about a task sits in a box with its colour's dot, its name, Reply and its links, its edge the colour of its card as it stands now, with Result where it passes on a result, its card gets the same dot and its Details its links; off, only the links stay, and Links at the end off takes them away", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var PR, said, ASKED, talk, _a, files, tabs, clock, r, MSG, _loop_1, _i, _b, surface, reply, colour, later, _c, more, first, partsOf, _d, _e, again, _f, _g, RESULT, result, _h, edgeOf, _j, _k, _l, _m, _o, _p, _q, box, field, _r, AFTER, after, _s, _t, cardsList, push, _u, _v, PUSHED, pushedReply, _w, _x, _y, _z, _0, _1, _2, _3, bar, head, _4, details, _5, list, dotOf, _6, dots, _7, PRICE, WAITS, _loop_2, _8, _9, _10, requestId, text, count, two, boxes, _11, _12, _13, _14, _15, _16, OWN, own, ownBoxes, _17, _18, _19, marked, edges, _20, config, _21, _22, uncoloured, _23, _24, _25, bare, _26, _27;
    var _28;
    var _this = this;
    var _29, _30, _31, _32, _33, _34, _35, _36, _37, _38;
    return __generator(this, function (_39) {
        switch (_39.label) {
            case 0:
                PR = 'https://github.com/acme/heads/pull/7';
                said = "The nose is fixed and merged: ".concat(PR);
                ASKED = 'Fix the nose on head A\nThe left nostril is too wide\nKeep the bridge as it is\nMatch the scan\'s tip\nThen show me a picture';
                talk = [
                    { role: 'user', text: ASKED, toolUses: [] },
                    { role: 'assistant', text: 'Starting a task for the nose.', uuid: 'r0', toolUses: [{ tool_use_id: 'launch', tool: 'Agent', input: { description: 'Fix the nose' }, agentId: 'a1' }] },
                    { role: 'assistant', text: "I've started that task.", uuid: 'r0b', toolUses: [] },
                    { role: 'user', text: '<task-notification>\n<task-id>a1</task-id>\n<status>completed</status>\n<summary>Agent "Fix the nose" finished</summary>\n</task-notification>', toolUses: [] },
                    { role: 'assistant', text: said, uuid: 'r1', toolUses: [] },
                    { role: 'user', text: 'What is the weather like?', toolUses: [] },
                    { role: 'assistant', text: 'I cannot see the weather from here.', uuid: 'r2', toolUses: [] },
                    { role: 'user', text: 'Also make the tip rounder', toolUses: [] },
                    { role: 'assistant', text: 'Passing that to the nose task.', uuid: 'r3', toolUses: [{ tool_use_id: 'pass', tool: 'SendMessage', input: { to: 'a1', message: 'Also make the tip rounder' } }] },
                    { role: 'assistant', text: 'The nose task has your note about the tip.', uuid: 'r3b', toolUses: [] },
                    { role: 'user', text: '<task-notification>\n<task-id>a1</task-id>\n<status>completed</status>\n<summary>Agent "Fix the nose" finished</summary>\n</task-notification>', toolUses: [] },
                    { role: 'assistant', text: 'The tip of the nose is rounder now, and the bridge is as it was.', uuid: 'r4', toolUses: [] },
                ];
                _a = world(on, { talk: talk }), files = _a.files, tabs = _a.tabs, clock = _a.clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _39.sent();
                return [4 /*yield*/, $.prompt.submit({ text: ASKED, wait: false, origin: composer })];
            case 2:
                _39.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'Fix the nose on head A' }))];
            case 3:
                r = (_39.sent());
                expect(r.agentId).toBe('a1');
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Make the price page', prompt: 'price' }))];
            case 4:
                _39.sent();
                MSG = { plugin: 'codopus', component: 'AssistantMessage', requestId: 'r1', props: { text: said, isFirstOfReply: true } };
                _loop_1 = function (surface) {
                    var reply_1, _40, _41, _42, _43, _44, _45, quote, _46, plain, _47;
                    return __generator(this, function (_48) {
                        switch (_48.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { surface: surface }))];
                            case 1:
                                reply_1 = _48.sent();
                                _40 = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        return [2 /*return*/, reply_1.find({ type: 'Text', text: 'Fix the nose' })];
                                    }); }); })];
                            case 2:
                                _40.apply(void 0, [_48.sent()]).toBeDefined();
                                _41 = expect;
                                return [4 /*yield*/, reply_1.find({ type: 'Text', text: '● ' })];
                            case 3:
                                _41.apply(void 0, [(_29 = (_48.sent())) === null || _29 === void 0 ? void 0 : _29.props.color]).toMatch(/^#[0-9A-F]{6}$/);
                                _42 = expect;
                                return [4 /*yield*/, reply_1.find({ type: 'Text', text: "the engine's own" })];
                            case 4:
                                _42.apply(void 0, [_48.sent()]).toBeDefined();
                                _43 = expect;
                                return [4 /*yield*/, reply_1.find({ type: 'Text', text: 'Links' })];
                            case 5:
                                _43.apply(void 0, [_48.sent()]).toBeDefined();
                                _44 = expect;
                                return [4 /*yield*/, reply_1.findAll({ type: 'Markdown' })];
                            case 6:
                                _44.apply(void 0, [(_48.sent()).map(function (one) { return one.props.text; })]).toContain("- **GitHub** \u00B7 [The nose is fixed and merged](".concat(PR, ")"));
                                _45 = expect;
                                return [4 /*yield*/, keyed(reply_1, "task-reply-".concat(r.agentId))];
                            case 7:
                                _45.apply(void 0, [_48.sent()]).toBeDefined();
                                return [4 /*yield*/, reply_1.find({ type: 'Text', text: /^“Fix the nose on head A/ })];
                            case 8:
                                quote = _48.sent();
                                expect(quote === null || quote === void 0 ? void 0 : quote.props.size).toBe('footnote');
                                expect(quote === null || quote === void 0 ? void 0 : quote.text).toBe('“Fix the nose on head A\nThe left nostril is too wide\nKeep the bridge as it is…”');
                                _46 = expect;
                                return [4 /*yield*/, reply_1.findAll({ type: 'Button' })];
                            case 9:
                                _46.apply(void 0, [(_30 = (_48.sent()).find(function (one) { var _a; return /^quote-more-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })) === null || _30 === void 0 ? void 0 : _30.props.label]).toBe('View more');
                                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'r2', props: { text: 'I cannot see the weather from here.', isFirstOfReply: true }, surface: surface }))];
                            case 10:
                                plain = _48.sent();
                                _47 = expect;
                                return [4 /*yield*/, plain.find({ type: 'Text', text: /●/ })];
                            case 11:
                                _47.apply(void 0, [_48.sent()]).toBeUndefined();
                                return [4 /*yield*/, reply_1.unmount()];
                            case 12:
                                _48.sent();
                                return [4 /*yield*/, plain.unmount()];
                            case 13:
                                _48.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, _b = ['desktop', 'terminal'];
                _39.label = 5;
            case 5:
                if (!(_i < _b.length)) return [3 /*break*/, 8];
                surface = _b[_i];
                return [5 /*yield**/, _loop_1(surface)];
            case 6:
                _39.sent();
                _39.label = 7;
            case 7:
                _i++;
                return [3 /*break*/, 5];
            case 8: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { surface: 'desktop' }))];
            case 9:
                reply = _39.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, reply.find({ type: 'Text', text: '● ' })];
                    }); }); })];
            case 10:
                colour = (_31 = (_39.sent())) === null || _31 === void 0 ? void 0 : _31.props.color;
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'r4', props: { text: 'The tip of the nose is rounder now, and the bridge is as it was.', isFirstOfReply: true }, surface: 'desktop' }))];
            case 11:
                later = _39.sent();
                _c = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, later.find({ type: 'Text', text: '“Also make the tip rounder”' })];
                    }); }); })];
            case 12:
                _c.apply(void 0, [_39.sent()]).toBeDefined();
                return [4 /*yield*/, later.unmount()
                    // A second reply of the same turn about the same task, as a line before the chat passed the message on and another after,
                    // carries on under the first: a box of the same edge with no name, no Reply and no quote again (28 Nov, the person: "This could
                    // be, by the way, one message"); the first keeps them
                ];
            case 13:
                _39.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'r3b', props: { text: 'The nose task has your note about the tip.', isFirstOfReply: false }, surface: 'desktop' }))];
            case 14:
                more = _39.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'r3', props: { text: 'Passing that to the nose task.', isFirstOfReply: true }, surface: 'desktop' }))];
            case 15:
                first = _39.sent();
                partsOf = function (drawn) { return __awaiter(_this, void 0, void 0, function () { var _a, _b, _c, _d, _e; return __generator(this, function (_f) {
                    switch (_f.label) {
                        case 0:
                            _a = Boolean;
                            return [4 /*yield*/, drawn.findAll({ type: 'Box' })];
                        case 1:
                            _b = [_a.apply(void 0, [(_f.sent()).find(function (one) { var _a; return /^task-box-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })])];
                            _c = Boolean;
                            return [4 /*yield*/, keyed(drawn, "task-open-".concat(r.agentId))];
                        case 2:
                            _b = _b.concat([_c.apply(void 0, [_f.sent()])]);
                            _d = Boolean;
                            return [4 /*yield*/, keyed(drawn, "task-reply-".concat(r.agentId))];
                        case 3:
                            _b = _b.concat([_d.apply(void 0, [_f.sent()])]);
                            _e = Boolean;
                            return [4 /*yield*/, drawn.find({ type: 'Text', text: '“Also make the tip rounder”' })];
                        case 4: return [2 /*return*/, _b.concat([_e.apply(void 0, [_f.sent()])])];
                    }
                }); }); };
                _d = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, partsOf(first)];
                            case 1: return [2 /*return*/, ((_a.sent())[3] ? partsOf(first) : undefined)];
                        }
                    }); }); })];
            case 16:
                _d.apply(void 0, [_39.sent()]).toEqual([true, true, true, true]);
                _e = expect;
                return [4 /*yield*/, partsOf(more)];
            case 17:
                _e.apply(void 0, [_39.sent()]).toEqual([true, false, false, false]);
                return [4 /*yield*/, more.unmount()];
            case 18:
                _39.sent();
                return [4 /*yield*/, first.unmount()
                    // A short line said before about this task, drawn again as it comes in a later turn (the desktop app names it by its message's
                    // id, which the transcript does not give), is not told apart by its words: it takes no box of the task it was said of before, as
                    // "I've started that task." after a new task was started stood in the green box of an older task marked done (1 Dec)
                ];
            case 19:
                _39.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'msg_new', props: { text: "I've started that task.", isFirstOfReply: false }, surface: 'desktop' }))];
            case 20:
                again = _39.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 21:
                _39.sent();
                _f = expect;
                _g = Boolean;
                return [4 /*yield*/, again.findAll({ type: 'Box' })];
            case 22:
                _f.apply(void 0, [_g.apply(void 0, [(_39.sent()).find(function (one) { var _a; return /^task-box-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })])]).toBe(false);
                return [4 /*yield*/, again.unmount()
                    // A result handed in after the last read of the chat, found by its words, quotes the newest message passed on to its task since
                ];
            case 23:
                _39.sent();
                RESULT = 'The bridge is narrower now, and the tip is as you asked it to be.';
                talk.push({ role: 'user', text: 'Make the bridge narrower too', toolUses: [] }, { role: 'assistant', text: 'Passing that on.', uuid: 'r5', toolUses: [{ tool_use_id: 'pass2', tool: 'SendMessage', input: { to: 'a1', message: 'Make the bridge narrower too' } }] }, { role: 'user', text: '<task-notification>\n<task-id>a1</task-id>\n<status>completed</status>\n<summary>Agent "Fix the nose" finished</summary>\n</task-notification>', toolUses: [] }, { role: 'assistant', text: RESULT, uuid: 'r6', toolUses: [] });
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: RESULT })];
            case 24:
                _39.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'msg_r6', props: { text: RESULT, isFirstOfReply: true }, surface: 'desktop' }))];
            case 25:
                result = _39.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 26:
                _39.sent();
                _h = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, result.find({ type: 'Text', text: '“Make the bridge narrower too”' })];
                    }); }); })];
            case 27:
                _h.apply(void 0, [_39.sent()]).toBeDefined();
                edgeOf = function (drawn) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, drawn.findAll({ type: 'Box' })];
                        case 1: return [2 /*return*/, (_a = (_b.sent()).find(function (one) { var _a; return /^task-box-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })) === null || _a === void 0 ? void 0 : _a.props.borderColor];
                    }
                }); }); };
                _j = expect;
                return [4 /*yield*/, edgeOf(result)];
            case 28:
                _k = [_39.sent()];
                return [4 /*yield*/, edgeOf(reply)];
            case 29:
                _j.apply(void 0, [_k.concat([_39.sent()])]).toEqual(['#4C9AFF', '#4C9AFF']);
                _l = expect;
                return [4 /*yield*/, keyed(reply, "task-result-".concat(r.agentId))];
            case 30:
                _m = [_39.sent()];
                return [4 /*yield*/, keyed(result, "task-result-".concat(r.agentId))];
            case 31:
                _l.apply(void 0, [_m.concat([_39.sent()]).map(Boolean)]).toEqual([false, true]);
                // and the one that passes on the result says the task finished
                _o = expect;
                return [4 /*yield*/, reply.find({ type: 'Text', text: '✓ Finished' })];
            case 32:
                _p = [_39.sent()];
                return [4 /*yield*/, result.find({ type: 'Text', text: '✓ Finished' })];
            case 33:
                // and the one that passes on the result says the task finished
                _o.apply(void 0, [_p.concat([_39.sent()]).map(Boolean)]).toEqual([false, true]);
                // A result, an answer too, has the presses of its task's card under it, by the same names, and no second Reply in its head (7 Dec,
                // the person, of Ask about it on a result beside Give feedback on its card: "it should literally have the same buttons")
                _q = expect;
                return [4 /*yield*/, result.findAll({ type: 'Button' })];
            case 34:
                // A result, an answer too, has the presses of its task's card under it, by the same names, and no second Reply in its head (7 Dec,
                // the person, of Ask about it on a result beside Give feedback on its card: "it should literally have the same buttons")
                _q.apply(void 0, [(_39.sent()).filter(function (b) { var _a; return /^(?:glance-(?:ask|talk|done)|task-reply)-/.test((_a = b.key) !== null && _a !== void 0 ? _a : ''); }).map(function (b) { return String(b.props.label); })]).toEqual(['Give feedback', 'Mark as done']);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 35:
                box = _39.sent();
                return [4 /*yield*/, pressed(reply, "task-reply-".concat(r.agentId))];
            case 36:
                _39.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, box.findAll({ type: 'Input' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return /-reply-change-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                        }
                    }); }); })];
            case 37:
                field = _39.sent();
                return [4 /*yield*/, box.input({ key: (_32 = field === null || field === void 0 ? void 0 : field.key) !== null && _32 !== void 0 ? _32 : '', text: 'Leave the bridge as it is now' })];
            case 38:
                _39.sent();
                _r = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (__spreadArray([], files.values(), true).some(function (text) { return text.includes('"written"'); }) ? true : undefined)];
                    }); }); })];
            case 39:
                _r.apply(void 0, [_39.sent()]).toBe(true);
                AFTER = 'The bridge stays as it is, and the nose is done.';
                talk.push({ role: 'user', text: '<task-notification>\n<task-id>a1</task-id>\n<status>completed</status>\n<summary>Agent "Fix the nose" finished</summary>\n</task-notification>', toolUses: [] }, { role: 'assistant', text: AFTER, uuid: 'r7', toolUses: [] });
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'r7', props: { text: AFTER, isFirstOfReply: true }, surface: 'desktop' }))];
            case 40:
                after = _39.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 41:
                _39.sent();
                _s = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, after.find({ type: 'Text', text: '“Leave the bridge as it is now”' })];
                    }); }); })];
            case 42:
                _s.apply(void 0, [_39.sent()]).toBeDefined();
                // while the reply before it still quotes the message it answered
                _t = expect;
                return [4 /*yield*/, result.find({ type: 'Text', text: '“Make the bridge narrower too”' })];
            case 43:
                // while the reply before it still quotes the message it answered
                _t.apply(void 0, [_39.sent()]).toBeDefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 44:
                cardsList = _39.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k0', agentId: r.agentId, text: 'Push the bridge?', choices: ['Push it'] })];
            case 45:
                _39.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, cardsList.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (b) { return b.props.label === 'Push it'; })];
                        }
                    }); }); })
                    // (the question opens with the newest words you sent its task, not those it was started with: 7 Dec, one quoted a message of
                    // hours and many questions before)
                ];
            case 46:
                push = _39.sent();
                // (the question opens with the newest words you sent its task, not those it was started with: 7 Dec, one quoted a message of
                // hours and many questions before)
                _u = expect;
                return [4 /*yield*/, cardsList.find({ type: 'Text', text: 'You asked: “Leave the bridge as it is now”' })];
            case 47:
                // (the question opens with the newest words you sent its task, not those it was started with: 7 Dec, one quoted a message of
                // hours and many questions before)
                _u.apply(void 0, [_39.sent()]).toBeDefined();
                return [4 /*yield*/, cardsList.press({ key: (_33 = push === null || push === void 0 ? void 0 : push.key) !== null && _33 !== void 0 ? _33 : '' })];
            case 48:
                _39.sent();
                _v = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (__spreadArray([], files.values(), true).some(function (text) { return text.includes('Push it — to: Push the bridge?'); }) ? true : undefined)];
                    }); }); })];
            case 49:
                _v.apply(void 0, [_39.sent()]).toBe(true);
                return [4 /*yield*/, clock.advance(1000)];
            case 50:
                _39.sent();
                PUSHED = 'The bridge is pushed, and the nose is done.';
                talk.push({ role: 'user', text: '<task-notification>\n<task-id>a1</task-id>\n<status>completed</status>\n<summary>Agent "Fix the nose" finished</summary>\n</task-notification>', toolUses: [] }, { role: 'assistant', text: PUSHED, uuid: 'r8', toolUses: [] });
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'r8', props: { text: PUSHED, isFirstOfReply: true }, surface: 'desktop' }))];
            case 51:
                pushedReply = _39.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 52:
                _39.sent();
                _w = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, pushedReply.find({ type: 'Text', text: '“Leave the bridge as it is now”' })];
                    }); }); })];
            case 53:
                _w.apply(void 0, [_39.sent()]).toBeDefined();
                _x = expect;
                return [4 /*yield*/, pushedReply.find({ type: 'Text', text: '“Push it”' })];
            case 54:
                _x.apply(void 0, [_39.sent()]).toBeUndefined();
                return [4 /*yield*/, pushedReply.unmount()];
            case 55:
                _39.sent();
                return [4 /*yield*/, cardsList.unmount()];
            case 56:
                _39.sent();
                return [4 /*yield*/, after.unmount()];
            case 57:
                _39.sent();
                return [4 /*yield*/, box.unmount()];
            case 58:
                _39.sent();
                return [4 /*yield*/, result.unmount()
                    // View more shows the whole of it
                ];
            case 59:
                _39.sent();
                _z = (_y = reply).press;
                _28 = {};
                _0 = String;
                return [4 /*yield*/, reply.findAll({ type: 'Button' })];
            case 60: 
            // View more shows the whole of it
            return [4 /*yield*/, _z.apply(_y, [(_28.key = _0.apply(void 0, [(_34 = (_39.sent()).find(function (one) { var _a; return /^quote-more-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })) === null || _34 === void 0 ? void 0 : _34.key]), _28)])];
            case 61:
                // View more shows the whole of it
                _39.sent();
                _1 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, reply.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return one.props.label === 'View less'; })];
                        }
                    }); }); })];
            case 62:
                _1.apply(void 0, [_39.sent()]).toBeDefined();
                _2 = expect;
                return [4 /*yield*/, reply.find({ type: 'Text', text: /^“Fix the nose on head A/ })];
            case 63:
                _2.apply(void 0, [(_35 = (_39.sent())) === null || _35 === void 0 ? void 0 : _35.text]).toBe("\u201C".concat(ASKED, "\u201D"));
                return [4 /*yield*/, pressed(reply, "task-open-".concat(r.agentId))];
            case 64:
                _39.sent();
                _3 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tabs.find(function (tab) { return tab.startsWith("work-".concat(r.agentId, ":")); })];
                    }); }); })];
            case 65:
                _3.apply(void 0, [_39.sent()]).toBeDefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 66:
                bar = _39.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: r.agentId, text: 'Release the nose fix?', choices: ['Release it'] })];
            case 67:
                _39.sent();
                return [4 /*yield*/, pressed(reply, "task-reply-".concat(r.agentId))];
            case 68:
                _39.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, bar.find({ type: 'Text', text: /^↳ / })];
                    }); }); })];
            case 69:
                head = _39.sent();
                expect(head === null || head === void 0 ? void 0 : head.text).toBe('↳ Your answer to “Fix the nose”');
                // in the task's colour, not only the amber of what waits for you
                expect(head === null || head === void 0 ? void 0 : head.props.color).toBe(colour);
                _4 = expect;
                return [4 /*yield*/, bar.find({ type: 'Text', text: '● ' })];
            case 70:
                _4.apply(void 0, [(_36 = (_39.sent())) === null || _36 === void 0 ? void 0 : _36.props.color]).toBe(colour);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: "work-".concat(r.agentId), surface: 'desktop' }))];
            case 71:
                details = _39.sent();
                _5 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, details.find({ type: 'Text', text: 'Links' })];
                    }); }); })];
            case 72:
                _5.apply(void 0, [_39.sent()]).toBeDefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 73:
                list = _39.sent();
                dotOf = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, list.findAll({ type: 'Text', text: '● ' })];
                        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { return one.props.color === colour; })];
                    }
                }); }); };
                _6 = expect;
                return [4 /*yield*/, until(dotOf)];
            case 74:
                _6.apply(void 0, [_39.sent()]).toBeDefined();
                dots = function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _a = Set.bind;
                            return [4 /*yield*/, list.findAll({ type: 'Text', text: '● ' })];
                        case 1: return [2 /*return*/, new (_a.apply(Set, [void 0, (_b.sent()).map(function (one) { return one.props.color; })]))()];
                    }
                }); }); };
                _7 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, dots()];
                            case 1: return [2 /*return*/, ((_a.sent()).size === 2 ? true : undefined)];
                        }
                    }); }); })];
            case 75:
                _7.apply(void 0, [_39.sent()]).toBe(true);
                PRICE = 'The price page is live with its three plans, and nothing is needed from you.';
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h2', agentId: 'a2', message: "".concat(PRICE, "\n\n---\n\n").concat('Each plan has its own row of what it holds. '.repeat(30)) })];
            case 76:
                _39.sent();
                return [4 /*yield*/, clock.advance(1000)
                    // The question a result leaves stands in that result's own box, under its words, with no second name over it: one message (30
                    // Nov, the person: "it sent me two messages rather than just one")
                ];
            case 77:
                _39.sent();
                WAITS = '\n\n“Fix the nose” is waiting for you.';
                _loop_2 = function (requestId, text, count) {
                    var asked, _49, _50, _51, _52;
                    return __generator(this, function (_53) {
                        switch (_53.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: requestId, props: { text: text, isFirstOfReply: true }, surface: 'desktop' }))];
                            case 1:
                                asked = _53.sent();
                                _49 = expect;
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, asked.findAll({ type: 'Box' })];
                                            case 1: return [2 /*return*/, ((_a.sent()).filter(function (one) { var _a; return /^task-box-/.test((_a = one.key) !== null && _a !== void 0 ? _a : '') && one.props.borderStyle; }).length === count ? true : undefined)];
                                        }
                                    }); }); })];
                            case 2:
                                _49.apply(void 0, [_53.sent()]).toBe(true);
                                _50 = expect;
                                _51 = [requestId];
                                _52 = Boolean;
                                return [4 /*yield*/, asked.find({ type: 'Text', text: 'Release the nose fix?' })];
                            case 3:
                                _51 = _51.concat([_52.apply(void 0, [_53.sent()])]);
                                return [4 /*yield*/, asked.findAll({ type: 'Box' })];
                            case 4:
                                _51 = _51.concat([(_53.sent()).some(function (one) { var _a; return one.key === 'waits-head' || /^waits-under-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })]);
                                return [4 /*yield*/, asked.findAll({ type: 'Text' })];
                            case 5:
                                _50.apply(void 0, [_51.concat([(_53.sent()).filter(function (one) { return one.text === 'Fix the nose'; }).length])]).toEqual([requestId, true, false, 1]);
                                return [4 /*yield*/, asked.unmount()];
                            case 6:
                                _53.sent();
                                return [2 /*return*/];
                        }
                    });
                };
                _8 = 0, _9 = [['msg_one', "".concat(RESULT).concat(WAITS), 1], ['msg_two', "".concat(RESULT).concat(WAITS, "\n\n---\n\n").concat(PRICE), 2]];
                _39.label = 78;
            case 78:
                if (!(_8 < _9.length)) return [3 /*break*/, 81];
                _10 = _9[_8], requestId = _10[0], text = _10[1], count = _10[2];
                return [5 /*yield**/, _loop_2(requestId, text, count)];
            case 79:
                _39.sent();
                _39.label = 80;
            case 80:
                _8++;
                return [3 /*break*/, 78];
            case 81: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'msg_two', props: { text: "".concat(RESULT, "\n\n---\n\n").concat(PRICE), isFirstOfReply: true }, surface: 'desktop' }))];
            case 82:
                two = _39.sent();
                boxes = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, two.findAll({ type: 'Box' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return /^task-box-.*-\d$/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                _11 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, boxes()];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 2 ? true : undefined)];
                        }
                    }); }); })];
            case 83:
                _11.apply(void 0, [_39.sent()]).toBe(true);
                // each with its card's colour as it stands now: the first task's amber, as it waits for the person with its question, the second's
                // blue, delivered (28 Nov, the person: "Purple if it's in progress, Blue if it's delivered, Yellow if it needs you, Green if it's
                // completed ... just make it consistent")
                _12 = expect;
                return [4 /*yield*/, boxes()];
            case 84:
                // each with its card's colour as it stands now: the first task's amber, as it waits for the person with its question, the second's
                // blue, delivered (28 Nov, the person: "Purple if it's in progress, Blue if it's delivered, Yellow if it needs you, Green if it's
                // completed ... just make it consistent")
                _12.apply(void 0, [(_39.sent()).map(function (one) { return one.props.borderColor; })]).toEqual(['#E5A50A', '#4C9AFF']);
                _13 = expect;
                return [4 /*yield*/, two.findAll({ type: 'Markdown' })];
            case 85:
                _13.apply(void 0, [(_39.sent()).map(function (one) { return one.props.text; })]).toEqual(expect.arrayContaining([RESULT, PRICE]));
                _14 = expect;
                return [4 /*yield*/, two.find({ type: 'Text', text: 'Make the price page' })];
            case 86:
                _14.apply(void 0, [_39.sent()]).toBeDefined();
                _15 = expect;
                return [4 /*yield*/, two.find({ type: 'Text', text: 'Fix the nose' })];
            case 87:
                _15.apply(void 0, [_39.sent()]).toBeDefined();
                // Result opens the whole of it, of which the chat was given only the short result
                return [4 /*yield*/, pressed(two, 'task-result-1-a2')];
            case 88:
                // Result opens the whole of it, of which the chat was given only the short result
                _39.sent();
                _16 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tabs.find(function (tab) { return tab.startsWith('report-'); })];
                    }); }); })];
            case 89:
                _16.apply(void 0, [_39.sent()]).toBeDefined();
                return [4 /*yield*/, two.unmount()
                    // A result passed on with the chat's own words after a line of dashes: the result alone stands in its task's box, the chat's
                    // words under it, outside every box (4 Dec: the chat's line about another task stood in a result's box)
                ];
            case 90:
                _39.sent();
                OWN = 'The plans task is renaming the stage to Blocked.';
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'msg_own', props: { text: "".concat(PRICE, "\n\n---\n\n").concat(OWN), isFirstOfReply: true }, surface: 'desktop' }))];
            case 91:
                own = _39.sent();
                ownBoxes = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, own.findAll({ type: 'Box' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return /^task-box-.*-\d$/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                    }
                }); }); };
                _17 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, ownBoxes()];
                            case 1: return [2 /*return*/, ((_a.sent()).length === 1 ? true : undefined)];
                        }
                    }); }); })];
            case 92:
                _17.apply(void 0, [_39.sent()]).toBe(true);
                _18 = expect;
                return [4 /*yield*/, own.findAll({ type: 'Markdown' })];
            case 93:
                _18.apply(void 0, [(_39.sent()).map(function (one) { return [one.key, one.props.text]; })]).toEqual(expect.arrayContaining([['task-bit-0', PRICE], ['task-bit-1', OWN]]));
                _19 = expect;
                return [4 /*yield*/, own.findAll({ type: 'Box' })];
            case 94:
                _19.apply(void 0, [(_39.sent()).filter(function (one) { var _a; return /^task-box-/.test((_a = one.key) !== null && _a !== void 0 ? _a : '') && one.props.borderStyle; }).length]).toBe(1);
                return [4 /*yield*/, own.unmount()
                    // Once the person marks a task done, its result is green in the chat as its card is in the panel, and the other task's stays
                    // as it was (28 Nov, the person: "I've marked one of them as done, and it's still blue in the chat, so it's kind of confusing")
                ];
            case 95:
                _39.sent();
                // Once the person marks a task done, its result is green in the chat as its card is in the panel, and the other task's stays
                // as it was (28 Nov, the person: "I've marked one of them as done, and it's still blue in the chat, so it's kind of confusing")
                return [4 /*yield*/, list.redraw()];
            case 96:
                // Once the person marks a task done, its result is green in the chat as its card is in the panel, and the other task's stays
                // as it was (28 Nov, the person: "I've marked one of them as done, and it's still blue in the chat, so it's kind of confusing")
                _39.sent();
                return [4 /*yield*/, pressed(list, 'dismiss-a2')];
            case 97:
                _39.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'msg_two', props: { text: "".concat(RESULT, "\n\n---\n\n").concat(PRICE), isFirstOfReply: true }, surface: 'desktop' }))];
            case 98:
                marked = _39.sent();
                edges = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, marked.findAll({ type: 'Box' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { var _a; return /^task-box-.*-\d$/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); }).map(function (one) { return one.props.borderColor; })];
                    }
                }); }); };
                _20 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, edges()];
                            case 1: return [2 /*return*/, ((_a.sent()).includes('success') ? edges() : undefined)];
                        }
                    }); }); })];
            case 99:
                _20.apply(void 0, [_39.sent()]).toEqual(['#E5A50A', 'success']);
                return [4 /*yield*/, marked.unmount()
                    // Task colours off in Config: the box and the dot go, the links stay
                ];
            case 100:
                _39.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'config', props: __assign(__assign({}, LIST.props), { title: 'Config', bodyColumns: 70 }), surface: 'desktop' }))];
            case 101:
                config = _39.sent();
                _21 = expect;
                return [4 /*yield*/, config.find({ type: 'Text', text: 'Task colours' })];
            case 102:
                _21.apply(void 0, [_39.sent()]).toBeDefined();
                _22 = expect;
                return [4 /*yield*/, config.find({ type: 'Text', text: 'Links at the end' })];
            case 103:
                _22.apply(void 0, [_39.sent()]).toBeDefined();
                return [4 /*yield*/, reply.unmount()];
            case 104:
                _39.sent();
                return [4 /*yield*/, pressed(config, 'config-taskColours-off')];
            case 105:
                _39.sent();
                expect(JSON.parse((_37 = files.get("".concat(MEMORY, "/config.json"))) !== null && _37 !== void 0 ? _37 : '{}')).toEqual({ taskColours: false });
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { surface: 'desktop' }))];
            case 106:
                uncoloured = _39.sent();
                _23 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, uncoloured.find({ type: 'Text', text: /●/ })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 107:
                _23.apply(void 0, [_39.sent()]).toBe(true);
                _24 = expect;
                return [4 /*yield*/, uncoloured.find({ type: 'Text', text: 'Links' })];
            case 108:
                _24.apply(void 0, [_39.sent()]).toBeDefined();
                _25 = expect;
                return [4 /*yield*/, dotOf()];
            case 109:
                _25.apply(void 0, [_39.sent()]).toBeUndefined();
                return [4 /*yield*/, uncoloured.unmount()
                    // Links at the end off: the reply is the engine's alone
                ];
            case 110:
                _39.sent();
                // Links at the end off: the reply is the engine's alone
                return [4 /*yield*/, pressed(config, 'config-replyLinks-off')];
            case 111:
                // Links at the end off: the reply is the engine's alone
                _39.sent();
                expect(JSON.parse((_38 = files.get("".concat(MEMORY, "/config.json"))) !== null && _38 !== void 0 ? _38 : '{}')).toEqual({ taskColours: false, replyLinks: false });
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { surface: 'desktop' }))];
            case 112:
                bare = _39.sent();
                _26 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, bare.find({ type: 'Text', text: 'Links' })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 113:
                _26.apply(void 0, [_39.sent()]).toBe(true);
                _27 = expect;
                return [4 /*yield*/, bare.find({ type: 'Text', text: "the engine's own" })];
            case 114:
                _27.apply(void 0, [_39.sent()]).toBeDefined();
                return [2 /*return*/];
        }
    });
}); });
