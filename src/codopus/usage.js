// How Claude uses this computer, for the line above the prompt: looked at every few seconds while work runs, shared by every chat
// through one small file, so a computer with many chats open still looks once. The measuring and the drawings are in hooks/usage.ts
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
var usageKept;
var usageBusy = false;
// When this chat last tried a look, whether or not it gave figures: a look that fails waits as long as one that works
var usageTriedAt = 0;
// When this chat last asked top, whether or not the look came back: top costs half a second of the processor
var usageTopTriedAt = 0;
var usageFile = '';
// The shared file, in the person's own temporary folder (on Linux, their cache folder: /tmp is everyone's)
var usagePathOf = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var tmp, _a, _b, _c, home;
    var _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                if (usageFile)
                    return [2 /*return*/, usageFile
                        // (on Windows the person's own temporary folder, TEMP, in their profile)
                    ];
                if (!isLinux) return [3 /*break*/, 1];
                _a = '';
                return [3 /*break*/, 6];
            case 1:
                _b = slashed;
                if (!isWindows) return [3 /*break*/, 3];
                return [4 /*yield*/, $.env.get('TEMP')];
            case 2:
                _c = _f.sent();
                return [3 /*break*/, 5];
            case 3: return [4 /*yield*/, $.env.get('TMPDIR')];
            case 4:
                _c = _f.sent();
                _f.label = 5;
            case 5:
                _a = _b.apply(void 0, [(_d = (_c)) !== null && _d !== void 0 ? _d : '']).replace(/\/+$/, '');
                _f.label = 6;
            case 6:
                tmp = _a;
                return [4 /*yield*/, homeFolder($)];
            case 7:
                home = (_e = (_f.sent())) !== null && _e !== void 0 ? _e : '';
                usageFile = tmp ? "".concat(tmp, "/codopus-usage.json") : "".concat(home, "/.cache/codopus-usage.json");
                return [2 /*return*/, usageFile];
        }
    });
}); };
// How often it looks: less often on battery, as the look itself costs the processor, and on Windows a third as often, as its look is
// a PowerShell, which costs far more than ps (on battery there too, at the battery's own pace when that is slower)
var usageEvery = function () { return Math.max(isOnBattery ? USAGE_BATTERY_EVERY : USAGE_EVERY, isWindows ? USAGE_EVERY * 3 : 0); };
// One look when the last is due: a fresh one another chat left is taken as it is, and a chat that is looking says so first in a
// small file beside it, so chats that fall due together look once
// How often a look is whole: the others leave out what only the figures' cards show or what moves slowly (usageMac)
var USAGE_MORE = 15000;
var USAGE_MORE_BATTERY = 60000;
var lookUsage = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, now_1, every_1, isFresh, path, shared, _a, taking, _b, base, topAt, isTop, moreAt, isMore, sys, r, kept;
    var _c, _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                ranFrom = runFrom();
                _f.label = 1;
            case 1:
                _f.trys.push([1, , 15, 16]);
                return [4 /*yield*/, nowOf($)];
            case 2:
                now_1 = _f.sent();
                every_1 = usageEvery();
                isFresh = function (at) { return now_1 >= at && now_1 - at < every_1 - 500; };
                if (usageBusy || isFresh(usageTriedAt) || (usageKept && isFresh(usageKept.at)))
                    return [2 /*return*/];
                usageBusy = true;
                usageTriedAt = now_1;
                _f.label = 3;
            case 3:
                _f.trys.push([3, , 13, 14]);
                return [4 /*yield*/, usagePathOf($)];
            case 4:
                path = _f.sent();
                _a = keptOf;
                return [4 /*yield*/, $.fs.read(path).catch(function () { return ''; })];
            case 5:
                shared = _a.apply(void 0, [_f.sent()]);
                if (!(shared && isFresh(shared.at))) return [3 /*break*/, 7];
                return [4 /*yield*/, keepUsage($, shared)];
            case 6: return [2 /*return*/, void (_f.sent())];
            case 7:
                _b = Number;
                return [4 /*yield*/, $.fs.read("".concat(path, ".taking")).catch(function () { return '0'; })];
            case 8:
                taking = _b.apply(void 0, [_f.sent()]);
                if (taking && now_1 >= taking && now_1 - taking < every_1 / 2)
                    return [2 /*return*/];
                return [4 /*yield*/, $.fs.write("".concat(path, ".taking"), String(now_1)).catch(function () { return undefined; })];
            case 9:
                _f.sent();
                base = shared && shared.at <= now_1 && (!usageKept || shared.at > usageKept.at) ? shared : usageKept;
                topAt = Math.max((_c = base === null || base === void 0 ? void 0 : base.topAt) !== null && _c !== void 0 ? _c : 0, usageTopTriedAt);
                isTop = !isLinux && !isWindows && (!topAt || now_1 < topAt || now_1 - topAt >= (isOnBattery ? FOOTPRINT_BATTERY_EVERY : FOOTPRINT_EVERY));
                if (isTop)
                    usageTopTriedAt = now_1;
                moreAt = (_e = (_d = base === null || base === void 0 ? void 0 : base.raw.slowAt) !== null && _d !== void 0 ? _d : base === null || base === void 0 ? void 0 : base.at) !== null && _e !== void 0 ? _e : 0;
                isMore = !moreAt || now_1 < moreAt || now_1 - moreAt >= (isOnBattery ? USAGE_MORE_BATTERY : USAGE_MORE) - 500;
                sys = base ? "".concat(base.raw.memTotal, " ").concat(base.raw.ncpu) : '';
                return [4 /*yield*/, runOn($, isWindows ? __spreadArray(__spreadArray([], POWERSHELL, true), [USAGE_WINDOWS], false) : ['sh', '-c', isLinux ? USAGE_LINUX : usageMac(isTop, isMore, /^[1-9]\d* [1-9]\d*$/.test(sys) ? sys : '')], { timeoutMs: isWindows ? 15000 : 5000 }).catch(function () { return undefined; })];
            case 10:
                r = _f.sent();
                kept = (r === null || r === void 0 ? void 0 : r.stdout) ? nextKept(base, r.stdout, now_1, isLinux, isTop, isWindows) : undefined;
                if (!kept)
                    return [2 /*return*/];
                return [4 /*yield*/, keepUsage($, kept)];
            case 11:
                _f.sent();
                return [4 /*yield*/, $.fs.write(path, JSON.stringify(kept)).catch(function () { return undefined; })];
            case 12:
                _f.sent();
                return [3 /*break*/, 14];
            case 13:
                usageBusy = false;
                return [7 /*endfinally*/];
            case 14: return [3 /*break*/, 16];
            case 15:
                runTo('lookUsage', ranFrom);
                return [7 /*endfinally*/];
            case 16: return [2 /*return*/];
        }
    });
}); };
// New figures are kept, and the band that shows them redraws only when its line would read or draw differently (the figures as
// it rounds them, the meters as it draws them), or after a pause in the looks, when it had let its figures go
var usageShown = '';
var keepUsage = function ($, kept) { return __awaiter(_this, void 0, void 0, function () {
    var was, sign;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                was = usageKept;
                usageKept = kept;
                if (kept.at === (was === null || was === void 0 ? void 0 : was.at))
                    return [2 /*return*/];
                sign = usageSign(kept.figures);
                if (sign === usageShown && was && kept.at - was.at < usageEvery() * 6)
                    return [2 /*return*/];
                usageShown = sign;
                return [4 /*yield*/, update($, figuresAt, function () { return kept.at; })];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// The figures to show, when a look has been had lately
var usageNow = function (now) { return (usageKept && now - usageKept.at < usageEvery() * 6 ? usageKept.figures : undefined); };
// The looks of the last minutes for the cards' charts, ending at the newest look, so a drawing between looks draws the same charts
var usageHistory = function () { var _a, _b; return ({ points: (_a = usageKept === null || usageKept === void 0 ? void 0 : usageKept.history) !== null && _a !== void 0 ? _a : [], at: (_b = usageKept === null || usageKept === void 0 ? void 0 : usageKept.at) !== null && _b !== void 0 ? _b : 0 }); };
// What this computer is called in a line about it: the Mac, the PC, the machine
var machineWord = function () { return thisMac().replace(/^this /, ''); };
