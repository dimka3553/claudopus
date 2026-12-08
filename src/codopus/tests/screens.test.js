// A task's own screen (bin/screen): its card's line and View screen, a question's View screen, and its end with its task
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
test("a task serving a screen of its own says so on its card with View screen, which opens the person's window onto it; a question asked with `screen` has View screen too, which opens that window with their hands on it, and without a screen the task is told to start one; and a screen left serving is stopped once its task is delivered", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var ran, appended, pane, views, _i, _a, _b, id, text, details, _c, _d, stripe, away, _e, _f, _g, _h, early, _j, _k, proxy, _l, _m, id, _o, _p, _q, listed, back, _r, _s, _t, _u, asked, onAsk, _v, _w, _x, _y, _z, _0;
    var _this = this;
    var _1, _2;
    return __generator(this, function (_3) {
        switch (_3.label) {
            case 0:
                ran = [];
                appended = world(on, { slow: function (what) { return (/bin\/screen /.test(what) ? void ran.push(what.replace(/^run \S*bin\/screen /, '')) : undefined); } }).appended;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _3.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'Fix the nose in /repo' }))];
            case 2:
                _3.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 3:
                pane = _3.sent();
                views = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, pane.findAll({ type: 'Button' })];
                        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { return one.props.label === 'View screen'; })
                            // A go-ahead that ends with its question is shown at once
                        ];
                    }
                }); }); };
                _i = 0, _a = [['w4', 'Buy the smallest pack on iproyal.com for about $7?', ''], ['w5', 'Turn on Bank transfers for Clipify Labs in Stripe?', 'https://dashboard.stripe.com/settings/payment_methods']];
                _3.label = 4;
            case 4:
                if (!(_i < _a.length)) return [3 /*break*/, 8];
                _b = _a[_i], id = _b[0], text = _b[1], details = _b[2];
                _c = expect;
                _d = String;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: id, agentId: 'a1', text: text, details: details, choices: ['Go ahead'] })];
            case 5:
                _c.apply(void 0, [_d.apply(void 0, [(_3.sent()).result])]).not.toContain('Not shown');
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: "".concat(id, "-clear"), agentId: 'a1', text: '' })];
            case 6:
                _3.sent();
                _3.label = 7;
            case 7:
                _i++;
                return [3 /*break*/, 4];
            case 8:
                stripe = { tool: 'mcp__codopus__ask', agentId: 'a1', text: 'Switch on Bank transfers for Clipify Labs in Stripe: open the link, find Bank transfers, press Turn on.', details: 'Link: https://dashboard.stripe.com/acct_1/settings/payment_methods' };
                _e = String;
                return [4 /*yield*/, $.tool.call(__assign(__assign({}, stripe), { tool_use_id: 'w1' }))];
            case 9:
                away = _e.apply(void 0, [(_3.sent()).result]);
                expect(away).toMatch(/^Not shown: this question sends the person to a website to do its steps there alone\. Do them yourself on a screen of your own: `\S*bin\/screen NAME start`/);
                expect(away).toContain('A service the person names, such as Stripe, is opened there and set up by you');
                expect(away).toContain('bin/secret KEY --keep`');
                _f = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /Switch on Bank transfers/ })];
            case 10:
                _f.apply(void 0, [_3.sent()]).toBeUndefined();
                _g = expect;
                _h = String;
                return [4 /*yield*/, $.tool.call(__assign(__assign({}, stripe), { tool_use_id: 'w2' }))];
            case 11:
                _g.apply(void 0, [_h.apply(void 0, [(_3.sent()).result])]).not.toContain('Not shown');
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'w3', agentId: 'a1', text: '' })
                    // With no screen of its own, its card has no line and no button, and a question about one is told why it has none
                ];
            case 12:
                _3.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k1', agentId: 'a1', text: 'Sign in to Google on my screen.', choices: ['I signed in'], screen: true })];
            case 13:
                early = _3.sent();
                expect(early.result).toContain('`screen` was left out: you have no screen of your own running');
                _j = expect;
                return [4 /*yield*/, views()];
            case 14:
                _j.apply(void 0, [_3.sent()]).toEqual([]);
                // Serving one: the card says so, and View screen opens the window, to watch
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 's1', agentId: 'a1', command: "'/mods/codopus/bin/screen' fix-the-nose start --size 1280x800", description: 'Serve its own screen', run_in_background: true })];
            case 15:
                // Serving one: the card says so, and View screen opens the window, to watch
                _3.sent();
                _k = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, pane.find({ type: 'Text', text: 'Using its own screen' })];
                    }); }); })];
            case 16:
                _k.apply(void 0, [(_1 = (_3.sent())) === null || _1 === void 0 ? void 0 : _1.text]).toBe('Using its own screen');
                proxy = { tool: 'mcp__codopus__ask', agentId: 'a1', text: 'Paste the proxy line for the download service.', key: 'YT_PROXY_URL', from: 'Go to https://dashboard.iproyal.com, sign up, buy the smallest residential pack and copy the proxy line.' };
                _l = 0, _m = ['w6', 'w7'];
                _3.label = 17;
            case 17:
                if (!(_l < _m.length)) return [3 /*break*/, 20];
                id = _m[_l];
                _o = expect;
                _p = String;
                return [4 /*yield*/, $.tool.call(__assign(__assign({}, proxy), { tool_use_id: id }))];
            case 18:
                _o.apply(void 0, [_p.apply(void 0, [(_3.sent()).result])]).toMatch(/^Not shown: .*on your own screen, which is running: `\S*bin\/screen fix-the-nose browser URL`/);
                _3.label = 19;
            case 19:
                _l++;
                return [3 /*break*/, 17];
            case 20: return [4 /*yield*/, pressed(pane, 'screen-view-a1')];
            case 21:
                _3.sent();
                _q = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, ran.find(function (one) { return one.includes(' view '); })];
                    }); }); })];
            case 22:
                _q.apply(void 0, [_3.sent()]).toBe('fix-the-nose view --title Fix the nose');
                listed = { tool: 'mcp__codopus__ask', agentId: 'a1', screen: true, text: "Do every step on Stripe's page yourself before Hand back.", details: '- Pay without Link, Full name: Clipify Labs.\n- Search Slash, pick Slash, sign in to Slash.\n- Save, then press Hand back.' };
                _r = String;
                return [4 /*yield*/, $.tool.call(__assign(__assign({}, listed), { tool_use_id: 'h1' }))];
            case 23:
                back = _r.apply(void 0, [(_3.sent()).result]);
                expect(back).toMatch(/^Not shown: this question hands the person a list of steps on your screen.*Your `click X Y` there is a real mouse's press/);
                _s = expect;
                _t = String;
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'h2', agentId: 'a1', screen: true, text: "Pick Slash in Stripe's bank list on my screen." })];
            case 24:
                _s.apply(void 0, [_t.apply(void 0, [(_3.sent()).result])]).toMatch(/^Not shown: this question asks the person for a step on your screen that is not theirs alone/);
                _u = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /Pay without Link|Pick Slash/ })];
            case 25:
                _u.apply(void 0, [_3.sent()]).toBeUndefined();
                return [4 /*yield*/, $.tool.call({ tool: 'mcp__codopus__ask', tool_use_id: 'k2', agentId: 'a1', text: 'Sign in to Google on my screen.', choices: ['I signed in'], screen: true })];
            case 26:
                asked = _3.sent();
                expect(asked.result).toContain('It has a View screen button and no others');
                expect(asked.result).toContain('Its buttons were left out');
                expect(asked.result).toContain('fix-the-nose back`');
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, views()];
                            case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return !/^screen-view-a1-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
                        }
                    }); }); })];
            case 27:
                onAsk = _3.sent();
                _v = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 28:
                _v.apply(void 0, [(_3.sent()).some(function (one) { return one.props.label === 'I signed in'; })]).toBe(false);
                return [4 /*yield*/, pane.press({ key: (_2 = onAsk === null || onAsk === void 0 ? void 0 : onAsk.key) !== null && _2 !== void 0 ? _2 : 'no View screen on the question' })];
            case 29:
                _3.sent();
                _w = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, ran.find(function (one) { return one.includes('--control'); })];
                    }); }); })];
            case 30:
                _w.apply(void 0, [_3.sent()]).toBe('fix-the-nose view --control --title Fix the nose');
                // Handing the screen back is the answer: the task hears it at once, and the question goes
                _x = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, ran.find(function (one) { return one.endsWith(' wait'); })];
                    }); }); })];
            case 31:
                // Handing the screen back is the answer: the task hears it at once, and the question goes
                _x.apply(void 0, [_3.sent()]).toBe('fix-the-nose wait');
                _y = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, appended.find(function (line) { return line.startsWith('a1: ') && line.includes('pressed "Hand back"'); })];
                    }); }); })];
            case 32:
                _y.apply(void 0, [_3.sent()]).toContain('in answer to your question: Sign in to Google on my screen.');
                _z = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, views()];
                            case 1: return [2 /*return*/, ((_a.sent()).some(function (one) { var _a; return !/^screen-view-a1-/.test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })) ? undefined : true];
                        }
                    }); }); })];
            case 33:
                _z.apply(void 0, [_3.sent()]).toBe(true);
                // Delivered with the screen still serving: it is stopped, once
                expect(ran.filter(function (one) { return one.endsWith(' stop'); })).toEqual([]);
                return [4 /*yield*/, $.tool.call({ tool: 'SubagentHandback', tool_use_id: 'h1', agentId: 'a1', message: 'Fixed the nose.' })];
            case 34:
                _3.sent();
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer', agentId: 'a1' })];
            case 35:
                _3.sent();
                _0 = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, ran.find(function (one) { return one.endsWith(' stop'); })];
                    }); }); })];
            case 36:
                _0.apply(void 0, [_3.sent()]).toBe('fix-the-nose stop');
                return [4 /*yield*/, $.turn.complete({ answer: '', durationMs: 1, isAborted: false, turnId: 't2', reason: 'answer' })];
            case 37:
                _3.sent();
                expect(ran.filter(function (one) { return one.endsWith(' stop'); })).toEqual(['fix-the-nose stop']);
                return [2 /*return*/];
        }
    });
}); });
test('a question that asks the person for a value the task can get itself, a key\'s box too, is turned back once with where to get it: the 8 Dec box that asked them to paste FaceIQ\'s Slash account number from app.slash.com; what is theirs alone is shown at once', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var pane, ask, ABOUT, slash, back, _a, _b, _i, _c, _d, id, more, _e, _f, _g;
    var _this = this;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                // (the tests' other questions are a line each: here they are checked as a task's are)
                world(on, { env: { CODOPUS_ASKS: '' } });
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _h.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Connect Slash', prompt: 'Connect the Slash account to FaceIQ on Clipify' }))];
            case 2:
                _h.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 3:
                pane = _h.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 's1', agentId: 'a1', command: "'/mods/codopus/bin/screen' connect-slash start", description: 'Serve its own screen', run_in_background: true })];
            case 4:
                _h.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, pane.find({ type: 'Text', text: 'Using its own screen' })];
                    }); }); })];
            case 5:
                _h.sent();
                ask = function (id, more) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            _a = String;
                            return [4 /*yield*/, $.tool.call(__assign({ tool: 'mcp__codopus__ask', tool_use_id: id, agentId: 'a1' }, more))];
                        case 1: return [2 /*return*/, _a.apply(void 0, [(_b.sent()).result])];
                    }
                }); }); };
                ABOUT = "Slash's API gave me the account (Business Platinum, routing 121145307, account ending 5694), but it only shows the last four digits. Stripe's manual form needs the whole number. It goes straight into the keychain.";
                slash = { text: "Paste FaceIQ's Slash account number (the account ending 5694) so I can type it into Stripe's manual bank form.", details: ABOUT, key: 'SLASH_ACCOUNT_NUMBER', from: 'https://app.slash.com: open the Business Platinum account (ending 5694), then Account details, and copy the account number.' };
                return [4 /*yield*/, ask('k1', slash)];
            case 6:
                back = _h.sent();
                expect(back).toMatch(/^Not shown: this question asks the person for a value you can get yourself, and anything you can get or do yourself you do, never asking them for it\. It is on https:\/\/app\.slash\.com: open that page on your own screen, which is running \(`\S*bin\/screen connect-slash browser URL`\)/);
                expect(back).toContain("bin/secret KEY --keep`");
                _a = expect;
                return [4 /*yield*/, pane.find({ type: 'Text', text: /Slash account number/ })];
            case 7:
                _a.apply(void 0, [_h.sent()]).toBeUndefined();
                // Asked again, having looked, it reaches the person; so does each that is theirs alone, at once, and a plain question for a value
                // is turned back once too
                _b = expect;
                return [4 /*yield*/, ask('k2', slash)];
            case 8:
                // Asked again, having looked, it reaches the person; so does each that is theirs alone, at once, and a plain question for a value
                // is turned back once too
                _b.apply(void 0, [_h.sent()]).toContain('Shown on your card as the box for SLASH_ACCOUNT_NUMBER');
                _i = 0, _c = [['p1', { text: 'Paste your Slash password so I can sign in.', details: ABOUT, key: 'SLASH_PASSWORD', from: 'https://app.slash.com' }], ['p2', { text: 'Send me the code Slash just texted to your phone.', details: ABOUT }], ['p3', { text: 'Move creators to the new payout account from 1 January?', details: ABOUT }]];
                _h.label = 9;
            case 9:
                if (!(_i < _c.length)) return [3 /*break*/, 12];
                _d = _c[_i], id = _d[0], more = _d[1];
                _e = expect;
                return [4 /*yield*/, ask(id, more)];
            case 10:
                _e.apply(void 0, [_h.sent()]).not.toContain('Not shown');
                _h.label = 11;
            case 11:
                _i++;
                return [3 /*break*/, 9];
            case 12:
                _f = expect;
                return [4 /*yield*/, ask('v1', { text: "What's the Stripe account id for Clipify Labs?", details: ABOUT })];
            case 13:
                _f.apply(void 0, [_h.sent()]).toMatch(/^Not shown: this question asks the person for a value you can get yourself.*Look for it where it is: on a site the person is signed in to, read on your own screen/);
                _g = expect;
                return [4 /*yield*/, ask('v2', { text: "What's the Stripe account id for Clipify Labs?", details: ABOUT })];
            case 14:
                _g.apply(void 0, [_h.sent()]).not.toContain('Not shown');
                return [4 /*yield*/, pane.unmount()];
            case 15:
                _h.sent();
                return [2 /*return*/];
        }
    });
}); });
