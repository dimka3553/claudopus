// A task's own screen (bin/screen, hooks/screen.ts): the person's window onto it, and its end with its task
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
// View screen, on the card or on a question: the runner opens the window, with the person's hands on it for a question's
// (`one`: the card with the question the press was on, which their hand back answers)
var viewScreen = function ($_1, one_1) {
    var args_1 = [];
    for (var _i = 2; _i < arguments.length; _i++) {
        args_1[_i - 2] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, one_1], args_1, true), void 0, function ($, one, isTheirs) {
        var name, r;
        if (isTheirs === void 0) { isTheirs = false; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    name = screenOf(one);
                    if (!name)
                        return [2 /*return*/];
                    return [4 /*yield*/, runOn($, screenView("".concat(pluginRoot($), "/bin/screen"), name, titleOf(one), isTheirs), { timeoutMs: 30000 })];
                case 1:
                    r = _a.sent();
                    if (!(r.exitCode !== 0)) return [3 /*break*/, 3];
                    return [4 /*yield*/, log($, "screen not shown: ".concat(cut(r.stderr || r.stdout, 200)))];
                case 2: return [2 /*return*/, void (_a.sent())];
                case 3:
                    if (!(isTheirs && one.ask)) return [3 /*break*/, 5];
                    return [4 /*yield*/, screenHandedBack($, one, one.ask, name)];
                case 4:
                    _a.sent();
                    _a.label = 5;
                case 5: return [2 /*return*/];
            }
        });
    });
};
// Their hand back answers the question it was opened for (7 Dec: "as soon as I sign in and hand back, it should already know")
var screenWaits = new Set();
var screenHandedBack = function ($, one, ask, name) { return __awaiter(_this, void 0, void 0, function () {
    var n, at, r, card;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (screenWaits.has(name))
                    return [2 /*return*/];
                screenWaits.add(name);
                _a.label = 1;
            case 1:
                _a.trys.push([1, , 9, 10]);
                n = 0;
                _a.label = 2;
            case 2:
                if (!(n < SCREEN_WAITS)) return [3 /*break*/, 8];
                at = Date.now();
                return [4 /*yield*/, runOn($, screenWait("".concat(pluginRoot($), "/bin/screen"), name), { timeoutMs: SCREEN_WAIT_MS }).catch(function () { return undefined; })];
            case 3:
                r = _a.sent();
                return [4 /*yield*/, read($, todos)];
            case 4:
                card = (_a.sent()).find(function (other) { return other.id === one.id; });
                if (!card || !hasAsk(card, ask))
                    return [2 /*return*/];
                if (!((r === null || r === void 0 ? void 0 : r.exitCode) === 0)) return [3 /*break*/, 6];
                return [4 /*yield*/, answerAsk($, askView(card, ask), HANDED_BACK)];
            case 5: return [2 /*return*/, void (_a.sent())];
            case 6:
                if (Date.now() - at < SCREEN_WAIT_MS - 30000)
                    return [2 /*return*/];
                _a.label = 7;
            case 7:
                n++;
                return [3 /*break*/, 2];
            case 8: return [3 /*break*/, 10];
            case 9:
                screenWaits.delete(name);
                return [7 /*endfinally*/];
            case 10: return [2 /*return*/];
        }
    });
}); };
// A task no longer at work keeps no screen: one it left serving is stopped, once, which closes what was open on it first
var screensEnded = new Set();
var endScreens = function ($, list) {
    for (var _i = 0, list_1 = list; _i < list_1.length; _i++) {
        var one = list_1[_i];
        var name_1 = one.status === 'working' || one.chat ? undefined : screenOf(one);
        if (!name_1 || screensEnded.has("".concat(one.id, ":").concat(name_1)))
            continue;
        screensEnded.add("".concat(one.id, ":").concat(name_1));
        void runOn($, screenStop("".concat(pluginRoot($), "/bin/screen"), name_1), { timeoutMs: 30000 }).catch(function (err) { return log($, "screen not stopped: ".concat(String(err))); });
    }
};
