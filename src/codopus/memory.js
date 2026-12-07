// Memory files in tabs of the mod's own, links to them in the chat's replies, and Config's Memory, which opens the folder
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
// ---- Memory files in tabs of the mod's own: the app's file pane opens only the session's folders, and it never lets ~/.claude
// in (the app's list of protected places), so a memory path in a reply is the mod's link to answer ----
var MEMORY_PANE = 'memory-';
var MEMORY_PANES = 3;
// What a memory path is in a reply: the folder spelled in full or from ~, up to a space, a quote, a bracket, a backtick or markup
var memoryPathIn = function () { return new RegExp("(?:".concat(dir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), "|").concat(dir.replace(/\/\.claude\/codopus$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), "/\\.claude/claudopus|~/\\.claude/c(?:laud|od)opus)/[^\\s`()\\[\\]<>\"'*|~]+"), 'g'); };
// A path into the memory folder from ~ or by the folder's name before Codopus, as the folder itself
var memoryOwn = function (path) {
    var home = dir.replace(/\/\.claude\/codopus$/, '');
    var old = "".concat(home, "/.claude/claudopus");
    var own = path.replace(/^~\/\.claude\/c(?:laud|od)opus(?=\/|$)/, dir);
    return own === old || own.startsWith("".concat(old, "/")) ? "".concat(dir).concat(own.slice(old.length)) : own;
};
// (a Windows path from its drive, C:/Users/x, as file:///C:/Users/x)
var memoryHref = function (path) { return "file://".concat(/^[A-Za-z]:\//.test(dir) ? '/' : '').concat(encodeURI(memoryOwn(path))); };
// A reply's memory paths made links of the mod's: a link to one, a code span that is one path and a bare path. Other code stays as
// it is, a fence still open to the end too
var memoryLinked = function (text) {
    var hrefs = [];
    // A path's line and column (a.md:12) are not the file's
    var at = function (path) {
        var href = memoryHref(path.replace(/(?::\d+){1,2}$/, ''));
        if (!hrefs.includes(href) && href.length <= 2048)
            hrefs.push(href);
        return href;
    };
    var path = memoryPathIn().source;
    var whole = new RegExp("^".concat(path, "$"));
    var one = new RegExp("\\[([^\\]]*)\\]\\((".concat(path, ")\\)|(^|[^\\w/(\\[])(").concat(path, ")"), 'g');
    var linked = text
        .split(/(```[\s\S]*?(?:```|$)|~~~[\s\S]*?(?:~~~|$)|`[^`\n]*`)/)
        .map(function (part, i) {
        if (i % 2)
            return part.length > 2 && part.startsWith('`') && !part.startsWith('``') && whole.test(part.slice(1, -1)) ? "[".concat(part, "](").concat(at(part.slice(1, -1)), ")") : part;
        return part.replace(one, function (all, label, linkTo, lead, bare) {
            var _a, _b;
            if (linkTo)
                return "[".concat(label, "](").concat(at(linkTo), ")");
            if (!bare)
                return all;
            // A sentence's last mark is not the path's
            var tail = (_b = (_a = bare.match(/[.,;:!?_]+$/)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : '';
            var clean = bare.slice(0, bare.length - tail.length);
            return "".concat(lead, "[").concat(clean, "](").concat(at(clean), ")").concat(tail);
        });
    })
        .join('');
    return { text: linked, hrefs: hrefs };
};
// Which memory file a pressed link is, or '' for any other link
var memoryPressed = function (href) {
    var path = href.replace(/^file:\/\//, '').replace(/^\/(?=[A-Za-z]:\/)/, '');
    try {
        path = decodeURI(path);
    }
    catch (_a) { }
    path = memoryOwn(path);
    return dir && path.startsWith("".concat(dir, "/")) && !path.split('/').includes('..') ? path : '';
};
var memoryPaneOf = function (path) {
    // Two paths that spell alike once cleaned are told apart by a mark of the whole path
    var id = "".concat(MEMORY_PANE).concat(path.slice(dir.length + 1).replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 44));
    return "".concat(id, "-").concat(mark(path).replace(/\D/g, '').slice(-12));
};
// The file each memory tab shows, by its tab, and what it held when it was opened
var memoryPanes = new Map();
var memoryText = new Map();
// What a memory path holds: a file's text, or a folder's entries as links; '' when it is not there
var memoryRead = function ($, path) { return __awaiter(_this, void 0, void 0, function () {
    var text, entries;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, $.fs.read(path).catch(function () { return undefined; })];
            case 1:
                text = _a.sent();
                if (text !== undefined)
                    return [2 /*return*/, text];
                return [4 /*yield*/, $.fs.list(path).catch(function () { return []; })];
            case 2:
                entries = _a.sent();
                return [2 /*return*/, entries.length ? "# ".concat(fileName(path), "\n\n").concat(entries.map(function (one) { return "- [".concat(one.name, "](").concat(memoryHref("".concat(path, "/").concat(one.name)), ")"); }).join('\n'), "\n") : ''];
        }
    });
}); };
// A memory link pressed: a result's own path opens that result's tab, any other file a tab of its own, named after its heading
var openMemory = function ($, path) {
    presses += 1;
    void comingTab((function () { return __awaiter(_this, void 0, void 0, function () {
        var report, _a, id, text, open, closed, _i, closed_1, pane, left, _b, _c, one, heading;
        var _d, _e, _f;
        return __generator(this, function (_g) {
            switch (_g.label) {
                case 0:
                    report = (_d = path.slice(dir.length + 1).match(/^reports\/([^/]+)/)) === null || _d === void 0 ? void 0 : _d[1];
                    _a = report;
                    if (!_a) return [3 /*break*/, 2];
                    return [4 /*yield*/, ownReports($)];
                case 1:
                    _a = (_g.sent()).some(function (one) { return one.id === report; });
                    _g.label = 2;
                case 2:
                    if (_a)
                        return [2 /*return*/, openReport($, report)];
                    id = memoryPaneOf(path);
                    return [4 /*yield*/, memoryRead($, path)];
                case 3:
                    text = _g.sent();
                    memoryPanes.set(id, path);
                    memoryText.set(id, text);
                    return [4 /*yield*/, $.ui.panes()];
                case 4:
                    open = (_g.sent()).filter(function (pane) { return pane.id.startsWith(MEMORY_PANE) && pane.id !== id; });
                    closed = open.slice(0, Math.max(0, open.length - (MEMORY_PANES - 1)));
                    _i = 0, closed_1 = closed;
                    _g.label = 5;
                case 5:
                    if (!(_i < closed_1.length)) return [3 /*break*/, 8];
                    pane = closed_1[_i];
                    return [4 /*yield*/, $.ui.close({ id: pane.id }).catch(function () { return undefined; })
                        // Only the open tabs' files are kept: a tab closed is read again when its link is pressed again
                    ];
                case 6:
                    _g.sent();
                    _g.label = 7;
                case 7:
                    _i++;
                    return [3 /*break*/, 5];
                case 8:
                    left = new Set(__spreadArray([id], open.filter(function (pane) { return !closed.includes(pane); }).map(function (pane) { return pane.id; }), true));
                    for (_b = 0, _c = __spreadArray([], memoryPanes.keys(), true); _b < _c.length; _b++) {
                        one = _c[_b];
                        if (!left.has(one))
                            (memoryPanes.delete(one), memoryText.delete(one));
                    }
                    heading = (_f = (_e = text.match(/^#\s+(.+)$/m)) === null || _e === void 0 ? void 0 : _e[1]) === null || _f === void 0 ? void 0 : _f.trim();
                    // The memory folder itself is named Memory, as in Config; else its heading would read 'codopus' beside the panel's tab
                    return [4 /*yield*/, front($, id, path === dir ? 'Memory' : cut(heading || fileName(path), 30))];
                case 9:
                    // The memory folder itself is named Memory, as in Config; else its heading would read 'codopus' beside the panel's tab
                    _g.sent();
                    redraw($);
                    return [2 /*return*/];
            }
        });
    }); })()).catch(function (err) { return log($, "memory file ".concat(path, " not opened: ").concat(String(err))); });
};
// Memory, in Config: the folder the mod keeps everything in (index, briefs, words, results), opened in Finder on the Mac the chat runs on
// A terminal, or a chat run over ssh, has no Finder the person can see: there the folder opens as a tab of the panel, each file a link
var showMemory = function ($, surface) { return __awaiter(_this, void 0, void 0, function () {
    var opened;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (isRunFromAfar || surface === 'terminal' || !hasDesktop)
                    return [2 /*return*/, openMemory($, dir)];
                return [4 /*yield*/, openOn($, dir)];
            case 1:
                opened = _a.sent();
                if (!(opened.exitCode !== 0)) return [3 /*break*/, 3];
                return [4 /*yield*/, log($, "memory folder not opened: ".concat(opened.stderr))];
            case 2:
                _a.sent();
                _a.label = 3;
            case 3: return [2 /*return*/];
        }
    });
}); };
// ---- Every chat on this Mac in memory: bin/catch-up saves the words of chats no chat saved itself and each chat's work (what its
// helpers were asked and reported, what connected tools returned, the documents it wrote), so recall finds them all.
// Each chat starts it; it keeps its own lock and its own pause between runs, so one runs at a time and no more often than that.
// In a session of its own, so it outlives the chat, at a low priority ----
var CATCH_UP_AFTER = 60000;
var CATCH_UP_EVERY = 10 * 60000;
// (not started at all while its own stamp says it ran lately: every open chat asked every ten minutes, and each ask started five
// programs that left at once. The stamp is bin/catch-up's own, caught/last-<the start of the projects folder's md5>, good for 540 s)
var catchUpStamp = '';
var startCatchUp = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var projects, _a, r_1, stamp, _b, now, _c, words, r, _d;
    var _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                if (!dir)
                    return [2 /*return*/];
                _a = "".concat;
                return [4 /*yield*/, configDir($)];
            case 1:
                projects = _a.apply("", [_g.sent(), "/projects"]);
                if (!!catchUpStamp) return [3 /*break*/, 3];
                return [4 /*yield*/, runOn($, ['/usr/bin/perl', '-MDigest::MD5=md5_hex', '-e', 'print substr(md5_hex($ARGV[0]), 0, 12)', projects]).catch(function () { return undefined; })];
            case 2:
                r_1 = _g.sent();
                if ((r_1 === null || r_1 === void 0 ? void 0 : r_1.exitCode) === 0 && /^[0-9a-f]{12}$/.test(r_1.stdout))
                    catchUpStamp = "".concat(dir, "/caught/last-").concat(r_1.stdout);
                _g.label = 3;
            case 3:
                if (!catchUpStamp) return [3 /*break*/, 5];
                return [4 /*yield*/, $.fs.stat(catchUpStamp).catch(function () { return undefined; })];
            case 4:
                _b = ((_f = (_e = (_g.sent())) === null || _e === void 0 ? void 0 : _e.mtimeMs) !== null && _f !== void 0 ? _f : 0);
                return [3 /*break*/, 6];
            case 5:
                _b = 0;
                _g.label = 6;
            case 6:
                stamp = _b;
                if (!stamp) return [3 /*break*/, 8];
                return [4 /*yield*/, nowOf($)];
            case 7:
                _c = _g.sent();
                return [3 /*break*/, 9];
            case 8:
                _c = 0;
                _g.label = 9;
            case 9:
                now = _c;
                if (stamp && now >= stamp && now - stamp < 540000)
                    return [2 /*return*/];
                words = [dir, "".concat(pluginRoot($), "/bin/catch-up"), dir, projects];
                if (!isWindows) return [3 /*break*/, 11];
                return [4 /*yield*/, startOnWindows($, CATCH_UP_WINDOWS, words)];
            case 10:
                _d = _g.sent();
                return [3 /*break*/, 13];
            case 11: return [4 /*yield*/, runOn($, __spreadArray(['/bin/sh', '-c', CATCH_UP_START, 'sh'], words, true))];
            case 12:
                _d = _g.sent();
                _g.label = 13;
            case 13:
                r = _d;
                if (!(r.exitCode !== 0)) return [3 /*break*/, 15];
                return [4 /*yield*/, log($, "chats not caught up: ".concat(r.stderr.slice(0, 200)))];
            case 14:
                _g.sent();
                _g.label = 15;
            case 15: return [2 /*return*/];
        }
    });
}); };
// The chat's lines as last drawn on the desktop, by line, the newest last
var linesShown = new Map();
var LINES_SHOWN = 200;
var memoryHooks = function (on) {
    // Codopus's own line that starts the turn a question is said in (colours.tsx, waitsSoon) is drawn as nothing: the person
    // sees the question under it, not what asked for it
    on('ui.render', { component: 'UserMessage' }, function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var Box;
        return __generator(this, function (_a) {
            if (isOff || e.props.origin.kind !== 'plugin' || (!e.props.text.startsWith(WAITS_NOW) && !e.props.text.startsWith(RESULT_NOW)))
                return [2 /*return*/, next(e)];
            Box = uiOf($, e).Box;
            return [2 /*return*/, <Box />];
        });
    }); });
    // A reply as the chat shows it. One that names a memory file: its links to memory open the mod's tab, since the app's file pane refuses ~/.claude. The
    // terminal opens such a path itself, so it keeps its own drawing
    on('ui.render', { component: 'AssistantMessage' }, function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var made;
        var _this = this;
        return __generator(this, function (_a) {
            made = (function () { return __awaiter(_this, void 0, void 0, function () {
                var Box, drawn, waits, _a, ui;
                var _this = this;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            // The line that ends a turn the chat had nothing to say in (a paused task's notice, NO_ANSWER) is drawn as nothing
                            if (!isOff && !e.props.isSummary && e.props.text.trim() === NO_ANSWER) {
                                Box = uiOf($, e).Box;
                                return [2 /*return*/, <Box key={"quiet-".concat(mark(e.requestId))}/>];
                            }
                            drawn = function (e_1) {
                                var args_1 = [];
                                for (var _i = 1; _i < arguments.length; _i++) {
                                    args_1[_i - 1] = arguments[_i];
                                }
                                return __awaiter(_this, __spreadArray([e_1], args_1, true), void 0, function (e, waits) {
                                    var _a, _b, _c, text, hrefs, _d, _e, Markdown;
                                    if (waits === void 0) { waits = []; }
                                    return __generator(this, function (_f) {
                                        switch (_f.label) {
                                            case 0:
                                                if (!(e.surface === 'terminal' || !dir || e.props.isSummary || !memoryPathIn().test(e.props.text))) return [3 /*break*/, 2];
                                                _a = withTaskBox;
                                                _b = [$, e];
                                                return [4 /*yield*/, next(e)];
                                            case 1: return [2 /*return*/, _a.apply(void 0, _b.concat([_f.sent(), uiOf($, e), waits]))];
                                            case 2:
                                                _c = memoryLinked(e.props.text), text = _c.text, hrefs = _c.hrefs;
                                                if (!!hrefs.length) return [3 /*break*/, 4];
                                                _d = withTaskBox;
                                                _e = [$, e];
                                                return [4 /*yield*/, next(e)];
                                            case 3: return [2 /*return*/, _d.apply(void 0, _e.concat([_f.sent(), uiOf($, e), waits]))];
                                            case 4:
                                                Markdown = uiOf($, e).Markdown;
                                                return [2 /*return*/, withTaskBox($, e, (<Markdown key={"memory-reply-".concat(mark(e.requestId))} text={text} pressableLinks={hrefs.slice(0, 256)} onLinkPress={function (link) {
                                                            var path = memoryPressed(link.href);
                                                            if (path)
                                                                openMemory($, path);
                                                        }}/>), uiOf($, e), waits)];
                                        }
                                    });
                                });
                            };
                            if (!e.props.isSummary) return [3 /*break*/, 1];
                            _a = undefined;
                            return [3 /*break*/, 3];
                        case 1: return [4 /*yield*/, waitsIn($, e, uiOf($, e)).catch(function (err) { return (void log($, "what waits not drawn in the chat: ".concat(String(err))), undefined); })];
                        case 2:
                            _a = _b.sent();
                            _b.label = 3;
                        case 3:
                            waits = _a;
                            if (!waits)
                                return [2 /*return*/, drawn(e)];
                            if (waits.rest)
                                return [2 /*return*/, drawn(__assign(__assign({}, e), { props: __assign(__assign({}, e.props), { text: waits.rest }) }), waits.blocks)];
                            ui = uiOf($, e);
                            return [2 /*return*/, (<ui.Box key={"waits-".concat(mark(e.requestId))} flexDirection="column" gap={1}>
        {waitsDrawn(ui, waits.blocks)}
      </ui.Box>)];
                    }
                });
            }); })();
            if (e.surface !== 'desktop')
                return [2 /*return*/, made];
            return [2 /*return*/, firstOrShown($, made.then(function (drawing) { var _a; return (linesShown.delete(e.requestId), linesShown.set(e.requestId, drawing), linesShown.size > LINES_SHOWN && linesShown.delete((_a = linesShown.keys().next().value) !== null && _a !== void 0 ? _a : ''), drawing); }), linesShown.get(e.requestId))];
        });
    }); });
    // A memory file opened as a tab of its own; the links in it to other memory files open there too
    on('ui.render', { component: 'Pane' }, function ($, e, next) { return __awaiter(_this, void 0, void 0, function () {
        var _a, Box, Button, Markdown, Text, path, held, _b, text, hrefs;
        var _c, _d;
        return __generator(this, function (_e) {
            if (!((_c = e.requestId) === null || _c === void 0 ? void 0 : _c.startsWith(MEMORY_PANE)))
                return [2 /*return*/, next(e)];
            _a = uiOf($, e), Box = _a.Box, Button = _a.Button, Markdown = _a.Markdown, Text = _a.Text;
            path = memoryPanes.get(e.requestId);
            if (!path)
                return [2 /*return*/, <Text dimColor>Press the link in the chat again to open this file.</Text>];
            held = (_d = memoryText.get(e.requestId)) !== null && _d !== void 0 ? _d : '';
            _b = memoryLinked(held.length > REPORT_CHARS ? "".concat(held.slice(0, REPORT_CHARS), "\n\n\u2026") : held), text = _b.text, hrefs = _b.hrefs;
            return [2 /*return*/, (<Box flexDirection="column" gap={1} minHeight={e.props.scroll.bodyRows}>
        <Text dimColor wrap="wrap">{path}</Text>
        {held && e.surface === 'terminal' ? (
                    // The terminal writes each link's whole address beside its words, and the keys cannot reach a link: there the words stand
                    // alone and each file linked is a button under the text, which Tab reaches
                    <Box key="memory-terminal" flexDirection="column" gap={1}>
            {/^# [^\n]*\n\n(- \[[^\]]*\]\([^)]*\)\n?)+$/.test(held.trim() + '\n') ? null : <Markdown key={"memory-text-".concat(e.requestId)} text={text.replace(/\[([^\]]*)\]\((?:file:\/\/)?[^)]*\)/g, '$1')}/>}
            {(function () {
                            // Every memory file the text names, by a link of its own or by its path, once each
                            var named = __spreadArray([], new Set(__spreadArray(__spreadArray([], __spreadArray([], held.matchAll(/\]\(([^)\s]+)\)/g), true).map(function (m) { var _a; return (_a = m[1]) !== null && _a !== void 0 ? _a : ''; }), true), hrefs, true).map(function (href) { return memoryPressed(href); }).filter(Boolean)), true).slice(0, 200);
                            return named.length ? (<Box key="memory-links" flexDirection="column">
                  {named.map(function (to) { return <Button key={"memory-link-".concat(to)} label={to.slice(dir.length + 1)} plain onPress={function () { return openMemory($, to); }}/>; })}
                </Box>) : null;
                        })()}
          </Box>) : held ? (<Markdown key={"memory-text-".concat(e.requestId)} text={text} pressableLinks={hrefs.slice(0, 256)} onLinkPress={function (link) {
                            var to = memoryPressed(link.href);
                            if (to)
                                openMemory($, to);
                        }}/>) : (<Text dimColor>This file is no longer available.</Text>)}
      </Box>)];
        });
    }); }).catch(function ($, e, next) { return (next.called ? next(e) : tabFailed($, e, next.error)); });
};
