// Claude's commands take their turn on the processor, so the person always has cores of their own (hooks/pace.ts says how and why).
// One chat looks for every chat on the Mac every few seconds (half as often on battery), through a small shared file as the usage line does: while any of this
// chat's work runs, and while the last look left commands waiting, so none is left in the background mode once the work is over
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
// When this chat last tried, and whether it is at it now
var pacedAt = 0;
var isPacing = false;
var paceFile = '';
// The cores, once a look has told them: they never change
var paceCores = 0;
var pacePathOf = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var tmp, _a, _b, _c, _d;
    var _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                if (paceFile)
                    return [2 /*return*/, paceFile
                        // (on Windows the person's own temporary folder, TEMP, in their profile)
                    ];
                _a = slashed;
                if (!isWindows) return [3 /*break*/, 2];
                return [4 /*yield*/, $.env.get('TEMP')];
            case 1:
                _b = _f.sent();
                return [3 /*break*/, 4];
            case 2: return [4 /*yield*/, $.env.get('TMPDIR')];
            case 3:
                _b = _f.sent();
                _f.label = 4;
            case 4:
                tmp = _a.apply(void 0, [(_e = (_b)) !== null && _e !== void 0 ? _e : '']).replace(/\/+$/, '');
                _c = "".concat;
                _d = tmp;
                if (_d) return [3 /*break*/, 6];
                return [4 /*yield*/, homeFolder($)];
            case 5:
                _d = (_f.sent());
                _f.label = 6;
            case 6:
                paceFile = _c.apply("", [_d || '', "/codopus-pace.json"]);
                return [2 /*return*/, paceFile];
        }
    });
}); };
// What the last look on the Mac left: when, how many commands it left waiting, and how many other threads were ready at full speed
var pacedOf = function (text) {
    try {
        var v = JSON.parse(text || '{}');
        return __assign({ at: Number(v.at) || 0, held: Number(v.held) || 0 }, (typeof v.others === 'number' ? { others: v.others } : {}));
    }
    catch (_a) {
        return { at: 0, held: 0 };
    }
};
// A look when one is due: the processes and their threads, then the background mode put on or taken off only where it changes
// (only on a Mac, whose taskpolicy puts a process in the background mode: Linux and Windows have none to put it in)
var paceWork = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, now, every, path, last, _a, isWorking, run, text, look, isThreads, _b, _c, _d, paced;
    var _this = this;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                ranFrom = runFrom();
                _e.label = 1;
            case 1:
                _e.trys.push([1, , 20, 21]);
                if (isLinux || isWindows || isPacing)
                    return [2 /*return*/];
                return [4 /*yield*/, nowOf($)];
            case 2:
                now = _e.sent();
                every = PACE_EVERY * (isOnBattery ? 2 : 1);
                if (now >= pacedAt && now - pacedAt < every - 500)
                    return [2 /*return*/];
                return [4 /*yield*/, pacePathOf($)];
            case 3:
                path = _e.sent();
                _a = pacedOf;
                return [4 /*yield*/, $.fs.read(path).catch(function () { return ''; })];
            case 4:
                last = _a.apply(void 0, [_e.sent()]);
                return [4 /*yield*/, ownCards($)];
            case 5:
                isWorking = (_e.sent()).some(function (one) { return !one.parentId && one.status === 'working'; });
                if ((!isWorking && !last.held) || (now >= last.at && now - last.at < every - 500))
                    return [2 /*return*/];
                isPacing = true;
                pacedAt = now;
                _e.label = 6;
            case 6:
                _e.trys.push([6, , 18, 19]);
                return [4 /*yield*/, $.fs.write(path, JSON.stringify(__assign(__assign({}, last), { at: now }))).catch(function () { return undefined; })];
            case 7:
                _e.sent();
                run = function (script) { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, runOn($, ['sh', '-c', script, 'pace', paceCores ? String(paceCores) : ''], { timeoutMs: 5000 }).catch(function () { return undefined; })];
                        case 1: return [2 /*return*/, (_b = (_a = (_c.sent())) === null || _a === void 0 ? void 0 : _a.stdout) !== null && _b !== void 0 ? _b : ''];
                    }
                }); }); };
                return [4 /*yield*/, run(PACE_LOOK)];
            case 8:
                text = _e.sent();
                look = paceLookOf(text);
                paceCores = look.cores || paceCores;
                if (!look.procs.length || !paceCores)
                    return [2 /*return*/];
                isThreads = text.includes('@@THREADS@@') || paceNeedsThreads(look);
                if (!(isThreads && !text.includes('@@THREADS@@'))) return [3 /*break*/, 10];
                _b = paceLookOf;
                _c = text;
                _d = "\n".concat;
                return [4 /*yield*/, run(PACE_THREADS)];
            case 9:
                look = _b.apply(void 0, [(text = _c + _d.apply("\n", [_e.sent()]))]);
                _e.label = 10;
            case 10:
                look.cores = paceCores;
                paced = paceOf(look, isThreads && now - last.at < 30000 ? last.others : undefined, isOnBattery);
                if (!(paced.lower.length || paced.lift.length)) return [3 /*break*/, 12];
                return [4 /*yield*/, runOn($, ['sh', '-c', PACE_SET, 'pace', paced.lower.join(' '), paced.lift.join(' ')], { timeoutMs: 10000 })];
            case 11:
                _e.sent();
                _e.label = 12;
            case 12: return [4 /*yield*/, $.fs.write(path, JSON.stringify(__assign({ at: now, held: paced.held }, (isThreads ? { others: paced.others } : {})))).catch(function () { return undefined; })];
            case 13:
                _e.sent();
                if (!(paced.held && !last.held)) return [3 /*break*/, 15];
                return [4 /*yield*/, log($, "".concat(paced.held, " of Claude's commands wait their turn in the background, so ").concat(look.cores - paced.room, " cores stay free for everything else"))];
            case 14:
                _e.sent();
                _e.label = 15;
            case 15:
                if (!(!paced.held && last.held)) return [3 /*break*/, 17];
                return [4 /*yield*/, log($, "every one of Claude's commands runs at full speed again")];
            case 16:
                _e.sent();
                _e.label = 17;
            case 17: return [3 /*break*/, 19];
            case 18:
                isPacing = false;
                return [7 /*endfinally*/];
            case 19: return [3 /*break*/, 21];
            case 20:
                runTo('paceWork', ranFrom);
                return [7 /*endfinally*/];
            case 21: return [2 /*return*/];
        }
    });
}); };
