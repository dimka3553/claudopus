// Talk: the voice window over this chat (how it works: hooks/meetings.ts)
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
var talking;
// Words said aloud on their way into the chat: the id each was handed over under
var talkWaiting = new Map();
// The chat's turns carrying them: the ids each reply answers
var talkTurns = new Map();
var TALK_LABEL = '🎙 Talk';
// Presses on the bar's Talk and End talk, in their keys
var talkPresses = 0;
var meetBin = function ($) { return "".concat(pluginRoot($), "/bin/meet"); };
// Talk pressed: the window opens, about what it stood beside, or comes to the front
var talkOpen = function ($, about) { return __awaiter(_this, void 0, void 0, function () {
    var was, r_1, taken, folder, _a, _b, _c, one, chat, _d, follow, _e, argv, r;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                if (!dir)
                    return [2 /*return*/];
                was = talking;
                if (!was) return [3 /*break*/, 2];
                if (about)
                    was.about = about;
                drawAgain($);
                return [4 /*yield*/, runOn($, [meetBin($), 'join', was.folder], { timeoutMs: 30000 }).catch(function () { return undefined; })];
            case 1:
                r_1 = _f.sent();
                if ((r_1 === null || r_1 === void 0 ? void 0 : r_1.exitCode) === 0 || talking !== was)
                    return [2 /*return*/];
                // (its room has gone: a new one)
                talking = undefined;
                _f.label = 2;
            case 2: return [4 /*yield*/, $.fs.list("".concat(dir, "/").concat(MEETINGS_DIR)).catch(function () { return []; })];
            case 3:
                taken = (_f.sent()).map(function (one) { return one.name; });
                _a = meetFolder;
                _b = [dir, about ? about.title : 'talk'];
                _c = meetDay;
                return [4 /*yield*/, nowOf($)];
            case 4:
                folder = _a.apply(void 0, _b.concat([_c.apply(void 0, [_f.sent()]), taken]));
                one = __assign({ folder: folder }, (about ? { about: about } : {}));
                talking = one;
                drawAgain($);
                return [4 /*yield*/, runOn($, ['mkdir', '-p', folder])
                    // (for the voice to know as it opens)
                ];
            case 5:
                _f.sent();
                if (!about) return [3 /*break*/, 7];
                return [4 /*yield*/, $.fs.write("".concat(folder, "/about.json"), JSON.stringify(about)).catch(function (err) { return log($, "talk's about.json not written: ".concat(String(err))); })];
            case 6:
                _f.sent();
                _f.label = 7;
            case 7: return [4 /*yield*/, read($, me)];
            case 8:
                _d = (_f.sent()).id;
                if (_d) return [3 /*break*/, 10];
                return [4 /*yield*/, $.session.id().catch(function () { return ''; })];
            case 9:
                _d = (_f.sent());
                _f.label = 10;
            case 10:
                chat = _d;
                if (!chat) return [3 /*break*/, 12];
                return [4 /*yield*/, transcriptOf($, chat).catch(function () { return ''; })];
            case 11:
                _e = _f.sent();
                return [3 /*break*/, 13];
            case 12:
                _e = '';
                _f.label = 13;
            case 13:
                follow = _e;
                argv = __spreadArray(__spreadArray([meetBin($), 'open', folder, '--talk'], (chat ? ['--chat', chat] : []), true), (follow ? ['--follow', follow] : []), true);
                return [4 /*yield*/, runOn($, __spreadArray(['/bin/sh', '-c', TALK_START, 'sh', "".concat(folder, "/talk.log")], argv, true), { timeoutMs: 15000 }).catch(function (err) { return ({ exitCode: 1, stdout: '', stderr: String(err) }); })];
            case 14:
                r = _f.sent();
                if (!(r.exitCode !== 0)) return [3 /*break*/, 16];
                return [4 /*yield*/, log($, "talk not opened: ".concat(cut(r.stderr, 200)))];
            case 15: return [2 /*return*/, void (_f.sent(), talking === one && ((talking = undefined), drawAgain($)))];
            case 16:
                void talkListen($, one).catch(function (err) { return log($, "talk not heard: ".concat(String(err))); });
                return [2 /*return*/];
        }
    });
}); };
// End talk: the voice finishes what it is saying and the window closes
var talkEnd = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var one;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                one = talking;
                if (!one)
                    return [2 /*return*/];
                talking = undefined;
                drawAgain($);
                return [4 /*yield*/, runOn($, [meetBin($), 'end', one.folder], { timeoutMs: 30000 }).catch(function (err) { return log($, "talk not ended: ".concat(String(err))); })];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// What the window hands over, one at a time, once its room.json is there; with no key, a task that asks for it starts
