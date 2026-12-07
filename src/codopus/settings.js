// Config: the texts in force and the settings, kept keys' names, and the Config tab's acts (its drawing is in ../../mods/codopus/hooks/config.tsx)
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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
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
// ---- Config: the texts in force and the settings (the tab and its pure parts are in ./config) ----
// The person's own copy of one of the three texts the mod ships (TEXTS in ./config), each written at its own fixed place in the
// memory folder; the Config tab is the only writer, and nothing else is written there
function writeOwnText($, memory, path, text) {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, personWrote($, memory, path, text)];
                case 1:
                    _a.sent();
                    if (path === 'rules/CLAUDE.md')
                        return [2 /*return*/, $.fs.write("".concat(memory, "/rules/CLAUDE.md"), text)];
                    if (path === 'roles/chat.md')
                        return [2 /*return*/, $.fs.write("".concat(memory, "/roles/chat.md"), text)];
                    if (path === 'roles/work.md')
                        return [2 /*return*/, $.fs.write("".concat(memory, "/roles/work.md"), text)];
                    throw new Error("".concat(path, " isn't one of Codopus's rules files"));
            }
        });
    });
}
// The text in force: the person's own copy when it holds anything, the shipped one otherwise
function inForce($, root, memory, path) {
    return __awaiter(this, void 0, void 0, function () {
        var own, _a, shipped, places, isStale;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    if (!memory) return [3 /*break*/, 2];
                    return [4 /*yield*/, personText($, memory, path)];
                case 1:
                    _a = _b.sent();
                    return [3 /*break*/, 3];
                case 2:
                    _a = '';
                    _b.label = 3;
                case 3:
                    own = _a;
                    return [4 /*yield*/, readOr($, "".concat(root, "/").concat(path))
                        // A copy the same as what shipped is no change of the person's
                        // A copy made before an update can lack a place the shipped text now fills (a setting such as the models): it is stale
                    ];
                case 4:
                    shipped = _b.sent();
                    places = function (text) { var _a; return new Set((_a = text.match(/\{[a-z]+\}/gi)) !== null && _a !== void 0 ? _a : []); };
                    isStale = function (own) { return __spreadArray([], places(shipped), true).some(function (place) { return !places(own).has(place); }); };
                    if (own.trim() && own.trim() !== shipped.trim())
                        return [2 /*return*/, { text: own, path: "".concat(memory, "/").concat(path), isOwn: true, isStale: isStale(own) }];
                    return [2 /*return*/, { text: shipped, path: "".concat(root, "/").concat(path), isOwn: false, isStale: false }];
            }
        });
    });
}
function readConfig($, memory) {
    return __awaiter(this, void 0, void 0, function () {
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = parse;
                    return [4 /*yield*/, personText($, memory, 'config.json')];
                case 1: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
            }
        });
    });
}
// Sets one key, or with undefined puts it back to what shipped; every other key, ones this tab does not know included, is kept
function setConfig($, memory, key, value, role) {
    return __awaiter(this, void 0, void 0, function () {
        var path, text, config, old, _a, _gone, rest, models_1;
        var _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    path = "".concat(memory, "/config.json");
                    return [4 /*yield*/, personText($, memory, 'config.json')];
                case 1:
                    text = _c.sent();
                    config = (function () {
                        try {
                            return JSON.parse(text || '{}');
                        }
                        catch (_a) {
                            return undefined;
                        }
                    })();
                    // A file that does not parse is someone's edit under way: it is left as it is
                    if (!config || typeof config !== 'object' || Array.isArray(config))
                        throw new Error("Codopus can't read config.json");
                    old = config.lean;
                    if (old && typeof old === 'object' && !Array.isArray(old) && 'chat' in old) {
                        _a = old, _gone = _a.chat, rest = __rest(_a, ["chat"]);
                        if (Object.keys(rest).length)
                            config.lean = rest;
                        else
                            delete config.lean;
                    }
                    if ((key === 'models' || key === 'lean') && role) {
                        models_1 = __assign({}, ((_b = config[key]) !== null && _b !== void 0 ? _b : {}));
                        if (value === undefined)
                            delete models_1[role];
                        else
                            models_1[role] = value;
                        if (Object.keys(models_1).length)
                            config[key] = models_1;
                        else
                            delete config[key];
                    }
                    else if (value === undefined)
                        delete config[key];
                    else
                        config[key] = value;
                    return [4 /*yield*/, personWrote($, memory, 'config.json', "".concat(JSON.stringify(config, null, 2), "\n"))];
                case 2:
                    _c.sent();
                    return [4 /*yield*/, $.fs.write("".concat(memory, "/config.json"), "".concat(JSON.stringify(config, null, 2), "\n"))];
                case 3:
                    _c.sent();
                    return [2 /*return*/];
            }
        });
    });
}
function openedInEditor($, path) {
    return __awaiter(this, void 0, void 0, function () {
        var r;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, openOn($, path, true)];
                case 1:
                    r = _a.sent();
                    return [2 /*return*/, r.exitCode === 0 ? '' : r.stderr || 'no editor opened it'];
            }
        });
    });
}
// Edit: the person's own copy, made from the shipped text the first time, opened in their editor
function editText($, root, memory, path) {
    return __awaiter(this, void 0, void 0, function () {
        var own, _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    own = "".concat(memory, "/").concat(path);
                    return [4 /*yield*/, personText($, memory, path)];
                case 1:
                    if (!!(_c.sent()).trim()) return [3 /*break*/, 4];
                    _a = writeOwnText;
                    _b = [$, memory, path];
                    return [4 /*yield*/, readOr($, "".concat(root, "/").concat(path))];
                case 2: return [4 /*yield*/, _a.apply(void 0, _b.concat([_c.sent()]))];
                case 3:
                    _c.sent();
                    _c.label = 4;
                case 4: return [2 /*return*/, openedInEditor($, own)];
            }
        });
    });
}
// Put back: the person's copy moves aside as .old, and the shipped text is in force again
function putBack($, memory, path) {
    return __awaiter(this, void 0, void 0, function () {
        var own, at, _a, r;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    own = "".concat(memory, "/").concat(path);
                    _a = Date.bind;
                    return [4 /*yield*/, nowOf($)];
                case 1:
                    at = new (_a.apply(Date, [void 0, _b.sent()]))().toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-');
                    return [4 /*yield*/, personWrote($, memory, path, null)];
                case 2:
                    _b.sent();
                    return [4 /*yield*/, runOn($, ['mv', '-n', own, "".concat(own, ".").concat(at, ".old")]).catch(function (err) { return ({ exitCode: 1, stderr: String(err) }); })];
                case 3:
                    r = _b.sent();
                    return [2 /*return*/, r.exitCode === 0 ? '' : r.stderr || "Codopus couldn't move your copy aside"];
            }
        });
    });
}
// Save: what the person wrote in the tab becomes their own copy
function saveText($, root, memory, path, text) {
    return __awaiter(this, void 0, void 0, function () {
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = text.trim();
                    return [4 /*yield*/, readOr($, "".concat(root, "/").concat(path))];
                case 1:
                    if (!(_a === (_b.sent()).trim())) return [3 /*break*/, 3];
                    return [4 /*yield*/, readOr($, "".concat(memory, "/").concat(path))];
                case 2: return [2 /*return*/, (_b.sent()) ? putBack($, memory, path) : ''];
                case 3: return [4 /*yield*/, writeOwnText($, memory, path, text.endsWith('\n') ? text : "".concat(text, "\n"))];
                case 4:
                    _b.sent();
                    return [2 /*return*/, ''];
            }
        });
    });
}
// Kept keys stay out of every chat: a command that would read one from the keychain is refused, and once any key is kept, what a
// tool answers comes back with every kept value hidden. The values never reach the mod: `bin/secret --hide` swaps them in a pipe
// The names of the kept keys and of the kept admin passwords (undefined while their list could not be read), each value's marks
// by its length in bytes (undefined when they could not be read: then every text goes through the runner), and the last texts the
// runner gave back unchanged
var secrets = { at: -SECRETS_MS, names: [], admins: undefined, marks: undefined, same: [] };
// A mark is a value's length and a hash of its bytes that only `bin/secret --marks` works out, with this load's own random base:
// each byte b in turn, hash = (hash * MARK_BASE + b) % MARK_MOD. A base under 2^21 keeps every step a whole number a double holds,
// and the modulus 2^31 - 1 is taken without a division (the part above 2^31 added to the part below), which is several times faster
var MARK_BASE = 256 + Math.floor(Math.random() * 2096896);
var MARK_MOD = 2147483647;
var SAME_MAX = 200000;
// The names, read again at most every SECRETS_MS (and with each use of a runner), in one run that lists the keychain once and marks
// each value. A list that cannot be read keeps what was known before, so hiding never stops on a failure
var knowKept = function ($_1) {
    var args_1 = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        args_1[_i - 1] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1], args_1, true), void 0, function ($, isNow) {
        var now, run, marked, lines, names, admins_1, marks, isRead, _a, _b, line, _c, kind, _d, one, _e, hash, listed, admins;
        var _f;
        if (isNow === void 0) { isNow = false; }
        return __generator(this, function (_g) {
            switch (_g.label) {
                case 0: return [4 /*yield*/, nowOf($)];
                case 1:
                    now = _g.sent();
                    if (now - secrets.at < SECRETS_MS && !isNow)
                        return [2 /*return*/, secrets];
                    run = function (argv) { return runOn($, argv).catch(function () { return undefined; }); };
                    return [4 /*yield*/, run(["".concat(pluginRoot($), "/bin/secret"), '--marks', String(MARK_BASE)])];
                case 2:
                    marked = _g.sent();
                    lines = (marked === null || marked === void 0 ? void 0 : marked.exitCode) === 0 && !marked.isStdoutTruncated ? marked.stdout.split('\n').filter(Boolean) : [];
                    if (lines.at(-1) === 'end') {
                        names = [];
                        admins_1 = [];
                        marks = new Map();
                        isRead = true;
                        for (_a = 0, _b = lines.slice(0, -1); _a < _b.length; _a++) {
                            line = _b[_a];
                            _c = line.split('\t'), kind = _c[0], _d = _c[1], one = _d === void 0 ? '' : _d, _e = _c[2], hash = _e === void 0 ? '' : _e;
                            if (kind === 'name')
                                names.push(one);
                            else if (kind === 'admin')
                                admins_1.push(one);
                            else if (kind === 'mark' && /^[1-9]\d*$/.test(one) && /^\d+$/.test(hash))
                                marks.set(Number(one), __spreadArray(__spreadArray([], ((_f = marks.get(Number(one))) !== null && _f !== void 0 ? _f : []), true), [Number(hash)], false));
                            else
                                isRead = false;
                        }
                        if (isRead)
                            return [2 /*return*/, (secrets = { at: now, names: names, admins: admins_1, marks: marks, same: [] })];
                    }
                    return [4 /*yield*/, run(["".concat(pluginRoot($), "/bin/secret"), '--list'])];
                case 3:
                    listed = _g.sent();
                    return [4 /*yield*/, run(["".concat(pluginRoot($), "/bin/keyring"), 'list', 'claudopus-admin'])];
                case 4:
                    admins = _g.sent();
                    if ((listed === null || listed === void 0 ? void 0 : listed.exitCode) === 0)
                        secrets = { at: now, names: listed.stdout.split('\n').filter(Boolean), admins: (admins === null || admins === void 0 ? void 0 : admins.exitCode) === 0 ? admins.stdout.split('\n').filter(Boolean) : secrets.admins, marks: undefined, same: [] };
                    return [2 /*return*/, secrets];
            }
        });
    });
};
// Whether a JSON text may hold a marked value where the runner looks: inside its strings, keys too, as they read once decoded (and
// its numbers as written, which perl takes as text when they are too long for it). Their UTF-8 BYTES are rolled through the marks'
// hash, once for each length: no window matching a mark is proof that no value is there; a match may be chance, and the runner decides
var mayHoldKept = function (text, marks) {
    var parts = [];
    var size = 0;
    var walk = function (x) {
        if (typeof x === 'string' || typeof x === 'number')
            size += parts[parts.push(String(x)) - 1].length * 3 + 1;
        else if (Array.isArray(x))
            for (var _i = 0, x_1 = x; _i < x_1.length; _i++) {
                var one = x_1[_i];
                walk(one);
            }
        else if (x && typeof x === 'object')
            for (var _a = 0, _b = Object.keys(x); _a < _b.length; _a++) {
                var key = _b[_a];
                (walk(key), walk(x[key]));
            }
    };
    try {
        walk(JSON.parse(text));
    }
    catch (_a) {
        return true;
    }
    // (between two strings a byte no UTF-8 text holds, so a window over both matches nothing but by chance)
    var bytes = new Uint8Array(size);
    var n = 0;
    for (var _i = 0, parts_1 = parts; _i < parts_1.length; _i++) {
        var s = parts_1[_i];
        for (var i = 0; i < s.length; i++) {
            var c = s.charCodeAt(i);
            if (c < 0x80) {
                bytes[n++] = c;
                continue;
            }
            var next = c >= 0xd800 && c < 0xdc00 ? s.charCodeAt(i + 1) : 0;
            if (c < 0x800)
                bytes[n++] = 0xc0 | (c >> 6);
            else if (next >= 0xdc00 && next < 0xe000) {
                c = 0x10000 + ((c - 0xd800) << 10) + (next - 0xdc00);
                i++;
                bytes[n++] = 0xf0 | (c >> 18);
                bytes[n++] = 0x80 | ((c >> 12) & 63);
                bytes[n++] = 0x80 | ((c >> 6) & 63);
            }
            else {
                bytes[n++] = 0xe0 | (c >> 12);
                bytes[n++] = 0x80 | ((c >> 6) & 63);
            }
            bytes[n++] = 0x80 | (c & 63);
        }
        bytes[n++] = 0xff;
    }
    var gone = new Float64Array(256);
    for (var _b = 0, marks_1 = marks; _b < marks_1.length; _b++) {
        var _c = marks_1[_b], length_1 = _c[0], hashes = _c[1];
        if (length_1 > n)
            continue;
        // What the byte leaving the window takes away, its share base^length, kept as what is added instead
        var top_1 = 1;
        var h = 0;
        for (var i = 0; i < length_1; i++) {
            top_1 = (top_1 * MARK_BASE) % MARK_MOD;
            h = (h * MARK_BASE + bytes[i]) % MARK_MOD;
        }
        for (var b = 0; b < 256; b++)
            gone[b] = MARK_MOD - ((b * top_1) % MARK_MOD);
        var first = hashes[0];
        var isOne = hashes.length === 1;
        for (var i = length_1;; i++) {
            if (h === first || (!isOne && hashes.includes(h)))
                return true;
            if (i >= n)
                break;
            var x = h * MARK_BASE + bytes[i] + gone[bytes[i - length_1]];
            var high = Math.floor(x / 2147483648);
            h = x - high * 2147483648 + high;
            if (h >= MARK_MOD)
                h -= MARK_MOD;
        }
    }
    return false;
};
// A JSON text with every kept value hidden inside its strings, kept admin passwords too; undefined when it could not be checked.
// The runner starts only for a text that may hold a value, and not for one it gave back unchanged since the names were read
var hiddenJson = function ($, text) { return __awaiter(_this, void 0, void 0, function () {
    var _a, names, admins, marks, same, hidden;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, knowKept($)];
            case 1:
                _a = _b.sent(), names = _a.names, admins = _a.admins, marks = _a.marks, same = _a.same;
                if (!names.length && !(admins === null || admins === void 0 ? void 0 : admins.length))
                    return [2 /*return*/, text];
                if (same.includes(text) || (marks && !mayHoldKept(text, marks)))
                    return [2 /*return*/, text];
                return [4 /*yield*/, runOn($, __spreadArray(__spreadArray(["".concat(pluginRoot($), "/bin/secret"), '--hide', '--json'], (admins ? ['--admins', admins.join(',')] : []), true), names, true), { stdin: text }).catch(function () { return undefined; })];
            case 2:
                hidden = _b.sent();
                if (!hidden || hidden.exitCode !== 0 || hidden.isStdoutTruncated || !hidden.stdout.trim())
                    return [2 /*return*/, undefined];
                if (hidden.stdout === text && text.length <= SAME_MAX && same.push(text) > 8)
                    same.shift();
                return [2 /*return*/, hidden.stdout];
        }
    });
}); };
function hideKept($, e, r) {
    return __awaiter(this, void 0, void 0, function () {
        var command, _a, names, admins, text, hidden, swapped, _b;
        var _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    command = e.tool === 'Bash' ? String((_c = e.command) !== null && _c !== void 0 ? _c : '') : '';
                    if (r.deny || OWN.includes(e.tool) || OWN_SERVERS.some(function (prefix) { return e.tool.startsWith(prefix); }))
                        return [2 /*return*/, r];
                    return [4 /*yield*/, knowKept($, /bin[\\/](?:secret|admin)/.test(command))];
                case 1:
                    _a = _d.sent(), names = _a.names, admins = _a.admins;
                    if (!names.length && !(admins === null || admins === void 0 ? void 0 : admins.length))
                        return [2 /*return*/, r];
                    _d.label = 2;
                case 2:
                    _d.trys.push([2, 4, , 5]);
                    text = JSON.stringify({ result: r.result, context: r.context });
                    return [4 /*yield*/, hiddenJson($, text)];
                case 3:
                    hidden = _d.sent();
                    if (hidden === undefined)
                        throw new Error('not hidden');
                    if (hidden === text)
                        return [2 /*return*/, r];
                    swapped = JSON.parse(hidden);
                    return [2 /*return*/, __assign(__assign({}, r), { result: swapped.result, context: swapped.context })];
                case 4:
                    _b = _d.sent();
                    return [2 /*return*/, { deny: "".concat(e.tool, " ran, but Codopus withheld its output because it couldn't check it for saved keys.") }];
                case 5: return [2 /*return*/];
            }
        });
    });
}
// Config: each thing the person can set, what is in force, and a way to change it or put it back to what shipped
var CONFIG_PANE = 'config';
var CONFIG_TITLE = 'Config';
var configFailed = '';
var openConfig = function ($) { return __awaiter(_this, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                presses += 1;
                configFailed = '';
                return [4 /*yield*/, front($, CONFIG_PANE, CONFIG_TITLE)];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
var configButton = function ($, ui, isKeyed) {
    if (isKeyed === void 0) { isKeyed = false; }
    return (<ui.Box key="config-button" flexShrink={0}>
    <ui.Button key={"config-open-".concat(presses)} label="Config" hotkey={isKeyed ? 'c' : undefined} plain={isKeyed ? true : undefined} onPress={function () { return void openConfig($).catch(function (err) { return log($, "config not opened: ".concat(String(err))); }); }}/>
  </ui.Box>);
};
// Check now as it stands in this chat: under way, and what the last press found, kept until the next press
// (isOut: it found a newer version, which the update box under it then says with its presses)
var updateCheck = { isChecking: false, said: '', isError: false, isOut: false };
// Each Claude account on this Mac and the chats its list holds, by the app's own ids: listed again at most every half minute, as
// Config draws often, and never read (accountsOf, hooks/config.tsx). None on Windows, whose app keeps them elsewhere
var accountsKept = { at: -Infinity, found: [] };
var accountsSaid = '';
var accountsGoing = false;
var accountIo = function ($) { return ({ list: function (path) { return $.fs.list(path).catch(function () { return []; }); }, read: function (path) { return readOr($, path); }, write: function (path, text) { return $.fs.write(path, text); } }); };
// Each account's list: read afresh (`fresh`) for Sync accounts, as a chat moved to a new conversation names another
var accountsRead = function ($_1) {
    var args_1 = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        args_1[_i - 1] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1], args_1, true), void 0, function ($, fresh) {
        var home, _a, _b, _c;
        var _d;
        if (fresh === void 0) { fresh = false; }
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0: return [4 /*yield*/, homeFolder($)];
                case 1:
                    home = _e.sent();
                    if (!(isWindows || !home)) return [3 /*break*/, 2];
                    _a = [];
                    return [3 /*break*/, 5];
                case 2:
                    _b = accountFolders;
                    _c = [accountIo($), "".concat(home, "/Library/Application Support")];
                    return [4 /*yield*/, $.env.get('CLAUDE_CODE_EXECPATH').catch(function () { return undefined; })];
                case 3: return [4 /*yield*/, _b.apply(void 0, _c.concat([(_d = (_e.sent())) !== null && _d !== void 0 ? _d : '', fresh]))];
                case 4:
                    _a = _e.sent();
                    _e.label = 5;
                case 5: return [2 /*return*/, _a];
            }
        });
    });
};
var accountsHere = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _a, now, home, _b, list, _c, _d;
    var _this = this;
    var _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                _b = [_f.sent()];
                return [4 /*yield*/, homeFolder($)];
            case 2:
                _a = _b.concat([_f.sent()]), now = _a[0], home = _a[1];
                if (isWindows || !home)
                    return [2 /*return*/, []];
                list = function () { return __awaiter(_this, void 0, void 0, function () {
                    var _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                _a = { at: now };
                                return [4 /*yield*/, accountsRead($)];
                            case 1: return [2 /*return*/, void (accountsKept = (_a.found = _b.sent(), _a))
                                // Outside the test kit they are listed beside Config's drawing, which is drawn again with them: listed first, hundreds of files
                                // read one after another, they held the tab back half a second on a quiet Mac and ten with many tasks at work
                            ];
                        }
                    });
                }); };
                if (!(now - accountsKept.at > 30000)) return [3 /*break*/, 5];
                if (!!isDrawTimed) return [3 /*break*/, 4];
                return [4 /*yield*/, list()];
            case 3:
                _f.sent();
                return [3 /*break*/, 5];
            case 4:
                if (!accountsGoing)
                    ((accountsGoing = true), void list().then(function () { return drawAgain($); }).catch(function () { return undefined; }).finally(function () { return (accountsGoing = false); }));
                _f.label = 5;
            case 5:
                _c = accountsOf;
                _d = [accountsKept.found];
                return [4 /*yield*/, $.env.get('CLAUDE_CODE_HOST_SESSION_ID').catch(function () { return undefined; })];
            case 6: return [2 /*return*/, _c.apply(void 0, _d.concat([(_e = (_f.sent())) !== null && _e !== void 0 ? _e : '']))];
        }
    });
}); };
var configShown = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _a;
    var _b;
    var _this = this;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _b = {};
                return [4 /*yield*/, versionsOf($).catch(function () { return ({ version: '' }); })];
            case 1:
                _b.version = (_c.sent()).version,
                    _b.check = __assign({}, updateCheck);
                return [4 /*yield*/, (function () { return __awaiter(_this, void 0, void 0, function () {
                        var known, stamp, _a;
                        var _b;
                        var _c;
                        return __generator(this, function (_d) {
                            switch (_d.label) {
                                case 0: return [4 /*yield*/, knowSource($).catch(function () { return undefined; })];
                                case 1:
                                    known = _d.sent();
                                    _a = stampOf;
                                    return [4 /*yield*/, readOr($, lookedPath())];
                                case 2:
                                    stamp = _a.apply(void 0, [_d.sent()]);
                                    _b = {
                                        where: known ? "".concat(known.where).concat(known.cannot ? ". ".concat(known.cannot.why.replace(/^./, function (c) { return c.toUpperCase(); })) : '') : '',
                                        lookedAt: (_c = stamp === null || stamp === void 0 ? void 0 : stamp.at) !== null && _c !== void 0 ? _c : 0,
                                        seen: isVersion(stamp === null || stamp === void 0 ? void 0 : stamp.version) ? stamp.version : ''
                                    };
                                    return [4 /*yield*/, nowOf($)];
                                case 3: return [2 /*return*/, (_b.now = _d.sent(),
                                        _b)];
                            }
                        });
                    }); })()];
            case 2:
                _b.updates = _c.sent();
                return [4 /*yield*/, Promise.all(TEXTS.map(function (text) { return __awaiter(_this, void 0, void 0, function () {
                        var _a, isOwn, isStale, path, body;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0: return [4 /*yield*/, inForce($, pluginRoot($), dir, text.path)];
                                case 1:
                                    _a = _b.sent(), isOwn = _a.isOwn, isStale = _a.isStale, path = _a.path, body = _a.text;
                                    return [2 /*return*/, { text: text, isOwn: isOwn, isStale: isStale, path: path, body: body }];
                            }
                        });
                    }); }))];
            case 3:
                _b.texts = _c.sent();
                return [4 /*yield*/, readConfig($, dir)];
            case 4:
                _b.config = _c.sent();
                return [4 /*yield*/, (function () { return __awaiter(_this, void 0, void 0, function () {
                        var _a, gate, kept, _b;
                        return __generator(this, function (_c) {
                            switch (_c.label) {
                                case 0: return [4 /*yield*/, gateOf($)];
                                case 1:
                                    _b = [_c.sent()];
                                    return [4 /*yield*/, validAllowed($)];
                                case 2:
                                    _a = _b.concat([_c.sent()]), gate = _a[0], kept = _a[1];
                                    return [2 /*return*/, { mode: gate.mode, unsealed: gate.unsealed, allowed: kept.valid.map(function (_a) {
                                                var host = _a.host, command = _a.command;
                                                return ({ host: host, command: command });
                                            }), unsealedAllowed: kept.unsealed, isAfar: isRunFromAfar, isLinux: isLinux }];
                            }
                        });
                    }); })()];
            case 5:
                _b.gate = _c.sent();
                return [4 /*yield*/, accountsHere($).catch(function () { return []; })];
            case 6:
                _b.accounts = _c.sent(),
                    _b.accountsSaid = accountsSaid;
                _a = configFailed;
                if (_a) return [3 /*break*/, 8];
                return [4 /*yield*/, readOr($, "".concat(dir, "/config.json")).then(function (text) {
                        try {
                            JSON.parse(text || '{}');
                            return '';
                        }
                        catch (_a) {
                            return "Codopus can't read ".concat(dir, "/config.json, so every setting is at its default. Fix the file or delete it.");
                        }
                    })];
            case 7:
                _a = (_c.sent());
                _c.label = 8;
            case 8: return [2 /*return*/, (
                // A config.json that does not read is said at once: until it is fixed every setting is as shipped
                _b.failed = _a,
                    _b)
                // Each act says what failed under the tab, logs it, and reads the settings again so the chat goes on with what is in force
            ];
        }
    });
}); };
// Each act says what failed under the tab, logs it, and reads the settings again so the chat goes on with what is in force
var configAct = function ($, what, act) {
    presses += 1;
    void act()
        .then(function (failed) {
        configFailed = failed ? "".concat(what, ": ").concat(failed).concat(/[.!?]$/.test(failed) ? '' : '.') : '';
    })
        .catch(function (err) {
        configFailed = "".concat(what, ": ").concat(String(err instanceof Error ? err.message : err).replace(/([^.!?])$/, '$1.'));
    })
        .then(function () { return __awaiter(_this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!configFailed) return [3 /*break*/, 2];
                    return [4 /*yield*/, log($, "config: ".concat(configFailed))];
                case 1:
                    _a.sent();
                    _a.label = 2;
                case 2: return [4 /*yield*/, loadSettings($)];
                case 3:
                    _a.sent();
                    redraw($);
                    return [2 /*return*/];
            }
        });
    }); });
};
var configActs = function ($) { return ({
    // Open file, beside Cancel while a text is edited in the tab: the edit there is left, and the person's own copy opens in their editor
    open: function (text) {
        return configAct($, "Couldn't open ".concat(text.name), function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                Object.assign(editing, { key: '', draft: '' });
                return [2 /*return*/, editText($, pluginRoot($), dir, text.path)];
            });
        }); });
    },
    // Edit opens the text in the tab itself; Save makes it the person's own copy
    edit: function (text, body) { return configAct($, '', function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
        return [2 /*return*/, void Object.assign(editing, { key: text.key, draft: body })];
    }); }); }); },
    save: function (text, body) {
        return configAct($, "Couldn't save ".concat(text.name), function () { return __awaiter(_this, void 0, void 0, function () {
            var failed, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!body.trim()) return [3 /*break*/, 2];
                        return [4 /*yield*/, saveText($, pluginRoot($), dir, text.path, body)];
                    case 1:
                        _a = _b.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        _a = 'the text was empty, so nothing changed';
                        _b.label = 3;
                    case 3:
                        failed = _a;
                        Object.assign(editing, { key: '', draft: '' });
                        return [2 /*return*/, failed];
                }
            });
        }); });
    },
    cancel: function () { return configAct($, '', function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
        return [2 /*return*/, void Object.assign(editing, { key: '', draft: '' })];
    }); }); }); },
    putBack: function (text) { return configAct($, "Couldn't reset ".concat(text.name), function () { return putBack($, dir, text.path); }); },
    set: function (key, value, role) {
        return configAct($, "Couldn't save the setting", function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, setConfig($, dir, key, value, role)];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); });
    },
    // A model as Config shows it: Same as most tasks for heavy work is Fable kept for when the person names it (lean.fable "named"), and
    // any model picked turns an older Config's Fable for every task (lean.fable "all") into Most tasks on Fable, so what runs stays
    model: function (role, value) {
        return configAct($, "Couldn't save the setting", function () { return __awaiter(_this, void 0, void 0, function () {
            var fable, _a, shipped;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = leanOf;
                        return [4 /*yield*/, readConfig($, dir)];
                    case 1:
                        fable = _a.apply(void 0, [_b.sent()]).fable;
                        shipped = function (one) { var _a; return (_a = ROLES.find(function (r) { return r.key === one; })) === null || _a === void 0 ? void 0 : _a.shipped; };
                        if (!(fable === 'all' && role !== 'work')) return [3 /*break*/, 3];
                        return [4 /*yield*/, setConfig($, dir, 'models', 'fable' === shipped('work') ? undefined : 'fable', 'work')];
                    case 2:
                        _b.sent();
                        _b.label = 3;
                    case 3:
                        if (!(role === 'heavy' && value === SAME)) return [3 /*break*/, 5];
                        return [4 /*yield*/, setConfig($, dir, 'models', undefined, 'heavy')];
                    case 4:
                        _b.sent();
                        return [2 /*return*/, setConfig($, dir, 'lean', 'named', 'fable')];
                    case 5: return [4 /*yield*/, setConfig($, dir, 'models', value === shipped(role) ? undefined : value, role)];
                    case 6:
                        _b.sent();
                        if (!(fable === 'all' || (fable === 'named' && role === 'heavy'))) return [3 /*break*/, 8];
                        return [4 /*yield*/, setConfig($, dir, 'lean', undefined, 'fable')];
                    case 7:
                        _b.sent();
                        _b.label = 8;
                    case 8: return [2 /*return*/];
                }
            });
        }); });
    },
    // When a task ends: one choice, written as the two keys, each on as shipped
    alerts: function (value) {
        return configAct($, "Couldn't save the setting", function () { return __awaiter(_this, void 0, void 0, function () {
            var one;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        one = (_a = ALERTS.find(function (a) { return a.value === value; })) !== null && _a !== void 0 ? _a : ALERTS[0];
                        return [4 /*yield*/, setConfig($, dir, 'sound', one.sound ? undefined : false)];
                    case 1:
                        _b.sent();
                        return [4 /*yield*/, setConfig($, dir, 'notifications', one.notifications ? undefined : false)];
                    case 2:
                        _b.sent();
                        return [2 /*return*/];
                }
            });
        }); });
    },
    more: function (isOpen) { return configAct($, '', function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
        return [2 /*return*/, void (configMore.isOpen = isOpen)];
    }); }); }); },
    // Admin commands: each choice is sealed as it is made, and one that takes something back makes every earlier seal void
    gateMode: function (mode) { return configAct($, "Couldn't save the setting", function () { return regate($, { mode: mode }); }); },
    gateRemove: function (host, command) { return configAct($, "Couldn't remove the command", function () { return regate($, { remove: { host: host, command: command } }); }); },
    memory: function (surface) { return void showMemory($, surface).catch(function (err) { return log($, "memory folder not opened: ".concat(String(err))); }); },
    syncAccounts: function () { return configAct($, "Couldn't sync the accounts", function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _a = syncAccounts;
                _b = [accountIo($)];
                return [4 /*yield*/, accountsRead($, true)];
            case 1: return [4 /*yield*/, _a.apply(void 0, _b.concat([_c.sent()]))];
            case 2: return [2 /*return*/, void ((accountsSaid = _c.sent()), (accountsKept.at = -Infinity))];
        }
    }); }); }); },
    // How often the look runs, or only at Check now: one choice, written as the two keys
    lookEvery: function (hours) {
        return configAct($, "Couldn't save the setting", function () { return __awaiter(_this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, setConfig($, dir, 'updates', hours ? undefined : false)];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, setConfig($, dir, 'updateEvery', hours && hours !== 1 ? hours : undefined)];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        }); });
    },
    // A press while a check runs does nothing: the tab shows it checking. It only looks; Config and the panel offer what it found
    check: function () {
        if (updateCheck.isChecking)
            return;
        presses += 1;
        Object.assign(updateCheck, { isChecking: true, said: '', isError: false, isOut: false });
        redraw($);
        void checkNow($)
            .catch(function (err) { return ({ text: "Couldn't check: ".concat(String(err instanceof Error ? err.message : err).slice(0, 160)), isError: true, isOut: false }); })
            .then(function (said) {
            Object.assign(updateCheck, { isChecking: false, said: said.text, isError: said.isError, isOut: Boolean(said.isOut) });
            presses += 1;
            redraw($);
        });
    },
}); };
