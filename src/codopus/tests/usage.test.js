// The line above the prompt while work runs: how Claude uses the computer, drawn on the desktop and written in the terminal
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
// A Mac's look as its commands print it, with Claude's app and chat, another app, and how much has moved by the nth look
var psTime = function (seconds) { return "".concat(Math.floor(seconds / 60), ":").concat(String(seconds % 60).padStart(2, '0'), ".00"); };
var lookAt = function (n, anon, extra) {
    if (anon === void 0) { anon = 1583261; }
    if (extra === void 0) { extra = ''; }
    return [
        '@@SELF@@ 1423',
        '@@PS@@',
        "  852     1 686704   ".concat(psTime(10 + n * 10), " /Applications/Claude.app/Contents/MacOS/Claude"),
        ' 1423   852 1745264   1:00.00 /Users/sam/Library/Application Support/Claude/claude-code/2.1.325/x/claude.app/Contents/MacOS/claude',
        "  700     1 400000   ".concat(psTime(10 + n * 15), " /Applications/Safari.app/Contents/MacOS/Safari"),
        '@@VM@@',
        'Mach Virtual Memory Statistics: (page size of 16384 bytes)',
        'Pages wired down:                             207303.',
        'Pages purgeable:                               42324.',
        "Anonymous pages:                             ".concat(anon, "."),
        'Pages occupied by compressor:                 125152.',
        '@@SYS@@',
        '68719476736',
        '10',
        '@@IO@@',
        '              disk0 ',
        '    KB/t xfrs   MB ',
        "   19.03 42547108 ".concat(1000 + n * 300, " "),
        '@@NET@@',
        "en0        1500  <Link#15>   02:00:00:00:00:01 1     0 ".concat(n * 5000000, " 2     0 0     0"),
        extra,
        '@@TOP@@',
        'PID    MEM',
        '852    3000M',
        '1423   400M',
        '',
    ].join('\n');
};
test('while work runs, the line above the prompt shows memory, the processor, the disk and the network, and nothing of what the work does', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var n, anon, clock, desk, shown, _a, _b, _c, drawings, memory, _d, term, line, high, amber;
    var _this = this;
    var _e, _f, _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                n = 0;
                anon = 1583261;
                clock = world(on, { usage: function () { return lookAt((n += 1), anon); } }).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _j.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))
                    // Two looks five seconds apart give the speeds
                ];
            case 2:
                _j.sent();
                // Two looks five seconds apart give the speeds
                return [4 /*yield*/, clock.advance(1000)];
            case 3:
                // Two looks five seconds apart give the speeds
                _j.sent();
                return [4 /*yield*/, clock.advance(6000)];
            case 4:
                _j.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 5:
                _j.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 6:
                desk = _j.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, desk.find({ type: 'Text', text: /^63 MB\/s$/ })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })];
            case 7:
                shown = _j.sent();
                expect(shown).toBe(true);
                // Memory used of the Mac's whole, the processor busy, the disk's and the network's speed, each beside its drawing
                _a = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: /^29 GB$/ })];
            case 8:
                // Memory used of the Mac's whole, the processor busy, the disk's and the network's speed, each beside its drawing
                _a.apply(void 0, [(_e = (_j.sent())) === null || _e === void 0 ? void 0 : _e.text]).toBe('29 GB');
                _b = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: /^50%$/ })];
            case 9:
                _b.apply(void 0, [(_f = (_j.sent())) === null || _f === void 0 ? void 0 : _f.text]).toBe('50%');
                _c = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: /^1 MB\/s$/ })];
            case 10:
                _c.apply(void 0, [(_g = (_j.sent())) === null || _g === void 0 ? void 0 : _g.text]).toBe('1 MB/s');
                return [4 /*yield*/, desk.findAll({ type: 'Svg' })
                    // The octopus, then memory and the processor with Claude's part in purple, the disk and the network
                ];
            case 11:
                drawings = _j.sent();
                // The octopus, then memory and the processor with Claude's part in purple, the disk and the network
                expect(drawings.length).toBeGreaterThanOrEqual(4);
                memory = drawings.find(function (d) { return String(d.props.alt).startsWith('Memory'); });
                expect(memory === null || memory === void 0 ? void 0 : memory.props.alt).toBe('Memory: 29 of 64 GB in use, 3.3 GB by Claude and what it started');
                expect(String(memory === null || memory === void 0 ? void 0 : memory.props.source)).toContain('#8A63F0');
                expect((_h = drawings.find(function (d) { return String(d.props.alt).startsWith('Processor'); })) === null || _h === void 0 ? void 0 : _h.props.alt).toBe('Processor: 50% busy, 20% by Claude and what it started');
                _d = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: /fix the nose|Fix the nose/ })];
            case 12:
                _d.apply(void 0, [_j.sent()]).toBeUndefined();
                return [4 /*yield*/, desk.unmount()
                    // The terminal draws no pictures: the same line in words, with small meters of cells
                ];
            case 13:
                _j.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'terminal' }))];
            case 14:
                term = _j.sent();
                return [4 /*yield*/, term.find({ type: 'Text', text: /^mem/ })];
            case 15:
                line = _j.sent();
                expect(line === null || line === void 0 ? void 0 : line.text).toMatch(/^mem[▰▱]{3} 29G cpu[▰▱]{3} 50% disk 63M\/s net 1M\/s$/);
                expect(line === null || line === void 0 ? void 0 : line.props.wrap).toBe('truncate-end');
                return [4 /*yield*/, term.unmount()
                    // Memory past nine tenths of the whole turns amber
                ];
            case 16:
                _j.sent();
                // Memory past nine tenths of the whole turns amber
                anon = 3600000;
                return [4 /*yield*/, clock.advance(6000)];
            case 17:
                _j.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 18:
                _j.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 19:
                high = _j.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, high.find({ type: 'Text', text: /^59 GB$/ })];
                            case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : undefined];
                        }
                    }); }); })];
            case 20:
                amber = _j.sent();
                expect(amber === null || amber === void 0 ? void 0 : amber.props.color).toBe('#E5A50A');
                return [4 /*yield*/, high.unmount()];
            case 21:
                _j.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a look that gives nothing waits as long as one that works, so a broken look is not tried each second', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var asked, isBroken, clock, s, s;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                asked = [];
                isBroken = true;
                clock = world(on, { usage: function (script) { return (asked.push(script), isBroken ? '' : lookAt(asked.length)); } }).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _b.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))];
            case 2:
                _b.sent();
                s = 0;
                _b.label = 3;
            case 3:
                if (!(s < 9)) return [3 /*break*/, 6];
                return [4 /*yield*/, clock.advance(1000)
                    // Nine seconds of a broken look: tried twice, five seconds apart, not each second, and top asked only the first time
                ];
            case 4:
                _b.sent();
                _b.label = 5;
            case 5:
                s++;
                return [3 /*break*/, 3];
            case 6:
                // Nine seconds of a broken look: tried twice, five seconds apart, not each second, and top asked only the first time
                expect(asked.length).toBe(2);
                expect(asked.map(function (script) { return script.includes('top -l'); })).toEqual([true, false]);
                isBroken = false;
                s = 0;
                _b.label = 7;
            case 7:
                if (!(s < 6)) return [3 /*break*/, 10];
                return [4 /*yield*/, clock.advance(1000)];
            case 8:
                _b.sent();
                _b.label = 9;
            case 9:
                s++;
                return [3 /*break*/, 7];
            case 10:
                expect(asked.length).toBe(3);
                expect((_a = asked[2]) === null || _a === void 0 ? void 0 : _a.includes('top -l')).toBe(false);
                return [2 /*return*/];
        }
    });
}); });
// On battery the computer is looked at every 15 seconds, not 5, and top once in five minutes, as the disk's look every half minute,
// which every chat makes, tells
test('on battery the computer is looked at a third as often, and top once in five minutes, as each look costs the processor', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var asked, _a, clock, files, s, before, s, first, s, s, s;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                asked = [];
                _a = world(on, { usage: function (script) { return (asked.push(script), lookAt(asked.length)); } }), clock = _a.clock, files = _a.files;
                files.set('df', "/dev/disk3s1s1 971350180 900000000 70000000 93% /System/Volumes/Data\n@@POWER@@\nNow drawing from 'Battery Power'\n -InternalBattery-0 (id=22872163)\t85%; discharging; 4:12 remaining present: true\n");
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _b.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))
                    // (the disk is looked at a few seconds after the load: from the next look on, the battery is known)
                ];
            case 2:
                _b.sent();
                s = 0;
                _b.label = 3;
            case 3:
                if (!(s < 7)) return [3 /*break*/, 6];
                return [4 /*yield*/, clock.advance(1000)];
            case 4:
                _b.sent();
                _b.label = 5;
            case 5:
                s++;
                return [3 /*break*/, 3];
            case 6:
                expect(asked.length).toBeGreaterThan(0);
                before = asked.length;
                s = 0;
                _b.label = 7;
            case 7:
                if (!(s < 20 && asked.length === before)) return [3 /*break*/, 10];
                return [4 /*yield*/, clock.advance(1000)];
            case 8:
                _b.sent();
                _b.label = 9;
            case 9:
                s++;
                return [3 /*break*/, 7];
            case 10:
                first = asked.length;
                expect(first).toBe(before + 1);
                s = 0;
                _b.label = 11;
            case 11:
                if (!(s < 13)) return [3 /*break*/, 14];
                return [4 /*yield*/, clock.advance(1000)];
            case 12:
                _b.sent();
                _b.label = 13;
            case 13:
                s++;
                return [3 /*break*/, 11];
            case 14:
                expect(asked.length - first).toBe(0);
                s = 0;
                _b.label = 15;
            case 15:
                if (!(s < 3)) return [3 /*break*/, 18];
                return [4 /*yield*/, clock.advance(1000)];
            case 16:
                _b.sent();
                _b.label = 17;
            case 17:
                s++;
                return [3 /*break*/, 15];
            case 18:
                expect(asked.length - first).toBe(1);
                s = 0;
                _b.label = 19;
            case 19:
                if (!(s < 4)) return [3 /*break*/, 22];
                return [4 /*yield*/, clock.advance(60000)];
            case 20:
                _b.sent();
                _b.label = 21;
            case 21:
                s++;
                return [3 /*break*/, 19];
            case 22:
                expect(asked.filter(function (script) { return script.includes('top -l'); }).length).toBe(1);
                return [2 /*return*/];
        }
    });
}); });
// What the Mac's own commands print for the graphics processor and the battery, in each case the bar must tell apart
var gpuAt = function (pct) { return "@@GPU@@\n\"Device Utilization %\"=".concat(pct); };
var batt = function (line) { return "@@BATT@@\nNow drawing from 'Battery Power'\n -InternalBattery-0 (id=22872163)\t".concat(line, " present: true"); };
var ac = function (line) { return "@@BATT@@\nNow drawing from 'AC Power'\n -InternalBattery-0 (id=22872163)\t".concat(line, " present: true"); };
var BATTERIES = [
    { name: 'on battery with a time left', extra: "".concat(gpuAt(37), "\n").concat(batt('85%; discharging; 4:12 remaining')), desk: ['37%', '85% 4h 12m left'], term: / gpu[▰▱]{3} 37% bat 85% 4h12m disk/, alt: 'Battery: 85%, 4h 12m left' },
    { name: 'on battery while the system still estimates', extra: batt('64%; discharging; (no estimate)'), desk: ['64%'], term: / bat 64% disk/, alt: 'Battery: 64%, on battery' },
    { name: 'charging', extra: batt('62%; charging; 1:05 remaining'), desk: ['62% 1h 05m to full'], term: / bat 62% ↑1h05m disk/, alt: 'Battery: 62%, charging, 1h 05m to full' },
    { name: 'fully charged on power', extra: "@@BATT@@\nNow drawing from 'AC Power'\n -InternalBattery-0 (id=22872163)\t100%; charged; 0:00 remaining present: true", desk: ['100%'], term: / bat 100% on power disk/, alt: 'Battery: 100%, on power' },
    { name: 'low on battery', extra: batt('12%; discharging; 0:41 remaining'), desk: ['12% 41m left'], term: / bat 12% 41m disk/, alt: 'Battery: 12%, 41m left' },
    // macOS calls the charge 100% while it still tops the cells up, and still gives a time to full: the time beside 100% is dropped
    { name: 'called full while it finishes the charge', extra: ac('100%; finishing charge; 0:36 remaining'), desk: ['100% finishing'], term: / bat 100% finishing disk/, alt: 'Battery: 100%, finishing the charge' },
    { name: 'called full while it still says charging', extra: ac('100%; charging; 0:12 remaining'), desk: ['100%'], term: / bat 100% ↑ disk/, alt: 'Battery: 100%, charging' },
    { name: 'nearly full, finishing the charge', extra: ac('99%; finishing charge; 0:05 remaining'), desk: ['99% 5m to full'], term: / bat 99% ↑5m disk/, alt: 'Battery: 99%, charging, 5m to full' },
    { name: 'held at 80% by optimised charging, or on a charger too weak to charge', extra: ac('80%; AC attached; not charging'), desk: ['80%'], term: / bat 80% on power disk/, alt: 'Battery: 80%, on power' },
    { name: 'charging while the system still estimates', extra: ac('45%; charging; (no estimate)'), desk: ['45%'], term: / bat 45% ↑ disk/, alt: 'Battery: 45%, charging' },
    // The low end the same way: a charge the system calls 0% has no time left beside it
    { name: 'called empty with a time left', extra: batt('0%; discharging; 0:09 remaining'), desk: ['0%'], term: / bat 0% disk/, alt: 'Battery: 0%, on battery' },
];
var _loop_1 = function (one) {
    test("the bar shows the battery as the system reports it: ".concat(one.name), function ($, on) { return __awaiter(_this, void 0, void 0, function () {
        var n, clock, desk, _i, _a, text, _b, drawings, _c, _d, term, _e;
        var _this = this;
        var _f, _g, _h, _j;
        return __generator(this, function (_k) {
            switch (_k.label) {
                case 0:
                    n = 0;
                    clock = world(on, { usage: function () { return lookAt((n += 1), 1583261, one.extra); } }).clock;
                    return [4 /*yield*/, $.session.start(start)];
                case 1:
                    _k.sent();
                    return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))];
                case 2:
                    _k.sent();
                    return [4 /*yield*/, clock.advance(1000)];
                case 3:
                    _k.sent();
                    return [4 /*yield*/, clock.advance(6000)];
                case 4:
                    _k.sent();
                    return [4 /*yield*/, clock.advance(1000)];
                case 5:
                    _k.sent();
                    return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
                case 6:
                    desk = _k.sent();
                    return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, desk.find({ type: 'Text', text: /^63 MB\/s$/ })];
                                case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                            }
                        }); }); })];
                case 7:
                    _k.sent();
                    _i = 0, _a = one.desk;
                    _k.label = 8;
                case 8:
                    if (!(_i < _a.length)) return [3 /*break*/, 11];
                    text = _a[_i];
                    _b = expect;
                    return [4 /*yield*/, desk.find({ type: 'Text', text: new RegExp("^".concat(text, "$")) })];
                case 9:
                    _b.apply(void 0, [(_f = (_k.sent())) === null || _f === void 0 ? void 0 : _f.text]).toBe(text);
                    _k.label = 10;
                case 10:
                    _i++;
                    return [3 /*break*/, 8];
                case 11: return [4 /*yield*/, desk.findAll({ type: 'Svg' })];
                case 12:
                    drawings = _k.sent();
                    expect((_g = drawings.find(function (d) { return String(d.props.alt).startsWith('Battery'); })) === null || _g === void 0 ? void 0 : _g.props.alt).toBe(one.alt);
                    if (!/no estimate|charged|\t(100|0)%|not charging/.test(one.extra)) return [3 /*break*/, 14];
                    _c = expect;
                    return [4 /*yield*/, desk.find({ type: 'Text', text: /\dm (left|to full)/ })];
                case 13:
                    _c.apply(void 0, [_k.sent()]).toBeUndefined();
                    _k.label = 14;
                case 14:
                    if (!(one.name === 'low on battery')) return [3 /*break*/, 16];
                    _d = expect;
                    return [4 /*yield*/, desk.find({ type: 'Text', text: /^12% 41m left$/ })];
                case 15:
                    _d.apply(void 0, [(_h = (_k.sent())) === null || _h === void 0 ? void 0 : _h.props.color]).toBe('#E5A50A');
                    _k.label = 16;
                case 16: return [4 /*yield*/, desk.unmount()];
                case 17:
                    _k.sent();
                    return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'terminal' }))];
                case 18:
                    term = _k.sent();
                    _e = expect;
                    return [4 /*yield*/, term.find({ type: 'Text', text: /^mem/ })];
                case 19:
                    _e.apply(void 0, [(_j = (_k.sent())) === null || _j === void 0 ? void 0 : _j.text]).toMatch(one.term);
                    return [4 /*yield*/, term.unmount()];
                case 20:
                    _k.sent();
                    return [2 /*return*/];
            }
        });
    }); });
};
for (var _i = 0, BATTERIES_1 = BATTERIES; _i < BATTERIES_1.length; _i++) {
    var one = BATTERIES_1[_i];
    _loop_1(one);
}
test('a computer with no battery shows none, and a desktop plugged into a UPS does not take it for its own', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var n, ups, clock, desk, _a, _b, _c, term, _d;
    var _this = this;
    var _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                n = 0;
                ups = "@@BATT@@\nNow drawing from 'AC Power'\n -CP1500PFCLCDa (id=1234)\t100%; charged; 0:00 remaining present: true";
                clock = world(on, { usage: function () { return lookAt((n += 1), 1583261, ups); } }).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _f.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))];
            case 2:
                _f.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 3:
                _f.sent();
                return [4 /*yield*/, clock.advance(6000)];
            case 4:
                _f.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 5:
                _f.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 6:
                desk = _f.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, desk.find({ type: 'Text', text: /^63 MB\/s$/ })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })];
            case 7:
                _f.sent();
                _a = expect;
                return [4 /*yield*/, desk.findAll({ type: 'Svg' })];
            case 8:
                _a.apply(void 0, [(_f.sent()).find(function (d) { return String(d.props.alt).startsWith('Battery'); })]).toBeUndefined();
                _b = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: /%/ })];
            case 9:
                _b.apply(void 0, [_f.sent()]).toBeDefined();
                _c = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: /100%/ })];
            case 10:
                _c.apply(void 0, [_f.sent()]).toBeUndefined();
                return [4 /*yield*/, desk.unmount()];
            case 11:
                _f.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'terminal' }))];
            case 12:
                term = _f.sent();
                _d = expect;
                return [4 /*yield*/, term.find({ type: 'Text', text: /^mem/ })];
            case 13:
                _d.apply(void 0, [(_e = (_f.sent())) === null || _e === void 0 ? void 0 : _e.text]).not.toMatch(/bat|gpu/);
                return [4 /*yield*/, term.unmount()];
            case 14:
                _f.sent();
                return [2 /*return*/];
        }
    });
}); });
test('a pointer resting on a figure shows its card: who uses the most, the parts of a speed, the battery in full', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var n, extra, _a, clock, files, desk, cards, drawn, kids, find, textOf, parentOf, _i, _b, _c, key, parts, figure, card, _d, parts_1, part, chart, svg, lifted, inFlow;
    var _this = this;
    var _e, _f, _g, _h, _j, _k, _l, _m;
    return __generator(this, function (_o) {
        switch (_o.label) {
            case 0:
                n = 0;
                extra = "".concat(gpuAt(37), "\n\"In use system memory\"=1288490188\n").concat(batt('85%; discharging; 4:12 remaining'));
                _a = world(on, { usage: function () { return lookAt((n += 1), 1583261, extra); } }), clock = _a.clock, files = _a.files;
                // The disk's space as df gives it, in kilobytes: its size, what is used, what is left
                files.set('df', '/dev/disk3s5 971298980 879971536 39578536 96% /System/Volumes/Data\n');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _o.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))];
            case 2:
                _o.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 3:
                _o.sent();
                return [4 /*yield*/, clock.advance(6000)];
            case 4:
                _o.sent();
                return [4 /*yield*/, clock.advance(1000)
                    // A third look, so every figure has two to chart
                ];
            case 5:
                _o.sent();
                // A third look, so every figure has two to chart
                return [4 /*yield*/, clock.advance(6000)];
            case 6:
                // A third look, so every figure has two to chart
                _o.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 7:
                _o.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 8:
                desk = _o.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, desk.findAll({ type: 'Svg' })];
                            case 1: return [2 /*return*/, ((_a.sent()).some(function (d) { return /^Disk, last 10 minutes/.test(String(d.props.alt)); }) ? true : undefined)];
                        }
                    }); }); })];
            case 9:
                _o.sent();
                cards = {
                    memory: ['Memory', '29 of 64 GB', 'Claude and what it started', '3.3 GB', 'Using the most', 'Safari', '0.4 GB'],
                    cpu: ['Processor', '50% busy', 'Cores', '10', 'Claude and what it started', '20%', 'Using the most', 'Safari', '30%'],
                    gpu: ['Graphics processor', '37% busy', 'Graphics memory in use', '1.2 GB'],
                    battery: ['Battery', '85%', 'On battery · about 4h 12m left', 'Charge, last 10 minutes', 'up to 85%'],
                    disk: ['Disk, read and written', '63 MB/s', 'Disk space used', '889 of 926 GB', 'Disk space left', '38 GB'],
                    net: ['Network', '1 MB/s', 'Download', 'Upload'],
                };
                return [4 /*yield*/, desk.drawn()];
            case 10:
                drawn = _o.sent();
                kids = function (el) { var _a; return [el.children, (_a = el.props) === null || _a === void 0 ? void 0 : _a.children].flatMap(function (c) { return (Array.isArray(c) ? c : c && typeof c === 'object' ? [c] : []); }); };
                find = function (node, key) {
                    var _a;
                    if (!node || typeof node !== 'object')
                        return undefined;
                    if (Array.isArray(node))
                        return node.map(function (n) { return find(n, key); }).find(Boolean);
                    var el = node;
                    return ((_a = el.props) === null || _a === void 0 ? void 0 : _a.key) === key ? el : kids(el).map(function (k) { return find(k, key); }).find(Boolean);
                };
                textOf = function (node) { return (typeof node === 'string' ? [node] : !node || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(textOf) : kids(node).flatMap(textOf)); };
                parentOf = function (node, key) {
                    if (!node || typeof node !== 'object')
                        return undefined;
                    if (Array.isArray(node))
                        return node.map(function (n) { return parentOf(n, key); }).find(Boolean);
                    var el = node;
                    return kids(el).some(function (k) { var _a; return ((_a = k.props) === null || _a === void 0 ? void 0 : _a.key) === key; }) ? el : kids(el).map(function (k) { return parentOf(k, key); }).find(Boolean);
                };
                for (_i = 0, _b = Object.entries(cards); _i < _b.length; _i++) {
                    _c = _b[_i], key = _c[0], parts = _c[1];
                    figure = find(drawn, "usage-".concat(key));
                    // The figure lights its group and a faint fill under a resting pointer: a group member whose hover changes nothing is never wired
                    // to the pointer by the desktop app
                    expect((_e = figure === null || figure === void 0 ? void 0 : figure.hover) === null || _e === void 0 ? void 0 : _e.scope).toBe("usage-".concat(key));
                    expect(Object.keys((_f = figure === null || figure === void 0 ? void 0 : figure.hover) !== null && _f !== void 0 ? _f : {}).sort()).toEqual(['backgroundColor', 'scope']);
                    card = find(drawn, "usage-".concat(key, "-card"));
                    expect((_g = card === null || card === void 0 ? void 0 : card.props) === null || _g === void 0 ? void 0 : _g.display).toBeUndefined();
                    expect(card === null || card === void 0 ? void 0 : card.hover).toBeUndefined();
                    for (_d = 0, parts_1 = parts; _d < parts_1.length; _d++) {
                        part = parts_1[_d];
                        expect(textOf(card)).toContain(part);
                    }
                    chart = find(drawn, "usage-".concat(key, "-card-chart"));
                    svg = kids(chart !== null && chart !== void 0 ? chart : {}).find(function (k) { return k.type === 'Svg'; });
                    expect([key, String((_h = svg === null || svg === void 0 ? void 0 : svg.props) === null || _h === void 0 ? void 0 : _h.alt)]).toEqual([key, expect.stringMatching(/, last 10 minutes: up to \d/)]);
                    expect((_j = svg === null || svg === void 0 ? void 0 : svg.props) === null || _j === void 0 ? void 0 : _j.source).toMatch(/<path d="M[\d.]+ 30L/);
                    expect(textOf(chart)).toEqual(expect.arrayContaining([expect.stringMatching(/[Ll]ast 10 minutes$/), expect.stringMatching(/^up to \d/)]));
                    lifted = parentOf(drawn, "usage-".concat(key, "-card"));
                    expect((_k = lifted === null || lifted === void 0 ? void 0 : lifted.props) === null || _k === void 0 ? void 0 : _k.position).toBe('absolute');
                    expect((_l = lifted === null || lifted === void 0 ? void 0 : lifted.props) === null || _l === void 0 ? void 0 : _l.display).toBe('none');
                    expect((_m = lifted === null || lifted === void 0 ? void 0 : lifted.props) === null || _m === void 0 ? void 0 : _m.key).toBeUndefined();
                    expect(lifted === null || lifted === void 0 ? void 0 : lifted.hover).toEqual({ display: 'flex' });
                    expect(kids(figure !== null && figure !== void 0 ? figure : {})).toContain(lifted);
                }
                inFlow = function (node) { var _a; return !node || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(inFlow) : ((_a = node.props) === null || _a === void 0 ? void 0 : _a.position) === 'absolute' ? [] : __spreadArray([node], kids(node).flatMap(inFlow), true); };
                expect(inFlow(drawn).filter(function (k) { var _a, _b; return (_b = (_a = k.props) === null || _a === void 0 ? void 0 : _a.key) === null || _b === void 0 ? void 0 : _b.endsWith('-card'); })).toEqual([]);
                return [4 /*yield*/, desk.unmount()];
            case 11:
                _o.sent();
                return [2 /*return*/];
        }
    });
}); });
test('each drawing of the bar moves the figures past the places they had, so the app shows again no card the pointer has left', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var n, clock, desk, spacers, keyed, first, _a, _b, _c, _d, before, _e, other, _i, _f, _, was, _g, _h;
    var _this = this;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                n = 0;
                clock = world(on, { usage: function () { return lookAt((n += 1), 1583261, "".concat(gpuAt(37), "\n").concat(batt('85%; discharging; 4:12 remaining'))); } }).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _j.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))];
            case 2:
                _j.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 3:
                _j.sent();
                return [4 /*yield*/, clock.advance(6000)];
            case 4:
                _j.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 5:
                _j.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 6:
                desk = _j.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, desk.find({ type: 'Text', text: /^63 MB\/s$/ })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })
                    // The hidden keyed Boxes before the figures, there in every other drawing: more than the figures and their cards hold, so no
                    // figure's card takes a place a card had in the drawing before
                ];
            case 7:
                _j.sent();
                spacers = function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; var _c; return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            _b = (_a = JSON).stringify;
                            return [4 /*yield*/, desk.drawn()];
                        case 1: return [2 /*return*/, ((_c = _b.apply(_a, [_d.sent()]).match(/"key":"usage-spacer-\d+"/g)) !== null && _c !== void 0 ? _c : []).length];
                    }
                }); }); };
                keyed = function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; var _c; return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            _b = (_a = JSON).stringify;
                            return [4 /*yield*/, desk.drawn()];
                        case 1: return [2 /*return*/, ((_c = _b.apply(_a, [_d.sent()]).match(/"key":"usage-(?!spacer)[^"]*"/g)) !== null && _c !== void 0 ? _c : []).length];
                    }
                }); }); };
                return [4 /*yield*/, spacers()];
            case 8:
                first = _j.sent();
                _a = expect;
                return [4 /*yield*/, keyed()];
            case 9:
                _a.apply(void 0, [_j.sent()]).toBeLessThan(120);
                return [4 /*yield*/, clock.advance(6000)];
            case 10:
                _j.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 11:
                _j.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, spacers()];
                            case 1: return [2 /*return*/, ((_a.sent()) !== first ? true : undefined)];
                        }
                    }); }); })];
            case 12:
                _b.apply(void 0, [_j.sent()]).toBe(true);
                _c = expect;
                _d = [first];
                return [4 /*yield*/, spacers()];
            case 13:
                _c.apply(void 0, [_d.concat([_j.sent()]).sort(function (a, b) { return a - b; })]).toEqual([0, 120]);
                return [4 /*yield*/, spacers()];
            case 14:
                before = _j.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the ears' }))];
            case 15:
                _j.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, spacers()];
                            case 1: return [2 /*return*/, ((_a.sent()) !== before ? true : undefined)];
                        }
                    }); }); })];
            case 16:
                _e.apply(void 0, [_j.sent()]).toBe(true);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { requestId: 'another-window', surface: 'desktop' }))];
            case 17:
                other = _j.sent();
                _i = 0, _f = [1, 2, 3];
                _j.label = 18;
            case 18:
                if (!(_i < _f.length)) return [3 /*break*/, 24];
                _ = _f[_i];
                return [4 /*yield*/, spacers()];
            case 19:
                was = _j.sent();
                return [4 /*yield*/, other.redraw()];
            case 20:
                _j.sent();
                return [4 /*yield*/, desk.redraw()];
            case 21:
                _j.sent();
                _g = expect;
                _h = [was];
                return [4 /*yield*/, spacers()];
            case 22:
                _g.apply(void 0, [_h.concat([_j.sent()]).sort(function (a, b) { return a - b; })]).toEqual([0, 120]);
                _j.label = 23;
            case 23:
                _i++;
                return [3 /*break*/, 18];
            case 24: return [4 /*yield*/, other.unmount()];
            case 25:
                _j.sent();
                return [4 /*yield*/, desk.unmount()];
            case 26:
                _j.sent();
                return [2 /*return*/];
        }
    });
}); });
test('in a narrow terminal a figure that does not fit is left out whole, the network and the disk first, never the battery cut', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var n, clock, line, _a, _b, _c;
    var _this = this;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                n = 0;
                clock = world(on, { usage: function () { return lookAt((n += 1), 1583261, "".concat(gpuAt(37), "\n").concat(batt('85%; discharging; 4:12 remaining'))); } }).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))];
            case 2:
                _d.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 3:
                _d.sent();
                return [4 /*yield*/, clock.advance(6000)];
            case 4:
                _d.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 5:
                _d.sent();
                line = function (bodyColumns) { return __awaiter(_this, void 0, void 0, function () {
                    var term, text;
                    var _this = this;
                    var _a, _b;
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0: return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { props: __assign(__assign({}, BAND.props), { bodyColumns: bodyColumns }), surface: 'terminal' }))];
                            case 1:
                                term = _c.sent();
                                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                        switch (_a.label) {
                                            case 0: return [4 /*yield*/, term.find({ type: 'Text', text: /^mem/ })];
                                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                                        }
                                    }); }); })];
                            case 2:
                                _c.sent();
                                return [4 /*yield*/, term.find({ type: 'Text', text: /^mem/ })];
                            case 3:
                                text = (_b = (_a = (_c.sent())) === null || _a === void 0 ? void 0 : _a.text) !== null && _b !== void 0 ? _b : '';
                                return [4 /*yield*/, term.unmount()];
                            case 4:
                                _c.sent();
                                return [2 /*return*/, text];
                        }
                    });
                }); };
                // A phone's 50 columns: memory, the processor and the battery whole; a little more room, the graphics processor too
                _a = expect;
                return [4 /*yield*/, line(44)];
            case 6:
                // A phone's 50 columns: memory, the processor and the battery whole; a little more room, the graphics processor too
                _a.apply(void 0, [_d.sent()]).toMatch(/^mem[▰▱]{3} 29G cpu[▰▱]{3} 50% bat 85% 4h12m$/);
                _b = expect;
                return [4 /*yield*/, line(50)];
            case 7:
                _b.apply(void 0, [_d.sent()]).toMatch(/^mem[▰▱]{3} 29G cpu[▰▱]{3} 50% gpu[▰▱]{3} 37% bat 85% 4h12m$/);
                _c = expect;
                return [4 /*yield*/, line(80)];
            case 8:
                _c.apply(void 0, [_d.sent()]).toMatch(/bat 85% 4h12m disk 63M\/s net 1M\/s$/);
                return [2 /*return*/];
        }
    });
}); });
test('in a phone-narrow terminal the word for a charge the system calls full while it finishes is shown whole', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var n, clock, term, _a, desk, _b;
    var _this = this;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                n = 0;
                clock = world(on, { usage: function () { return lookAt((n += 1), 1583261, "".concat(gpuAt(37), "\n").concat(ac('100%; finishing charge; 0:00 remaining'))); } }).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _d.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))];
            case 2:
                _d.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 3:
                _d.sent();
                return [4 /*yield*/, clock.advance(6000)];
            case 4:
                _d.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 5:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { props: __assign(__assign({}, BAND.props), { bodyColumns: 44 }), surface: 'terminal' }))];
            case 6:
                term = _d.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, term.find({ type: 'Text', text: /^mem/ })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })];
            case 7:
                _d.sent();
                _a = expect;
                return [4 /*yield*/, term.find({ type: 'Text', text: /^mem/ })];
            case 8:
                _a.apply(void 0, [(_c = (_d.sent())) === null || _c === void 0 ? void 0 : _c.text]).toMatch(/^mem[▰▱]{3} 29G cpu[▰▱]{3} 50% bat 100% finishing$/);
                return [4 /*yield*/, term.unmount()
                    // and the line of more says what the system said, with no estimate it did not give
                ];
            case 9:
                _d.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 10:
                desk = _d.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, desk.find({ type: 'Text', text: /^63 MB\/s$/ })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })
                    // Its card says it in full
                ];
            case 11:
                _d.sent();
                // Its card says it in full
                _b = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: 'Finishing the charge · the system calls it full and still tops it up' })];
            case 12:
                // Its card says it in full
                _b.apply(void 0, [_d.sent()]).toBeDefined();
                return [4 /*yield*/, desk.unmount()];
            case 13:
                _d.sent();
                return [2 /*return*/];
        }
    });
}); });
test('the battery card says what goes into the battery from what the charger gives, says so plainly when it drains while charging, and what the Mac draws, the processors and graphics each, and Claude\'s part of each, with no paragraph under them', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var n, draining, power, clock, desk, _i, _a, text, _b, _c, _d, _e, text, _f, _g, _h, _j, _k, _l, _m, text, _o;
    var _this = this;
    var _p;
    return __generator(this, function (_q) {
        switch (_q.label) {
            case 0:
                n = 0;
                draining = false;
                power = function (k) {
                    return [
                        gpuAt(60),
                        ac('94%; charging; (no estimate)'),
                        '@@POWER@@',
                        '"Watts"=94',
                        '"SystemLoad"=80000',
                        '"SystemPowerIn"=88000',
                        '"Voltage" = 12000',
                        "\"InstantAmperage\" = ".concat(draining ? (Math.pow(2n, 64n) - 1000n).toString() : '5000'),
                        '@@GPUP@@',
                        "      \"AppUsage\" = ({\"API\"=\"Metal\",\"accumulatedGPUTime\"=".concat(k * 1e9, "})"),
                        '      "IOUserClientCreator" = "pid 852, Claude"',
                        "      \"AppUsage\" = ({\"API\"=\"Metal\",\"accumulatedGPUTime\"=".concat(k * 3e9, "})"),
                        '      "IOUserClientCreator" = "pid 700, Safari"',
                        '@@RU@@',
                        "1423 0 0 ".concat(k * 20e9),
                        "E ".concat(k * 40e9, " ").concat(k * 5e9),
                    ].join('\n');
                };
                clock = world(on, { usage: function () { return lookAt((n += 1), 1583261, power(n)); } }).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _q.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))];
            case 2:
                _q.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 3:
                _q.sent();
                return [4 /*yield*/, clock.advance(6000)];
            case 4:
                _q.sent();
                return [4 /*yield*/, clock.advance(1000)
                    // A third look, so the power has two to chart
                ];
            case 5:
                _q.sent();
                // A third look, so the power has two to chart
                return [4 /*yield*/, clock.advance(6000)];
            case 6:
                // A third look, so the power has two to chart
                _q.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 7:
                _q.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 8:
                desk = _q.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, desk.find({ type: 'Text', text: 'Power use, whole Mac' })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })];
            case 9:
                _q.sent();
                _i = 0, _a = ['Into the battery', '60 W', 'From the charger', '88 of 94 W', 'Power use, whole Mac', '28 W', 'Power use, processors', 'Claude, processors', 'Power use, graphics', 'Claude, graphics', /^about [\d.]+ W$/, 'Charging · the system is still working out the time to full'];
                _q.label = 10;
            case 10:
                if (!(_i < _a.length)) return [3 /*break*/, 13];
                text = _a[_i];
                _b = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: text })];
            case 11:
                _b.apply(void 0, [_q.sent()]).toBeDefined();
                _q.label = 12;
            case 12:
                _i++;
                return [3 /*break*/, 10];
            case 13:
                // The chart is the power the Mac draws over the last ten minutes, Claude's part in purple
                _c = expect;
                return [4 /*yield*/, desk.findAll({ type: 'Svg' })];
            case 14:
                // The chart is the power the Mac draws over the last ten minutes, Claude's part in purple
                _c.apply(void 0, [(_p = (_q.sent()).find(function (d) { return /^Power use, last 10 minutes: up to 28 W$/.test(String(d.props.alt)); })) === null || _p === void 0 ? void 0 : _p.props.source]).toContain('#8A63F0');
                draining = true;
                return [4 /*yield*/, clock.advance(6000)];
            case 15:
                _q.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 16:
                _q.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, desk.find({ type: 'Text', text: 'Out of the battery' })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                        }
                    }); }); })];
            case 17:
                _q.sent();
                _d = 0, _e = ['Charging, but the battery drains · the Mac uses more than the charger gives', '12 W', '100 W'];
                _q.label = 18;
            case 18:
                if (!(_d < _e.length)) return [3 /*break*/, 21];
                text = _e[_d];
                _f = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: text })];
            case 19:
                _f.apply(void 0, [_q.sent()]).toBeDefined();
                _q.label = 20;
            case 20:
                _d++;
                return [3 /*break*/, 18];
            case 21:
                _g = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: 'Into the battery' })];
            case 22:
                _g.apply(void 0, [_q.sent()]).toBeUndefined();
                _h = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: "Claude's processors draw" })];
            case 23:
                _h.apply(void 0, [_q.sent()]).toBeUndefined();
                // The cards are their rows alone: no paragraph under them on what the figures cover, and no line on what busy means
                _j = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: /^Claude: the app/ })];
            case 24:
                // The cards are their rows alone: no paragraph under them on what the figures cover, and no line on what busy means
                _j.apply(void 0, [_q.sent()]).toBeUndefined();
                _k = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: 'Time at work, at any speed' })];
            case 25:
                _k.apply(void 0, [_q.sent()]).toBeUndefined();
                _l = 0, _m = ['Power use', 'Safari', '45%', '15%'];
                _q.label = 26;
            case 26:
                if (!(_l < _m.length)) return [3 /*break*/, 29];
                text = _m[_l];
                _o = expect;
                return [4 /*yield*/, desk.find({ type: 'Text', text: text })];
            case 27:
                _o.apply(void 0, [_q.sent()]).toBeDefined();
                _q.label = 28;
            case 28:
                _l++;
                return [3 /*break*/, 26];
            case 29: return [4 /*yield*/, desk.unmount()];
            case 30:
                _q.sent();
                return [2 /*return*/];
        }
    });
}); });
test("a task's heavy command (its tests, a build, a browser it drives, a render) runs only in its turn, through the turn runner: sent any other way, a helper's as a task's, it is refused at once with how to send it, and its card says nothing of it; sent through the runner it runs, as does a light command; with the setting at Never every one runs at once (16 Nov: ten tasks drove headless browsers on one Mac at once; 4 Dec: three tasks' test runs at once had it at a load of 102)", SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var files, _i, _a, description, bash, shot, SEND, refused, turn, _b, _c, list, texts, _d, _e, _f, _g;
    var _this = this;
    var _h, _j, _k, _l, _m, _o;
    return __generator(this, function (_p) {
        switch (_p.label) {
            case 0:
                files = world(on).files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _p.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'shoot every page', wait: false, origin: composer })];
            case 2:
                _p.sent();
                _i = 0, _a = ['Shoot the pages', 'Test the cards'];
                _p.label = 3;
            case 3:
                if (!(_i < _a.length)) return [3 /*break*/, 6];
                description = _a[_i];
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: description, prompt: description }))];
            case 4:
                _p.sent();
                _p.label = 5;
            case 5:
                _i++;
                return [3 /*break*/, 3];
            case 6:
                bash = function (id, agentId, command) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: id, agentId: agentId, command: command, description: 'Take the page shots', run_in_background: true })];
                        case 1: return [2 /*return*/, (_a.sent()).deny];
                    }
                }); }); };
                shot = 'cd /w && npx playwright screenshot http://localhost:3000 a.png';
                SEND = /^Not run: a (browser run|test run|build) runs on this Mac only in its turn, a few heavy commands at a time across every task, .* Send the same command as `(\S*mods\/codopus\/bin\/turn) '<command>'` with `run_in_background: true`/;
                return [4 /*yield*/, bash('s1', 'a1', shot)];
            case 7:
                refused = _p.sent();
                expect(refused).toMatch(SEND);
                turn = (_j = (_h = SEND.exec(refused !== null && refused !== void 0 ? refused : '')) === null || _h === void 0 ? void 0 : _h[2]) !== null && _j !== void 0 ? _j : '';
                // A test run and a build are as heavy, and a helper's is refused as a task's is
                _b = expect;
                return [4 /*yield*/, bash('s2', 'a2', 'cd /w && npm test')];
            case 8:
                // A test run and a build are as heavy, and a helper's is refused as a task's is
                _b.apply(void 0, [(_l = (_k = (_p.sent())) === null || _k === void 0 ? void 0 : _k.match(SEND)) === null || _l === void 0 ? void 0 : _l[1]]).toBe('test run');
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Build the footer', prompt: 'footer', parentAgentId: 'a1' }))];
            case 9:
                _p.sent();
                _c = expect;
                return [4 /*yield*/, bash('s3', 'a3', 'npm run build')];
            case 10:
                _c.apply(void 0, [(_o = (_m = (_p.sent())) === null || _m === void 0 ? void 0 : _m.match(SEND)) === null || _o === void 0 ? void 0 : _o[1]]).toBe('build');
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 140 }), surface: 'terminal' }))];
            case 11:
                list = _p.sent();
                return [4 /*yield*/, list.findAll({ type: 'Text' })];
            case 12:
                texts = (_p.sent()).map(function (one) { return one.text; });
                return [4 /*yield*/, list.unmount()];
            case 13:
                _p.sent();
                expect(texts.filter(function (text) { return /Take the page shots|its turn|in line/.test(text); })).toEqual([]);
                // Sent through the turn runner it runs, and so does a command that is not heavy
                _d = expect;
                return [4 /*yield*/, bash('s4', 'a1', "".concat(turn, " '").concat(shot, "'"))];
            case 14:
                // Sent through the turn runner it runs, and so does a command that is not heavy
                _d.apply(void 0, [_p.sent()]).toBeUndefined();
                _e = expect;
                return [4 /*yield*/, bash('s5', 'a2', "cd /w && ".concat(turn, " npm test"))];
            case 15:
                _e.apply(void 0, [_p.sent()]).toBeUndefined();
                _f = expect;
                return [4 /*yield*/, bash('s6', 'a2', 'cd /w && git status')];
            case 16:
                _f.apply(void 0, [_p.sent()]).toBeUndefined();
                // With the setting at Never, a heavy command runs at once
                ownSet(files, 'config.json', JSON.stringify({ heavy: 'never' }));
                _g = expect;
                return [4 /*yield*/, bash('s7', 'a1', shot)];
            case 17:
                _g.apply(void 0, [_p.sent()]).toBeUndefined();
                return [2 /*return*/];
        }
    });
}); });
// 19 Nov: the person's Mac had under 1 GB free, with 205 copies Chrome made of itself as tasks drove it without a window
test("a disk nearly full says so at the top of the panel with Free up space and a notification once; under 5 GB a task's download, install, build or browser command is refused at once with why, and others run; a task never starts the person's own Chrome without a window", SLOW, function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, clock, files, own, notified, df, bash, pane, warning, _b, _c, _d, _e, _f, _g, FULL, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, COPIED, _x, _y, _z, _0, _1, _2, THEIRS, _3, _4, _5, _6, _7, _8;
    var _9;
    var _this = this;
    var _10, _11, _12, _13, _14, _15;
    return __generator(this, function (_16) {
        switch (_16.label) {
            case 0:
                _a = world(on), clock = _a.clock, files = _a.files, own = _a.own, notified = _a.notified;
                // (heavy commands run here without the turn runner: only the disk holds them)
                ownSet(files, 'config.json', JSON.stringify({ heavy: 'never' }));
                df = function (gb) { return files.set('df', "/dev/disk3s1s1 971350180 900000000 ".concat(Math.round(gb * 1024 * 1024), " 97% /System/Volumes/Data\n")); };
                df(80);
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _16.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'shoot every page', wait: false, origin: composer })];
            case 2:
                _16.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Shoot the pages', prompt: 'shoot' }))];
            case 3:
                _16.sent();
                bash = function (id, command, description) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: id, agentId: 'a1', command: command, description: description, run_in_background: true })];
                        case 1: return [2 /*return*/, (_a.sent()).deny];
                    }
                }); }); };
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                pane = _16.sent();
                warning = function () { return pane.find({ type: 'Text', text: /disk space left/ }); };
                // Plenty left: nothing is said, and every command runs
                return [4 /*yield*/, clock.advance(6000)];
            case 5:
                // Plenty left: nothing is said, and every command runs
                _16.sent();
                _b = expect;
                return [4 /*yield*/, warning()];
            case 6:
                _b.apply(void 0, [_16.sent()]).toBeUndefined();
                _c = expect;
                return [4 /*yield*/, bash('b1', 'cd /w && npm run build', 'Build the site')];
            case 7:
                _c.apply(void 0, [_16.sent()]).toBeUndefined();
                // Under 20 GB the panel says so, with its one press, and the person is told once
                df(12);
                return [4 /*yield*/, clock.advance(61000)];
            case 8:
                _16.sent();
                _d = expect;
                return [4 /*yield*/, until(warning)];
            case 9:
                _d.apply(void 0, [(_10 = (_16.sent())) === null || _10 === void 0 ? void 0 : _10.text]).toBe('Your Mac has 12 GB of disk space left. Free up space?');
                _e = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 10:
                _e.apply(void 0, [(_16.sent()).map(function (b) { return b.props.label; })]).toContain('Free up space');
                _f = expect;
                return [4 /*yield*/, bash('b2', 'curl -L -o /w/scans.zip https://example.com/scans.zip', 'Download the scans')];
            case 11:
                _f.apply(void 0, [_16.sent()]).toBeUndefined();
                // Under 5 GB a download, an install, a build and a browser command are refused, with why; a small command runs
                df(3.2);
                return [4 /*yield*/, clock.advance(31000)];
            case 12:
                _16.sent();
                _g = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0: return [4 /*yield*/, warning()];
                            case 1: return [2 /*return*/, (((_b = (_a = (_c.sent())) === null || _a === void 0 ? void 0 : _a.text) === null || _b === void 0 ? void 0 : _b.includes('3.2')) ? warning() : undefined)];
                        }
                    }); }); })];
            case 13:
                _g.apply(void 0, [(_11 = (_16.sent())) === null || _11 === void 0 ? void 0 : _11.text]).toBe('Your Mac has 3.2 GB of disk space left. Free up space?');
                FULL = function (what) { return new RegExp("^Not run: the Mac has 3\\.2 GB of disk space left, and \"".concat(what, "\" can fill it\\. .* once more than 5 GB is free\\.")); };
                _h = expect;
                return [4 /*yield*/, bash('b3', 'curl -L -o /w/scans.zip https://example.com/scans.zip', 'Download the scans')];
            case 14:
                _h.apply(void 0, [_16.sent()]).toMatch(FULL('Download the scans'));
                _j = expect;
                return [4 /*yield*/, bash('b4', 'cd /w && npm install', 'Install the packages')];
            case 15:
                _j.apply(void 0, [_16.sent()]).toMatch(FULL('Install the packages'));
                _k = expect;
                return [4 /*yield*/, bash('b5', 'cd /w && npm run build', 'Build the site')];
            case 16:
                _k.apply(void 0, [_16.sent()]).toMatch(FULL('Build the site'));
                _l = expect;
                return [4 /*yield*/, bash('b6', 'cd /w && npx playwright screenshot http://localhost:3000 a.png', 'Take the page shots')];
            case 17:
                _l.apply(void 0, [_16.sent()]).toMatch(FULL('Take the page shots'));
                _m = expect;
                return [4 /*yield*/, bash('b7', 'ls /w', 'List the site')];
            case 18:
                _m.apply(void 0, [_16.sent()]).toBeUndefined();
                expect(notified.filter(function (one) { return /disk space/.test(one); })).toEqual(['Your Mac is almost out of disk space | 12 GB left. Free up space from the Codopus panel.']);
                _p = (_o = pane).press;
                _9 = {};
                _q = String;
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 19: 
            // Free up space starts the tidy at once, with the caches, and says what it freed once its run ends
            return [4 /*yield*/, _p.apply(_o, [(_9.key = _q.apply(void 0, [(_12 = (_16.sent()).find(function (b) { return b.props.label === 'Free up space'; })) === null || _12 === void 0 ? void 0 : _12.key]), _9)])];
            case 20:
                // Free up space starts the tidy at once, with the caches, and says what it freed once its run ends
                _16.sent();
                expect(own.filter(function (one) { var _a; return String((_a = one[5]) !== null && _a !== void 0 ? _a : '').endsWith('/bin/tidy'); }).map(function (one) { return one.slice(6); })).toEqual([['--now', '--deep', MEMORY]]);
                _r = expect;
                return [4 /*yield*/, until(function () { return pane.find({ type: 'Text', text: 'Freeing up space' }); })];
            case 21:
                _r.apply(void 0, [(_13 = (_16.sent())) === null || _13 === void 0 ? void 0 : _13.text]).toBe('Freeing up space');
                // and names the person's own big new files, which it never removes
                files.set("".concat(MEMORY, "/tidy/last.json"), JSON.stringify({ at: clock.now(), freed: 9 * Math.pow(1024, 3), big: [{ path: '/Users/sam/Desktop/Screen Recording 2026-11-22 at 14.27.31.mov', bytes: 113 * Math.pow(1024, 3), at: clock.now() }, { path: '/Users/sam/Downloads/photo.zip', bytes: 17 * Math.pow(1024, 3), at: clock.now() }] }));
                df(12.2);
                return [4 /*yield*/, clock.advance(31000)];
            case 22:
                _16.sent();
                _s = expect;
                return [4 /*yield*/, until(function () { return pane.find({ type: 'Text', text: /^Freed/ }); })];
            case 23:
                _s.apply(void 0, [(_14 = (_16.sent())) === null || _14 === void 0 ? void 0 : _14.text]).toBe('Freed 9 GB');
                _t = expect;
                _u = String;
                return [4 /*yield*/, until(function () { return pane.find({ type: 'Markdown', text: /Your big new files/ }); })];
            case 24:
                _t.apply(void 0, [_u.apply(void 0, [(_15 = (_16.sent())) === null || _15 === void 0 ? void 0 : _15.props.text])]).toContain('Your big new files, which only you can delete: “Screen Recording 2026-11-22 at 14.27.31.mov” on your Desktop, 113 GB; “photo.zip” in your Downloads, 17 GB.');
                // With room again it goes, and nobody was told twice
                df(40);
                return [4 /*yield*/, clock.advance(31000)];
            case 25:
                _16.sent();
                _v = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, warning()];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 26:
                _v.apply(void 0, [_16.sent()]).toBe(true);
                _w = expect;
                return [4 /*yield*/, bash('b8', 'cd /w && npm run build', 'Build the site')];
            case 27:
                _w.apply(void 0, [_16.sent()]).toBeUndefined();
                expect(notified.filter(function (one) { return /disk space/.test(one); })).toHaveLength(1);
                COPIED = /^Not run: this starts your own Google Chrome app without a window\. Each start makes a copy of the whole app on the disk/;
                _x = expect;
                return [4 /*yield*/, bash('c1', '"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --screenshot=/w/a.png http://localhost:3000', 'Take a shot')];
            case 28:
                _x.apply(void 0, [_16.sent()]).toMatch(COPIED);
                _y = expect;
                return [4 /*yield*/, bash('c2', '/Applications/Google\\ Chrome.app/Contents/MacOS/Google\\ Chrome --headless --print-to-pdf=/w/a.pdf http://localhost:3000', 'Print the page')];
            case 29:
                _y.apply(void 0, [_16.sent()]).toMatch(COPIED);
                files.set('/w/shoot.mjs', "import puppeteer from 'puppeteer'\nconst b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })");
                _z = expect;
                return [4 /*yield*/, bash('c3', 'cd /w && node shoot.mjs', 'Take the shots')];
            case 30:
                _z.apply(void 0, [_16.sent()]).toMatch(COPIED);
                files.set('/w/shot.py', "from playwright.sync_api import sync_playwright\nb = p.chromium.launch(channel='chrome')");
                _0 = expect;
                return [4 /*yield*/, bash('c4', 'cd /w && python3 shot.py', 'Take the shots')];
            case 31:
                _0.apply(void 0, [_16.sent()]).toMatch(COPIED);
                // Playwright's own Chromium, and the person's Chrome opened with a window, run
                files.set('/w/own.mjs', "import { chromium } from 'playwright'\nconst b = await chromium.launch()");
                _1 = expect;
                return [4 /*yield*/, bash('c5', 'cd /w && node own.mjs', 'Take the shots')];
            case 32:
                _1.apply(void 0, [_16.sent()]).toBeUndefined();
                _2 = expect;
                return [4 /*yield*/, bash('c6', 'open -a "Google Chrome" http://localhost:3000', 'Open the site')];
            case 33:
                _2.apply(void 0, [_16.sent()]).toBeUndefined();
                THEIRS = /^Not run: this drives a browser on the person's own screen.*bin\/screen NAME start/;
                _3 = expect;
                return [4 /*yield*/, bash('c7', '"/Users/me/Library/Caches/ms-playwright/chromium-1200/chrome-mac/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing" --remote-debugging-port=9333 --user-data-dir=/w/p https://example.com/signup', 'Open the sign-up page')];
            case 34:
                _3.apply(void 0, [_16.sent()]).toMatch(THEIRS);
                _4 = expect;
                return [4 /*yield*/, bash('c8', 'open -na "Google Chrome" --args --remote-debugging-port=9333 https://example.com/signup', 'Open the sign-up page')];
            case 35:
                _4.apply(void 0, [_16.sent()]).toMatch(THEIRS);
                files.set('/w/sign.cjs', "const puppeteer = require('puppeteer')\nconst b = await puppeteer.launch({ headless: false })");
                _5 = expect;
                return [4 /*yield*/, bash('c9', 'cd /w && node sign.cjs', 'Fill in the sign-up form')];
            case 36:
                _5.apply(void 0, [_16.sent()]).toMatch(THEIRS);
                // and the person's own Chrome driven through Apple Events, in a command or in the script it runs (7 Dec: a sign-up clicked
                // through in the person's own Chrome window)
                _6 = expect;
                return [4 /*yield*/, bash('c11', "osascript -e 'tell application \"Google Chrome\" to execute active tab of front window javascript \"document.title\"'", 'Read the page')];
            case 37:
                // and the person's own Chrome driven through Apple Events, in a command or in the script it runs (7 Dec: a sign-up clicked
                // through in the person's own Chrome window)
                _6.apply(void 0, [_16.sent()]).toMatch(THEIRS);
                files.set('/w/chrome.py', 'import subprocess\nsubprocess.run(["osascript", "-e", \'tell application "Google Chrome" to execute active tab of front window javascript "1"\'])');
                _7 = expect;
                return [4 /*yield*/, bash('c12', 'cd /w && python3 chrome.py', 'Press Continue with Google')];
            case 38:
                _7.apply(void 0, [_16.sent()]).toMatch(THEIRS);
                _8 = expect;
                return [4 /*yield*/, bash('c10', '"/Applications/Chromium.app/Contents/MacOS/Chromium" --headless=new --remote-debugging-port=9222', 'Start the browser')];
            case 39:
                _8.apply(void 0, [_16.sent()]).toBeUndefined();
                return [2 /*return*/];
        }
    });
}); });
// Claude's commands as ps lists them beside the app, its engine and another app's, on a Mac of ten cores, with each process's threads
// ready to run (other: the other apps' and the system's, at full speed)
var paceList = function (rows, ready, other) {
    if (other === void 0) { other = 0; }
    return __spreadArray(__spreadArray(__spreadArray(__spreadArray(__spreadArray([
        '@@PACE@@ 1423',
        '@@CORES@@',
        '10',
        '@@PS@@',
        '  852     1   852 01:00:00  47 /Applications/Claude.app/Contents/MacOS/Claude',
        ' 1422   852   852 01:00:00  31 /Applications/Claude.app/Contents/Helpers/disclaimer',
        ' 1423  1422   852 01:00:00  31 /Users/sam/Library/Application Support/Claude/claude-code/2.1.328/x/claude.app/Contents/MacOS/claude',
        '  700     1   700 01:00:00  31 /Applications/Safari.app/Contents/MacOS/Safari'
    ], rows.map(function (r) { return "".concat(r.pid, " ").concat(r.ppid, " ").concat(r.ppid, " ").concat(r.age, " ").concat(r.pri, " ").concat(r.name); }), true), [
        '@@THREADS@@',
        'USER   PID   TT   %CPU STAT PRI     STIME     UTIME COMMAND',
        "sam   700   ??  99.0 S    31T   0:00.00   1:00.00 Safari"
    ], false), Array.from({ length: other }, function () { return '      700         99.0 R    31T   0:00.00   1:00.00 '; }), true), Object.entries(ready).flatMap(function (_a) {
        var pid = _a[0], n = _a[1];
        return __spreadArray(["sam ".concat(pid, " ?? 99.0 S 31T 0:00.00 1:00.00 python")], Array.from({ length: n }, function () { return "     ".concat(pid, "        99.0 R    31T   0:00.00   1:00.00 "); }), true);
    }), true), [
        '',
    ], false).join('\n');
};
test("Claude's commands take their turn on the processor: the oldest run at full speed while their ready threads fit in the cores left after the other apps' and two more, and in half the cores at most, the newest beyond wait in the Mac's background mode and come back as room comes, and nothing else is touched", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var shell, a, b, c, rows, ready, set, clock, s, s;
    var _this = this;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                shell = { pid: 5000, ppid: 1423, age: '10:00', pri: 31, name: '/bin/zsh' };
                a = { pid: 5001, ppid: 5000, age: '10:00', pri: 31, name: '/usr/bin/python3' };
                b = { pid: 5002, ppid: 5000, age: '01:00', pri: 31, name: '/usr/bin/python3' };
                c = { pid: 5003, ppid: 1423, age: '00:30', pri: 31, name: 'node' };
                rows = [shell, a, b, c];
                ready = { 5001: 4, 5002: 4, 5003: 1 };
                set = [];
                clock = world(on, { pace: function (argv) { var _a, _b, _c; return (((_a = argv[1]) === null || _a === void 0 ? void 0 : _a.startsWith('echo "@@PACE@@')) ? paceList(rows, ready, 2) : (set.push([(_b = argv[3]) !== null && _b !== void 0 ? _b : '', (_c = argv[4]) !== null && _c !== void 0 ? _c : '']), '')); } }).clock;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _a.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))];
            case 2:
                _a.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 3:
                _a.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, (set.length ? true : undefined)];
                    }); }); })
                    // Ten cores, less two and Safari's two, leave 6, and half of them is 5: 4 ready threads, then 4 more would pass the 5, so the second
                    // waits; the third's 1 fits.
                    // Never the app, an engine or Safari, and never a shell with nothing ready
                ];
            case 4:
                _a.sent();
                // Ten cores, less two and Safari's two, leave 6, and half of them is 5: 4 ready threads, then 4 more would pass the 5, so the second
                // waits; the third's 1 fits.
                // Never the app, an engine or Safari, and never a shell with nothing ready
                expect(set[0]).toEqual(['5002', '']);
                // The first leaves, and the one waiting in the background mode comes back to full speed
                rows = [shell, __assign(__assign({}, b), { pri: 4 }), c];
                ready = { 5002: 4, 5003: 1 };
                s = 0;
                _a.label = 5;
            case 5:
                if (!(s < 6)) return [3 /*break*/, 8];
                return [4 /*yield*/, clock.advance(1000)];
            case 6:
                _a.sent();
                _a.label = 7;
            case 7:
                s++;
                return [3 /*break*/, 5];
            case 8: return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    return [2 /*return*/, (set.length > 1 ? true : undefined)];
                }); }); })];
            case 9:
                _a.sent();
                expect(set[1]).toEqual(['', '5002']);
                // Out of it, and nothing changes after, so nothing is set again
                rows = [shell, b, c];
                s = 0;
                _a.label = 10;
            case 10:
                if (!(s < 6)) return [3 /*break*/, 13];
                return [4 /*yield*/, clock.advance(1000)];
            case 11:
                _a.sent();
                _a.label = 12;
            case 12:
                s++;
                return [3 /*break*/, 10];
            case 13:
                expect(set.length).toBe(2);
                return [2 /*return*/];
        }
    });
}); });
test("with no work at work, the Mac is looked at only while commands are still waiting in the background mode, so none is left there once the work is over", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var looks, set, waiting, _a, clock, files, s, s, seen, s;
    var _this = this;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                looks = 0;
                set = [];
                waiting = { pid: 5002, ppid: 1423, age: '01:00', pri: 4, name: '/usr/bin/python3' };
                _a = world(on, {
                    env: { TMPDIR: '/t' },
                    pace: function (argv) { var _a, _b, _c; return (((_a = argv[1]) === null || _a === void 0 ? void 0 : _a.startsWith('echo "@@PACE@@')) ? ((looks += 1), paceList([waiting], { 5002: 0 })) : (set.push([(_b = argv[3]) !== null && _b !== void 0 ? _b : '', (_c = argv[4]) !== null && _c !== void 0 ? _c : '']), '')); },
                }), clock = _a.clock, files = _a.files;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _b.sent();
                s = 0;
                _b.label = 2;
            case 2:
                if (!(s < 6)) return [3 /*break*/, 5];
                return [4 /*yield*/, clock.advance(1000)];
            case 3:
                _b.sent();
                _b.label = 4;
            case 4:
                s++;
                return [3 /*break*/, 2];
            case 5:
                expect(looks).toBe(0);
                files.set('/t/codopus-pace.json', JSON.stringify({ at: 0, held: 1 }));
                s = 0;
                _b.label = 6;
            case 6:
                if (!(s < 6)) return [3 /*break*/, 9];
                return [4 /*yield*/, clock.advance(1000)];
            case 7:
                _b.sent();
                _b.label = 8;
            case 8:
                s++;
                return [3 /*break*/, 6];
            case 9: return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    return [2 /*return*/, (set.length ? true : undefined)];
                }); }); })];
            case 10:
                _b.sent();
                expect(set[0]).toEqual(['', '5002']);
                seen = looks;
                s = 0;
                _b.label = 11;
            case 11:
                if (!(s < 12)) return [3 /*break*/, 14];
                return [4 /*yield*/, clock.advance(1000)];
            case 12:
                _b.sent();
                _b.label = 13;
            case 13:
                s++;
                return [3 /*break*/, 11];
            case 14:
                expect(looks).toBe(seen);
                return [2 /*return*/];
        }
    });
}); });
// A Windows PC's look as its PowerShell writes it, t seconds in: the engine under the app, a command it started, another app,
// Windows' own idle time (never work), the disk's and the ports' running totals, a virtual port, and a battery charging
var windowsLook = function (t) {
    return [
        '@@SELF@@ 5000',
        '@@SYS@@',
        "".concat(16 * 1024 * 1024, " ").concat(4 * 1024 * 1024, " 8"),
        '@@PS@@',
        "0 0 8192 ".concat(Math.round((1000 + t * 4) * 1e7), " System Idle Process"),
        "4000 900 900000000 ".concat(Math.round((10 + t * 0.5) * 1e7), " Claude.exe"),
        "5000 4000 1500000000 ".concat(60 * 1e7, " claude.exe"),
        "6000 5000 600000000 ".concat(Math.round((20 + t * 1.5) * 1e7), " node.exe"),
        "7000 900 2000000000 ".concat(Math.round((30 + t * 2) * 1e7), " chrome.exe"),
        '@@DISK@@',
        "0 C:\t".concat(Math.round(1e9 + t * 20e6)),
        '@@NET@@',
        "Intel[R] Wi-Fi 6 AX201 160MHz\t".concat(Math.round(t * 2e6), "\t").concat(Math.round(t * 1e6)),
        "vEthernet (WSL)\t".concat(Math.round(t * 90e6), "\t").concat(Math.round(t * 90e6)),
        '@@BATT@@',
        '62 6 71582788',
        '',
    ].join('\r\n');
};
test('on a Windows PC the line above the prompt reads one PowerShell look, three times less often: memory, the processor, the disk, the network and the battery, Claude its app and engine with what they started; no commands are paced', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var n, at, pc, _a, clock, windowsRuns, desk, drawings, alt;
    var _this = this;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                n = 0;
                at = function () { return 0; };
                pc = windowsPC(on, function (run) { return (run.argv.join(' ').includes("'@@SELF@@ '") ? ((n += 1), windowsLook(at())) : undefined); });
                _a = world(pc.on, { windows: true }), clock = _a.clock, windowsRuns = _a.windowsRuns;
                at = function () { return (clock.now() - 1700000000000) / 1000; };
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _b.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { prompt: 'fix the nose' }))];
            case 2:
                _b.sent();
                return [4 /*yield*/, clock.advance(1000)
                    // Six seconds on is too soon for another look; fifteen give the second, and the speeds
                ];
            case 3:
                _b.sent();
                // Six seconds on is too soon for another look; fifteen give the second, and the speeds
                return [4 /*yield*/, clock.advance(6000)];
            case 4:
                // Six seconds on is too soon for another look; fifteen give the second, and the speeds
                _b.sent();
                expect(n).toBe(1);
                return [4 /*yield*/, clock.advance(9000)];
            case 5:
                _b.sent();
                return [4 /*yield*/, clock.advance(1000)];
            case 6:
                _b.sent();
                expect(n).toBe(2);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, BAND), { surface: 'desktop' }))];
            case 7:
                desk = _b.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () {
                        var all;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, desk.findAll({ type: 'Svg' })];
                                case 1:
                                    all = _a.sent();
                                    return [2 /*return*/, all.some(function (d) { return String(d.props.alt).startsWith('Processor'); }) ? all : undefined];
                            }
                        });
                    }); })];
            case 8:
                drawings = _b.sent();
                alt = function (what) { var _a; return (_a = drawings === null || drawings === void 0 ? void 0 : drawings.find(function (d) { return String(d.props.alt).startsWith(what); })) === null || _a === void 0 ? void 0 : _a.props.alt; };
                // 12 of 16 GB in use, 2.8 of it Claude's (the app, its engine and the node it started, never Chrome); 4 of the 8 cores at work,
                // 2 of them Claude's; the disk and the machine's own port, never the virtual one
                expect(alt('Memory')).toBe('Memory: 12 of 16 GB in use, 2.8 GB by Claude and what it started');
                expect(alt('Processor')).toBe('Processor: 50% busy, 25% by Claude and what it started');
                expect(alt('Disk')).toBe('Disk: 20 MB/s read and written');
                expect(alt('Network')).toBe('Network: 3 MB/s downloaded and uploaded');
                expect(alt('Battery')).toBe('Battery: 62%, charging');
                return [4 /*yield*/, desk.unmount()
                    // Nothing is asked of Git's ps or a taskpolicy, which see no Windows program
                ];
            case 9:
                _b.sent();
                // Nothing is asked of Git's ps or a taskpolicy, which see no Windows program
                expect(windowsRuns.filter(function (argv) { return argv.join(' ').includes('@@PACE@@') || argv.join(' ').includes('taskpolicy') || argv.join(' ').includes('vm_stat'); })).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
