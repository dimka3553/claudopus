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
// Heavy commands take their turn on the Mac: a task's test run, build, browser it drives or render runs only through the mod's turn
// runner (bin/turn), which lets one run at a time across every chat and task, waits while the Mac is busy, and runs it at a low
// priority with few workers. One sent any other way is refused at once with how to send it. On 16 Nov ten tasks each drove headless
// browsers on one Mac at once, on 15 Nov its load average reached 204 on 18 cores, and on 4 Dec three tasks' test runs at once had
// it at 102, with tests failing under that load. What counts as heavy is heavyOf in hooks/jobs.ts; the person's setting `heavy`
// "never" (HEAVY_MODES in hooks/config.tsx) lets every one run at once, as before
var turnHeavy = function ($, e) { return __awaiter(_this, void 0, void 0, function () {
    var command, kind, _a, _b, _c, _d, _e, _f;
    var _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                command = String((_g = e.command) !== null && _g !== void 0 ? _g : '');
                if (!isInTurn(command)) return [3 /*break*/, 1];
                _a = '';
                return [3 /*break*/, 3];
            case 1:
                _b = heavyOf;
                _c = [command];
                return [4 /*yield*/, scriptsRun($, command)];
            case 2:
                _a = _b.apply(void 0, _c.concat([_h.sent()]));
                _h.label = 3;
            case 3:
                kind = _a;
                _e = !kind;
                if (_e) return [3 /*break*/, 5];
                return [4 /*yield*/, ownCards($)];
            case 4:
                _e = !(_h.sent()).some(function (one) { return one.id === e.agentId && !one.chat; });
                _h.label = 5;
            case 5:
                _d = _e;
                if (_d) return [3 /*break*/, 7];
                _f = heavyModeOf;
                return [4 /*yield*/, readConfig($, dir)];
            case 6:
                _d = _f.apply(void 0, [_h.sent()]).value === 'never';
                _h.label = 7;
            case 7:
                if (_d)
                    return [2 /*return*/, {}];
                return [4 /*yield*/, log($, "work ".concat(e.agentId, "'s ").concat(kind, " refused outside its turn"))];
            case 8:
                _h.sent();
                return [2 /*return*/, { deny: TURN_SEND(kind, runnerAt(pluginRoot($), 'turn'), machineWord()) }];
        }
    });
}); };