var talkListen = function ($, one) { return __awaiter(_this, void 0, void 0, function () {
    var gone, n, _a, _b, _c, _d, _e, _f, _g, r, e;
    var _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                gone = function () { return void (talking === one && ((talking = undefined), drawAgain($))); };
                n = 0;
                _j.label = 1;
            case 1:
                _a = talking === one;
                if (!_a) return [3 /*break*/, 3];
                return [4 /*yield*/, $.fs.exists("".concat(one.folder, "/room.json")).catch(function () { return false; })];
            case 2:
                _a = !(_j.sent());
                _j.label = 3;
            case 3:
                if (!_a) return [3 /*break*/, 12];
                _c = (_b = /no OpenAI key/).test;
                return [4 /*yield*/, readOr($, "".concat(one.folder, "/talk.log"))];
            case 4:
                if (!_c.apply(_b, [_j.sent()])) return [3 /*break*/, 6];
                gone();
                return [4 /*yield*/, panelStart($, __assign(__assign({}, TALK_KEY_TASK), { prompt: named(TALK_KEY_TASK.prompt) })).catch(function (err) { return log($, "key task not started: ".concat(String(err))); })];
            case 5: return [2 /*return*/, void (_j.sent())];
            case 6:
                if (!(n >= 40)) return [3 /*break*/, 9];
                gone();
                _d = log;
                _e = [$];
                _f = "talk window did not open: ".concat;
                _g = cut;
                return [4 /*yield*/, readOr($, "".concat(one.folder, "/talk.log"))];
            case 7: return [4 /*yield*/, _d.apply(void 0, _e.concat([_f.apply("talk window did not open: ", [_g.apply(void 0, [_j.sent(), 200])])]))];
            case 8: return [2 /*return*/, void (_j.sent())];
            case 9: return [4 /*yield*/, $.clock.sleep(500)];
            case 10:
                _j.sent();
                _j.label = 11;
            case 11:
                n += 1;
                return [3 /*break*/, 1];
            case 12:
                if (!(talking === one)) return [3 /*break*/, 19];
                return [4 /*yield*/, runOn($, [meetBin($), 'next', one.folder, '--json'], { timeoutMs: 60000 }).catch(function () { return undefined; })];
            case 13:
                r = _j.sent();
                if (talking !== one)
                    return [2 /*return*/];
                e = talkEventOf((_h = r === null || r === void 0 ? void 0 : r.stdout) !== null && _h !== void 0 ? _h : '');
                if (!((e === null || e === void 0 ? void 0 : e.kind) === 'question')) return [3 /*break*/, 15];
                return [4 /*yield*/, talkHeard($, one, e.id, e.said).catch(function (err) { return log($, "words said aloud not sent: ".concat(String(err))); })];
            case 14:
                _j.sent();
                return [3 /*break*/, 18];
            case 15:
                if (!((e === null || e === void 0 ? void 0 : e.kind) === 'ended')) return [3 /*break*/, 16];
                return [2 /*return*/, gone()];
            case 16:
                if (!!e) return [3 /*break*/, 18];
                return [4 /*yield*/, $.clock.sleep(1000)];
            case 17:
                _j.sent();
                _j.label = 18;
            case 18: return [3 /*break*/, 12];
            case 19: return [2 /*return*/];
        }
    });
}); };
// Their words go into the chat as theirs, from inside a drawing (talkSendHeld), never from this watch (meetings.ts says why)
var talkHeld = [];
var talkHeard = function ($, one, id, said) { return __awaiter(_this, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (!!said) return [3 /*break*/, 2];
                return [4 /*yield*/, talkSay($, one, id, TALK_SAID.lost, true)];
            case 1: return [2 /*return*/, void (_a.sent())];
            case 2:
                talkWaiting.set(said, id);
                talkHeld.push(said);
                drawAgain($);
                return [2 /*return*/];
        }
    });
}); };
var talkSendHeld = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _a, said_1;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = !talkHeld.length;
                if (_a) return [3 /*break*/, 2];
                return [4 /*yield*/, isInHook($)];
            case 1:
                _a = !(_b.sent());
                _b.label = 2;
            case 2:
                if (_a)
                    return [2 /*return*/];
                said_1 = talkHeld.shift();
                _b.label = 3;
            case 3:
                if (!(said_1 !== undefined)) return [3 /*break*/, 6];
                return [4 /*yield*/, $.prompt.submit({ text: said_1, asUser: true })];
            case 4:
                _b.sent();
                _b.label = 5;
            case 5:
                said_1 = talkHeld.shift();
                return [3 /*break*/, 3];
            case 6: return [2 /*return*/];
        }
    });
}); };
var talkSay = function ($_1, one_1, id_1, text_1) {
    var args_1 = [];
    for (var _i = 4; _i < arguments.length; _i++) {
        args_1[_i - 4] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, one_1, id_1, text_1], args_1, true), void 0, function ($, one, id, text, isQuiet) {
        var r;
        var _a;
        if (isQuiet === void 0) { isQuiet = false; }
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, runOn($, __spreadArray(__spreadArray([meetBin($), 'say', one.folder, '--to', id], (isQuiet ? ['--quiet'] : []), true), [text], false), { timeoutMs: 30000 }).catch(function () { return undefined; })];
                case 1:
                    r = _b.sent();
                    if (!((r === null || r === void 0 ? void 0 : r.exitCode) !== 0)) return [3 /*break*/, 3];
                    return [4 /*yield*/, log($, "reply not said: ".concat(cut((_a = r === null || r === void 0 ? void 0 : r.stderr) !== null && _a !== void 0 ? _a : '', 200)))];
                case 2:
                    _b.sent();
                    _b.label = 3;
                case 3: return [2 /*return*/];
            }
        });
    });
};
var talkTurnStarts = function (turn, text) {
    var _a;
    var ids = talkTaken(talkWaiting, text);
    if (ids.length)
        talkTurns.set(turn, __spreadArray(__spreadArray([], ((_a = talkTurns.get(turn)) !== null && _a !== void 0 ? _a : []), true), ids, true));
};
// Its reply goes to the voice, which says its gist
var talkTurnEnds = function ($, turn, answer) { return __awaiter(_this, void 0, void 0, function () {
    var ids, one, first, rest, _i, rest_1, id;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                ids = talkTurns.get(turn);
                one = talking;
                if (!ids)
                    return [2 /*return*/];
                talkTurns.delete(turn);
                if (!one)
                    return [2 /*return*/];
                first = ids[0], rest = ids.slice(1);
                if (!first) return [3 /*break*/, 2];
                return [4 /*yield*/, talkSay($, one, first, spokenOf(answer) || TALK_SAID.done)];
            case 1:
                _a.sent();
                _a.label = 2;
            case 2:
                _i = 0, rest_1 = rest;
                _a.label = 3;
            case 3:
                if (!(_i < rest_1.length)) return [3 /*break*/, 6];
                id = rest_1[_i];
                return [4 /*yield*/, talkSay($, one, id, TALK_SAID.joined, true)];
            case 4:
                _a.sent();
                _a.label = 5;
            case 5:
                _i++;
                return [3 /*break*/, 3];
            case 6: return [2 /*return*/];
        }
    });
}); };
var talkContext = function (text) { return (talkWaiting.has(text) ? named(TALK_TURN((talking === null || talking === void 0 ? void 0 : talking.about) ? talkAbout(talking.about) : '')) : ''); };
// Talk at the right of the bar on the desktop, or Talking with End talk
var talkControl = function ($, ui, surface) {
    if (surface === 'terminal' || !isMeeting || isOff || !dir)
        return null;
    var Box = ui.Box, Button = ui.Button, Text = ui.Text;
    return talking ? (<Box key="band-talk" flexDirection="row" alignItems="center" gap={1} flexShrink={0}>
      <Text color={stageColor('working')}>● Talking</Text>
      <Button key={"band-talk-end-".concat(talkPresses)} label="End talk" plain dimColor onPress={function () { return void ((talkPresses += 1), talkEnd($).catch(function (err) { return log($, "talk not ended: ".concat(String(err))); })); }}/>
    </Box>) : (<Button key={"band-talk-".concat(talkPresses)} label={TALK_LABEL} plain onPress={function () { return void ((talkPresses += 1), talkOpen($).catch(function (err) { return log($, "talk not opened: ".concat(String(err))); })); }}/>);
};
