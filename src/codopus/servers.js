// The servers on this Mac: what listens on which port, from which folder, started by which chat, and the Servers tab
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
// ---- The servers on this Mac: what listens on which port, from which folder, started by which chat ----
var rows = function (text) { return text.split('\n').filter(Boolean); };
// The engine process of a chat, as `ps` shows its command (the program's path, then what it was given); the app itself is `Claude`.
// On Windows the engine is claude.exe, its path quoted where it holds a space, and the app Claude.exe
var isEngine = function (args) { return /^(?:(?! -).)*\/MacOS\/claude(?: |$)/.test(args) || /^"?(?:[^"]*[\\/])?claude\.exe"?(?:\s|$)/.test(args); };
// "node /long/path/.bin/next dev" reads as "node next dev"; on Windows a word may be quoted for its spaces, and a program's .exe goes
var short = function (args) {
    return isWindows
        ? __spreadArray([], args.matchAll(/"([^"]*)"|(\S+)/g), true).map(function (m) { var _a, _b; return (_b = (_a = m[1]) !== null && _a !== void 0 ? _a : m[2]) !== null && _b !== void 0 ? _b : ''; })
            .map(function (part) { var _a; return (isAbsPath(part) ? ((_a = part.split(/[\\/]/).pop()) !== null && _a !== void 0 ? _a : part).replace(/\.exe$/i, '') : part); })
            .join(' ')
            .slice(0, 50)
        : args
            .split(' ')
            .map(function (part) { var _a; return (part.startsWith('/') ? ((_a = part.split('/').pop()) !== null && _a !== void 0 ? _a : part) : part); })
            .join(' ')
            .slice(0, 50);
};
var scanServers = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var home, run, ports, pid, _a, _i, _b, _c, row, port, pids, folders, scratchRoot, _d, _e, table, _f, _g, _h, _j, id, one, _k, _l, _m, row, _o, _p, _q, row, m, above, chats, _r, _s, _t, _u, _v, entry, one, _w, _x, _y, _z, _0, name_1, seen, _1, _2, kept, found, _3, ports_1, _4, id, list, folder, isScratch, isChats, port, chat, command, hasPages, place;
    var _this = this;
    var _5, _6, _7, _8, _9, _10, _11, _12, _13, _14, _15, _16, _17, _18, _19, _20, _21;
    return __generator(this, function (_22) {
        switch (_22.label) {
            case 0:
                scannedAt = Date.now();
                return [4 /*yield*/, homeFolder($)];
            case 1:
                home = (_5 = (_22.sent())) !== null && _5 !== void 0 ? _5 : '';
                run = function (argv) { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, runOn($, argv).catch(function () { return undefined; })];
                        case 1: return [2 /*return*/, (_b = (_a = (_c.sent())) === null || _a === void 0 ? void 0 : _a.stdout) !== null && _b !== void 0 ? _b : ''
                            // lsof -F prints one field a line: p<pid>, then n<address:port> for each socket of that process
                        ];
                    }
                }); }); };
                ports = new Map();
                pid = 0;
                if (!isWindows) return [3 /*break*/, 3];
                _a = windowsPortsOf;
                return [4 /*yield*/, run(['netstat', '-ano'])];
            case 2:
                ports = _a.apply(void 0, [_22.sent()]);
                return [3 /*break*/, 7];
            case 3:
                _i = 0;
                _c = rows;
                return [4 /*yield*/, run(['lsof', '-nP', '-iTCP', '-sTCP:LISTEN', '-Fpn'])];
            case 4:
                _b = _c.apply(void 0, [_22.sent()]);
                _22.label = 5;
            case 5:
                if (!(_i < _b.length)) return [3 /*break*/, 7];
                row = _b[_i];
                if (row.startsWith('p'))
                    pid = Number(row.slice(1));
                port = row.startsWith('n') ? row.slice(row.lastIndexOf(':') + 1) : '';
                if (port && !((_6 = ports.get(pid)) === null || _6 === void 0 ? void 0 : _6.includes(port)))
                    ports.set(pid, __spreadArray(__spreadArray([], ((_7 = ports.get(pid)) !== null && _7 !== void 0 ? _7 : []), true), [port], false));
                _22.label = 6;
            case 6:
                _i++;
                return [3 /*break*/, 5];
            case 7:
                if (!ports.size)
                    return [2 /*return*/, update($, servers, function () { return []; })];
                pids = __spreadArray([], ports.keys(), true).join(',');
                folders = new Map();
                if (!isWindows) return [3 /*break*/, 9];
                _e = slashed;
                return [4 /*yield*/, $.env.get('CLAUDE_CODE_TMPDIR').catch(function () { return undefined; })];
            case 8:
                _d = _e.apply(void 0, [(_8 = (_22.sent())) !== null && _8 !== void 0 ? _8 : '']).replace(/\/+$/, '') || 'C:/tmp';
                return [3 /*break*/, 10];
            case 9:
                _d = '';
                _22.label = 10;
            case 10:
                scratchRoot = _d;
                table = new Map();
                if (!isWindows) return [3 /*break*/, 15];
                _f = 0;
                _h = windowsProcsOf;
                return [4 /*yield*/, run(__spreadArray(__spreadArray([], POWERSHELL, true), [WINDOWS_PROCS], false))];
            case 11:
                _g = _h.apply(void 0, [_22.sent()]);
                _22.label = 12;
            case 12:
                if (!(_f < _g.length)) return [3 /*break*/, 14];
                _j = _g[_f], id = _j[0], one = _j[1];
                table.set(id, { parent: one.parent, path: one.args || one.path });
                if (ports.has(id))
                    folders.set(id, windowsFolderOf(one.args, home, scratchRoot));
                _22.label = 13;
            case 13:
                _f++;
                return [3 /*break*/, 12];
            case 14: return [3 /*break*/, 23];
            case 15:
                _k = 0;
                _m = rows;
                return [4 /*yield*/, run(['lsof', '-a', '-d', 'cwd', '-Fpn', '-p', pids])];
            case 16:
                _l = _m.apply(void 0, [_22.sent()]);
                _22.label = 17;
            case 17:
                if (!(_k < _l.length)) return [3 /*break*/, 19];
                row = _l[_k];
                if (row.startsWith('p'))
                    pid = Number(row.slice(1));
                else if (row.startsWith('n'))
                    folders.set(pid, row.slice(1));
                _22.label = 18;
            case 18:
                _k++;
                return [3 /*break*/, 17];
            case 19:
                _o = 0;
                _q = rows;
                return [4 /*yield*/, run(['ps', '-A', '-o', 'pid=,ppid=,args='])];
            case 20:
                _p = _q.apply(void 0, [_22.sent()]);
                _22.label = 21;
            case 21:
                if (!(_o < _p.length)) return [3 /*break*/, 23];
                row = _p[_o];
                m = /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(row);
                if (m)
                    table.set(Number(m[1]), { parent: Number(m[2]), path: (_9 = m[3]) !== null && _9 !== void 0 ? _9 : '' });
                _22.label = 22;
            case 22:
                _o++;
                return [3 /*break*/, 21];
            case 23:
                above = function (from, test) {
                    var _a, _b;
                    var at = (_b = (_a = table.get(from)) === null || _a === void 0 ? void 0 : _a.parent) !== null && _b !== void 0 ? _b : 0;
                    for (var hops = 0; at > 1 && hops < 15; hops += 1) {
                        var one = table.get(at);
                        if (!one)
                            return 0;
                        if (test(one.path))
                            return at;
                        at = one.parent;
                    }
                    return 0;
                };
                chats = new Map();
                _r = 0;
                _u = (_t = $.fs).list;
                _v = "".concat;
                return [4 /*yield*/, configDir($)];
            case 24: return [4 /*yield*/, _u.apply(_t, [_v.apply("", [_22.sent(), "/sessions"])]).catch(function () { return []; })];
            case 25:
                _s = _22.sent();
                _22.label = 26;
            case 26:
                if (!(_r < _s.length)) return [3 /*break*/, 30];
                entry = _s[_r];
                if (!entry.name.endsWith('.json'))
                    return [3 /*break*/, 29];
                _x = (_w = JSON).parse;
                _y = readOr;
                _z = [$];
                _0 = "".concat;
                return [4 /*yield*/, configDir($)];
            case 27: return [4 /*yield*/, _y.apply(void 0, _z.concat([_0.apply("", [_22.sent(), "/sessions/"]).concat(entry.name)]))];
            case 28:
                one = _x.apply(_w, [(_22.sent()) || '{}']);
                name_1 = one.name || ((_10 = one.cwd) !== null && _10 !== void 0 ? _10 : '').split('/').pop() || 'unnamed';
                if (one.pid)
                    chats.set(String(one.pid), name_1);
                if (one.sessionId)
                    chats.set(one.sessionId, name_1);
                _22.label = 29;
            case 29:
                _r++;
                return [3 /*break*/, 26];
            case 30:
                _2 = (_1 = JSON).parse;
                return [4 /*yield*/, readOr($, "".concat(dir, "/servers.json"))];
            case 31:
                seen = _2.apply(_1, [(_22.sent()) || '{}']);
                kept = {};
                found = [];
                for (_3 = 0, ports_1 = ports; _3 < ports_1.length; _3++) {
                    _4 = ports_1[_3], id = _4[0], list = _4[1];
                    folder = (_11 = folders.get(id)) !== null && _11 !== void 0 ? _11 : '';
                    isScratch = folder.startsWith('/private/tmp/') || folder.startsWith('/tmp/') || Boolean(scratchRoot && folder.toLowerCase().startsWith("".concat(scratchRoot.toLowerCase(), "/")));
                    isChats = isWindows && Boolean(above(id, isEngine));
                    if (!(folder.startsWith("".concat(home, "/")) || isScratch || isChats) || folder.startsWith("".concat(home, "/Library")) || isEngine((_13 = (_12 = table.get(id)) === null || _12 === void 0 ? void 0 : _12.path) !== null && _13 !== void 0 ? _13 : ''))
                        continue;
                    port = (_14 = list[0]) !== null && _14 !== void 0 ? _14 : '';
                    chat = (_18 = (_15 = chats.get(String(above(id, isEngine)))) !== null && _15 !== void 0 ? _15 : chats.get((_17 = (_16 = /[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/.exec(folder)) === null || _16 === void 0 ? void 0 : _16[0]) !== null && _17 !== void 0 ? _17 : '')) !== null && _18 !== void 0 ? _18 : seen["".concat(id, ":").concat(port)];
                    if (chat)
                        kept["".concat(id, ":").concat(port)] = chat;
                    command = short((_20 = (_19 = table.get(id)) === null || _19 === void 0 ? void 0 : _19.path) !== null && _20 !== void 0 ? _20 : '');
                    hasPages = !NO_PAGES.test(command);
                    place = isScratch ? ((_21 = folder.split('/').pop()) !== null && _21 !== void 0 ? _21 : '') : folder.replace("".concat(home, "/Documents/GitHub/"), '').replace("".concat(home, "/"), '~/');
                    found.push({
                        pid: id,
                        port: port,
                        url: hasPages ? "http://localhost:".concat(port) : '',
                        about: [hasPages ? '' : command.split(' ')[0], place, chat].filter(Boolean).join(' · '),
                    });
                }
                found.sort(function (a, b) { return Number(a.port) - Number(b.port); });
                if (!(JSON.stringify(kept) !== JSON.stringify(seen))) return [3 /*break*/, 33];
                return [4 /*yield*/, $.fs.write("".concat(dir, "/servers.json"), JSON.stringify(kept))];
            case 32:
                _22.sent();
                _22.label = 33;
            case 33: return [4 /*yield*/, update($, servers, function () { return found; })];
            case 34:
                _22.sent();
                return [2 /*return*/];
        }
    });
}); };
// Looks at the servers again while their panel is open, every SERVERS_EVERY (and at once as it is shown again); each look redraws it
var SERVERS_EVERY = 10000;
var serversAt = -Infinity;
var refresh = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var open, now;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
            case 1:
                open = _a.sent();
                if (!open.some(function (one) { return one.id === PANE && one.isShown; }))
                    return [2 /*return*/, void (serversAt = -Infinity)];
                return [4 /*yield*/, nowOf($)];
            case 2:
                now = _a.sent();
                if (now - serversAt < SERVERS_EVERY - TICK / 2)
                    return [2 /*return*/];
                serversAt = now;
                return [4 /*yield*/, scanServers($)
                    // Its own value, which only the Servers tab reads: the panel is not drawn again with it
                ];
            case 3:
                _a.sent();
                // Its own value, which only the Servers tab reads: the panel is not drawn again with it
                return [4 /*yield*/, update($, servers, function (list) { return __spreadArray([], list, true); })];
            case 4:
                // Its own value, which only the Servers tab reads: the panel is not drawn again with it
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
var stopServer = function ($, pid) { return __awaiter(_this, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: 
            // (on Windows with every process it started: Windows has no gentle stop for a program without a window)
            return [4 /*yield*/, runOn($, isWindows ? ['taskkill', '/PID', String(pid), '/T', '/F'] : ['kill', String(pid)]).catch(function (err) { return log($, "server ".concat(pid, " not stopped: ").concat(String(err))); })];
            case 1:
                // (on Windows with every process it started: Windows has no gentle stop for a program without a window)
                _a.sent();
                return [4 /*yield*/, $.clock.sleep(700)];
            case 2:
                _a.sent();
                return [4 /*yield*/, scanServers($)];
            case 3:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
var serversTabHooks = function (on) {
    // The servers panel: one block per server with its link, where it runs and which chat started it; nothing is cut off
    on('ui.render', { component: 'Pane', requestId: PANE }, function ($, e) { return __awaiter(_this, void 0, void 0, function () {
        var _a, Box, Button, Link, Text, found;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = uiOf($, e), Box = _a.Box, Button = _a.Button, Link = _a.Link, Text = _a.Text;
                    if (!!scannedAt) return [3 /*break*/, 2];
                    return [4 /*yield*/, scanServers($).catch(function (err) { return log($, "servers not read: ".concat(String(err))); })];
                case 1:
                    _b.sent();
                    _b.label = 2;
                case 2: return [4 /*yield*/, read($, tick)];
                case 3:
                    _b.sent();
                    return [4 /*yield*/, read($, servers)];
                case 4:
                    found = _b.sent();
                    return [2 /*return*/, (<Box flexDirection="column" gap={1}>
        {found.length === 0 && <Text dimColor>No servers are running from your folders.</Text>}
        {found.map(function (one) { return (<Box key={"server-".concat(one.pid)} flexDirection="row" alignItems="flex-start" gap={1}>
            <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
              <Text wrap="wrap">{one.url ? <Link href={one.url} label={"localhost:".concat(one.port)}/> : "Serving on port ".concat(one.port)}</Text>
              <Text dimColor wrap="wrap">{one.about}</Text>
            </Box>
            <Box flexShrink={0}>
              <Button key={"kill-".concat(one.pid)} label="Stop" onPress={function () { return void stopServer($, one.pid); }}/>
            </Box>
          </Box>); })}
      </Box>)];
            }
        });
    }); }).catch(function ($, e, next) { return (next.called ? next(e) : tabFailed($, e, next.error)); });
};
