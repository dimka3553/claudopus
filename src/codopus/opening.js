// Files handed to the person, made to open on their click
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
// A click on a file card or on a file's path in the chat opens the app's file pane, which opens only files inside the chat's own
// folder, or in folders added to the chat, which would let Claude touch them too, so the mod adds none. A file a task wrote
// anywhere else said "This file is outside this session's folders". Each such file reaches the person as a copy in OPENABLE in the
// chat's folder, kept under its path from the home folder. Git leaves the copies out, and on the Mac a copy shares the file's room
// until either changes
var OPENABLE = '.claudopus-files';
// The most files of one report made to open
var OPENABLE_MOST = 20;
// Where a file a task made for the person can be: never on another disk, where a copy would take the file's room again. On Windows,
// the drive the chat's folder is on
var isMadeHere = function (path, home) {
    return /^\/(?:Users|private|tmp|var)\//.test(path) || (isAbsPath(home) && isWithin(path, home)) || (isWindows && /^[A-Za-z]:\//.test(path) && path.slice(0, 2).toLowerCase() === cwd.slice(0, 2).toLowerCase());
};
// The folder the copies go in, in the chat's own folder
var openablesDir = function () { return (isAbsPath(cwd) && cwd !== '/' ? "".concat(cwd.replace(/\/+$/, ''), "/").concat(OPENABLE) : ''); };
// (Windows names a file the same in capitals or not)
var isWithin = function (path, folder) {
    var _a = isWindows ? [path.toLowerCase(), folder.toLowerCase()] : [path, folder], one = _a[0], top = _a[1];
    return one === top || one.startsWith("".concat(top, "/"));
};
var homeOf = function ($) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
    switch (_b.label) {
        case 0: return [4 /*yield*/, homeFolder($).catch(function () { return undefined; })];
        case 1: return [2 /*return*/, (_a = (_b.sent())) !== null && _a !== void 0 ? _a : ''
            // Where the copy of a file goes: under its path from the home folder, else from the top (on Windows from its drive's letter)
        ];
    }
}); }); };
// Where the copy of a file goes: under its path from the home folder, else from the top (on Windows from its drive's letter)
var openableOf = function (path, home) { return "".concat(openablesDir(), "/").concat(isAbsPath(home) && isWithin(path, home) && path !== home ? path.slice(home.length + 1) : path.replace(/^([A-Za-z]):\//, '$1/').replace(/^\/+/, '')); };
// The file a copy was made from: under the home folder, else from the top; '' when it is gone
var originalOf = function ($, copy, home) { return __awaiter(_this, void 0, void 0, function () {
    var rel, fromTop, _i, _a, one;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                rel = copy.slice(openablesDir().length + 1);
                fromTop = isWindows && /^[A-Za-z]\//.test(rel) ? "".concat(rel[0], ":/").concat(rel.slice(2)) : "/".concat(rel);
                _i = 0, _a = [isAbsPath(home) ? "".concat(home, "/").concat(rel) : '', fromTop].filter(Boolean);
                _c.label = 1;
            case 1:
                if (!(_i < _a.length)) return [3 /*break*/, 4];
                one = _a[_i];
                return [4 /*yield*/, $.fs.stat(one).catch(function () { return undefined; })];
            case 2:
                if (((_b = (_c.sent())) === null || _b === void 0 ? void 0 : _b.kind) === 'file')
                    return [2 /*return*/, one];
                _c.label = 3;
            case 3:
                _i++;
                return [3 /*break*/, 1];
            case 4: return [2 /*return*/, ''];
        }
    });
}); };
// Copies a file to `to` anew, as it is now, where git leaves it out
var copyOpenable = function ($, from, to) { return __awaiter(_this, void 0, void 0, function () {
    var ignore, _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                ignore = "".concat(openablesDir(), "/.gitignore");
                return [4 /*yield*/, runOn($, ['mkdir', '-p', to.slice(0, to.lastIndexOf('/'))])];
            case 1:
                _b.sent();
                return [4 /*yield*/, $.fs.exists(ignore).catch(function () { return false; })];
            case 2:
                if (!!(_b.sent())) return [3 /*break*/, 4];
                return [4 /*yield*/, $.fs.write(ignore, '*\n').catch(function () { return undefined; })];
            case 3:
                _b.sent();
                _b.label = 4;
            case 4: return [4 /*yield*/, runOn($, ['rm', '-f', to]).catch(function () { return undefined; })];
            case 5:
                _b.sent();
                return [4 /*yield*/, runOn($, ['cp', '-cp', from, to]).catch(function () { return ({ exitCode: 1 }); })];
            case 6:
                _a = (_b.sent()).exitCode === 0;
                if (_a) return [3 /*break*/, 8];
                return [4 /*yield*/, runOn($, ['cp', '-p', from, to]).catch(function () { return ({ exitCode: 1 }); })];
            case 7:
                _a = (_b.sent()).exitCode === 0;
                _b.label = 8;
            case 8: return [2 /*return*/, _a];
        }
    });
}); };
// The copy the person can open of a file outside the chat's folder; '' for one inside it, one that is no file here, or no copy
var openable = function ($, path, home) { return __awaiter(_this, void 0, void 0, function () {
    var to;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                if (!openablesDir() || !isAbsPath(path) || isWithin(path, cwd) || !isMadeHere(path, home))
                    return [2 /*return*/, ''];
                return [4 /*yield*/, $.fs.stat(path).catch(function () { return undefined; })];
            case 1:
                if (((_a = (_b.sent())) === null || _a === void 0 ? void 0 : _a.kind) !== 'file')
                    return [2 /*return*/, ''];
                to = openableOf(path, home);
                return [4 /*yield*/, copyOpenable($, path, to)];
            case 2: return [2 /*return*/, (_b.sent()) ? to : ''];
        }
    });
}); };
// The pictures of questions as the chat sends them: each that is a file here, as its copy that opens where it is outside the chat's
// folder where one is made, else as it is (4 Dec: the chat sent a question's pictures from where its task made them, was refused,
// and sent them only on a second try with the copies); one that is no file here is left out
var picturesOpenable = function ($, paths) { return __awaiter(_this, void 0, void 0, function () {
    var home, shown, _i, _a, path, _b, opens_1, _c;
    var _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0: return [4 /*yield*/, homeOf($)];
            case 1:
                home = _e.sent();
                shown = [];
                _i = 0, _a = new Set(paths);
                _e.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 9];
                path = _a[_i];
                _b = !isAbsPath(path);
                if (_b) return [3 /*break*/, 4];
                return [4 /*yield*/, $.fs.stat(path).catch(function () { return undefined; })];
            case 3:
                _b = ((_d = (_e.sent())) === null || _d === void 0 ? void 0 : _d.kind) !== 'file';
                _e.label = 4;
            case 4:
                if (_b)
                    return [3 /*break*/, 8];
                if (!isWithin(path, cwd)) return [3 /*break*/, 5];
                _c = '';
                return [3 /*break*/, 7];
            case 5: return [4 /*yield*/, openable($, path, home).catch(function () { return ''; })];
            case 6:
                _c = _e.sent();
                _e.label = 7;
            case 7:
                opens_1 = (_c) || path;
                if (!shown.includes(opens_1))
                    shown.push(opens_1);
                _e.label = 8;
            case 8:
                _i++;
                return [3 /*break*/, 2];
            case 9: return [2 /*return*/, shown];
        }
    });
}); };
// The files a SendUserFile call sends from outside the chat's folder are copied in, and the call is refused with the copies to
// send instead: a call is never changed on its way, as auto mode refuses one a hook changed. A copy it sends is made again from
// its file as that is now. Answers what the call is refused with, '' to let it run
var sentOpenable = function ($, e) { return __awaiter(_this, void 0, void 0, function () {
    var into, sent, home, made, _i, sent_1, given, path, from, to;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                into = openablesDir();
                sent = Array.isArray(e.files) ? e.files.filter(function (one) { return typeof one === 'string'; }) : [];
                if (!into || !sent.length)
                    return [2 /*return*/, ''];
                return [4 /*yield*/, homeOf($)];
            case 1:
                home = _a.sent();
                made = [];
                _i = 0, sent_1 = sent;
                _a.label = 2;
            case 2:
                if (!(_i < sent_1.length)) return [3 /*break*/, 9];
                given = sent_1[_i];
                path = slashed(given);
                if (!isWithin(path, into)) return [3 /*break*/, 6];
                return [4 /*yield*/, originalOf($, path, home)];
            case 3:
                from = _a.sent();
                if (!from) return [3 /*break*/, 5];
                return [4 /*yield*/, copyOpenable($, from, path)];
            case 4:
                _a.sent();
                _a.label = 5;
            case 5: return [3 /*break*/, 8];
            case 6: return [4 /*yield*/, openable($, path, home)];
            case 7:
                to = _a.sent();
                if (to)
                    made.push([given, to]);
                _a.label = 8;
            case 8:
                _i++;
                return [3 /*break*/, 2];
            case 9:
                if (!made.length) return [3 /*break*/, 11];
                return [4 /*yield*/, log($, "copied ".concat(made.length, " sent file").concat(made.length === 1 ? '' : 's', " into the chat's folder to open"))];
            case 10:
                _a.sent();
                _a.label = 11;
            case 11: return [2 /*return*/, made.length ? named(SENT_OPENABLE(made)) : ''];
        }
    });
}); };
// A report's text, with each file it names outside the chat's folder given as the copy the person can open: a path as the text
// has it, and a whole line that is one path, spaces and all, as a report gives a file. A path written with backslashes (Windows) is
// given its copy with backslashes too
var withOpenables = function ($, text) { return __awaiter(_this, void 0, void 0, function () {
    var copies, quoted;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, openablesOf($, text)];
            case 1:
                copies = _a.sent();
                if (!copies.size)
                    return [2 /*return*/, text];
                quoted = __spreadArray([], copies.keys(), true).map(function (path) { return path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
                return [2 /*return*/, text.replace(new RegExp("(".concat(quoted.join('|'), ")(?![\\w/").concat(isWindows ? '\\\\' : '', "-]|\\.\\w)"), 'g'), function (path) { var _a; return (_a = copies.get(path)) !== null && _a !== void 0 ? _a : path; })];
        }
    });
}); };
// Each file a text names outside the chat's folder, as the text has it, with the copy made of it
var openablesOf = function ($, text) { return __awaiter(_this, void 0, void 0, function () {
    var copies, home, lines, named, _i, _a, _b, written, path, to;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                copies = new Map();
                if (!openablesDir() || !(text.includes('/') || (isWindows && text.includes('\\'))))
                    return [2 /*return*/, copies];
                return [4 /*yield*/, homeOf($)];
            case 1:
                home = _c.sent();
                lines = text.split('\n').map(function (line) { return line.trim().replace(/^(?:[-*]\s+)?`?/, '').replace(/`$/, '').replace(/[.:]$/, ''); });
                named = __spreadArray([], new Map(__spreadArray(__spreadArray([], lines.filter(function (line) { return isAbsPath(line) && !line.includes('`'); }).map(function (line) { return ({ written: line, path: keptPath(line) }); }), true), pathsWritten(text), true).map(function (one) { return [one.written, one.path]; })).entries(), true).filter(function (_a) {
                    var path = _a[1];
                    return isMadeHere(path, home);
                });
                _i = 0, _a = named.sort(function (a, b) { return b[0].length - a[0].length; });
                _c.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 5];
                _b = _a[_i], written = _b[0], path = _b[1];
                if (copies.size >= OPENABLE_MOST)
                    return [3 /*break*/, 5];
                return [4 /*yield*/, openable($, path, home)];
            case 3:
                to = _c.sent();
                if (to)
                    copies.set(written, isWindows && written.includes('\\') ? to.replace(/\//g, '\\') : to);
                _c.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5: return [2 /*return*/, copies];
        }
    });
}); };
// The documents a text names that the person reads or uses, sent as file cards (texts.ts, DOCUMENTS_SENT): each file of such a kind,
// as the copy that opens: on a line of its own, as a result gives a file it made, or in a sentence when only a person opens its kind,
// where a text file named in passing, such as notes, stays a path. Pictures are shown apart (picturesNamed); code, logs and data
// stay paths
var DOCUMENT = /\.(?:docx?|pdf|pptx?|xlsx?|csv|tsv|key|pages|numbers|od[tsp]|rtf|txt|md|html?|svg|mp4|mov|webm|m4v|mp3|wav|m4a|epub|zip)$/i;
var DOCUMENT_OWN = /\.(?:docx?|pdf|pptx?|xlsx?|key|pages|numbers|od[tsp]|rtf|mp4|mov|webm|m4v|mp3|wav|m4a|epub)$/i;
var documentsNamed = function ($, text) { return __awaiter(_this, void 0, void 0, function () {
    var home, sent, _i, _a, path, opens_2, _b;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0: return [4 /*yield*/, homeOf($)];
            case 1:
                home = _d.sent();
                sent = [];
                _i = 0, _a = new Set(__spreadArray(__spreadArray([], lonePaths(text).map(keptPath).filter(function (one) { return DOCUMENT.test(one); }), true), pathsWritten(text).map(function (one) { return one.path; }).filter(function (one) { return DOCUMENT_OWN.test(one); }), true));
                _d.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 8];
                path = _a[_i];
                if (sent.length >= OPENABLE_MOST)
                    return [3 /*break*/, 8];
                return [4 /*yield*/, $.fs.stat(path).catch(function () { return undefined; })];
            case 3:
                if (((_c = (_d.sent())) === null || _c === void 0 ? void 0 : _c.kind) !== 'file')
                    return [3 /*break*/, 7];
                if (!isWithin(path, cwd)) return [3 /*break*/, 4];
                _b = path;
                return [3 /*break*/, 6];
            case 4: return [4 /*yield*/, openable($, path, home).catch(function () { return ''; })];
            case 5:
                _b = _d.sent();
                _d.label = 6;
            case 6:
                opens_2 = _b;
                if (opens_2 && !sent.includes(opens_2))
                    sent.push(opens_2);
                _d.label = 7;
            case 7:
                _i++;
                return [3 /*break*/, 2];
            case 8: return [2 /*return*/, sent];
        }
    });
}); };
// The files a copy in OPENABLE was made from, beside the copies, so a text that names either is matched (texts.ts, withoutSent)
var withOriginals = function ($, copies) { return __awaiter(_this, void 0, void 0, function () {
    var home, into, from;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, homeOf($)];
            case 1:
                home = _a.sent();
                into = openablesDir();
                return [4 /*yield*/, Promise.all(copies.map(function (one) { return (into && isWithin(one, into) ? originalOf($, one, home).catch(function () { return ''; }) : ''); }))];
            case 2:
                from = _a.sent();
                return [2 /*return*/, __spreadArray(__spreadArray([], copies, true), from.filter(Boolean), true)];
        }
    });
}); };
// The pictures a result names, as copies that open (texts.ts, picturesToShow)
var picturesNamed = function ($, text) { return __awaiter(_this, void 0, void 0, function () {
    var home;
    var _this = this;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, homeOf($)];
            case 1:
                home = _a.sent();
                return [2 /*return*/, picturesToShow(__spreadArray(__spreadArray([], lonePaths(text).map(keptPath), true), pathsWritten(text).map(function (one) { return one.path; }), true), OPENABLE_MOST, function (path) { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0: return [4 /*yield*/, $.fs.stat(path).catch(function () { return undefined; })];
                            case 1: return [2 /*return*/, (_b = (_a = (_c.sent())) === null || _a === void 0 ? void 0 : _a.kind) !== null && _b !== void 0 ? _b : ''];
                        }
                    }); }); }, function (path) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, $.fs.list(path).catch(function () { return []; })];
                            case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { return one.kind === 'file'; }).map(function (one) { return one.name; })];
                        }
                    }); }); }, function (one) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                if (!isWithin(one, cwd)) return [3 /*break*/, 1];
                                _a = one;
                                return [3 /*break*/, 3];
                            case 1: return [4 /*yield*/, openable($, one, home)];
                            case 2:
                                _a = _b.sent();
                                _b.label = 3;
                            case 3: return [2 /*return*/, (_a)];
                        }
                    }); }); })];
        }
    });
}); };