test("on a Windows PC a disk nearly full says so at the top of the panel and once in a notification, with nothing to press, as nothing there can tell what is safe to remove; under 5 GB a task's download is refused", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, clock, files, notified, windowsRuns, pane, _b, _c, deny;
    var _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                _a = world(on, { windows: true }), clock = _a.clock, files = _a.files, notified = _a.notified, windowsRuns = _a.windowsRuns;
                files.set('df', "C:/Program Files/Git 971350180 900000000 ".concat(12 * 1024 * 1024, " 97% /\n"));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _e.sent();
                return [4 /*yield*/, $.prompt.submit({ text: 'shoot every page', wait: false, origin: composer })];
            case 2:
                _e.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Shoot the pages', prompt: 'shoot' }))];
            case 3:
                _e.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { surface: 'desktop' }))];
            case 4:
                pane = _e.sent();
                return [4 /*yield*/, clock.advance(31000)];
            case 5:
                _e.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return pane.find({ type: 'Text', text: /disk space left/ }); })];
            case 6:
                _b.apply(void 0, [(_d = (_e.sent())) === null || _d === void 0 ? void 0 : _d.text]).toBe('Your PC has 12 GB of disk space left.');
                _c = expect;
                return [4 /*yield*/, pane.findAll({ type: 'Button' })];
            case 7:
                _c.apply(void 0, [(_e.sent()).map(function (b) { return b.props.label; })]).not.toContain('Free up space');
                expect(notified.filter(function (one) { return /disk space/.test(one); })).toEqual(['Your PC is almost out of disk space | 12 GB left.']);
                files.set('df', "C:/Program Files/Git 971350180 900000000 ".concat(Math.round(3.2 * 1024 * 1024), " 97% /\n"));
                return [4 /*yield*/, clock.advance(31000)];
            case 8:
                _e.sent();
                return [4 /*yield*/, $.tool.call({ tool: 'Bash', tool_use_id: 'b1', agentId: 'a1', command: 'curl -L -o C:/w/scans.zip https://example.com/scans.zip', description: 'Download the scans', run_in_background: true })];
            case 9:
                deny = (_e.sent()).deny;
                expect(deny).toMatch(/^Not run: the PC has 3\.2 GB of disk space left, and "Download the scans" can fill it\. .* once more than 5 GB is free\.$/);
                // and the tidy of what tasks left is never started, two minutes on or later
                return [4 /*yield*/, clock.advance(10 * 60000)];
            case 10:
                // and the tidy of what tasks left is never started, two minutes on or later
                _e.sent();
                expect(windowsRuns.filter(function (argv) { return argv.join(' ').includes('/bin/tidy'); })).toEqual([]);
                return [4 /*yield*/, pane.unmount()];
            case 11:
                _e.sent();
                return [2 /*return*/];
        }
    });
}); });
