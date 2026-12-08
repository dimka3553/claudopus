"use strict";
// The world beneath the mod in every test: files in memory, the app's session tools, a cheap model; and small helpers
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
var __asyncValues = (this && this.__asyncValues) || function (o) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var m = o[Symbol.asyncIterator], i;
    return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function () { return this; }, i);
    function verb(n) { i[n] = o[n] && function (v) { return new Promise(function (resolve, reject) { v = o[n](v), settle(resolve, reject, v.done, v.value); }); }; }
    function settle(resolve, reject, d, v) { Promise.resolve(v).then(function(v) { resolve({ value: v, done: d }); }, reject); }
};
var __await = (this && this.__await) || function (v) { return this instanceof __await ? (this.v = v, this) : new __await(v); }
var __asyncGenerator = (this && this.__asyncGenerator) || function (thisArg, _arguments, generator) {
    if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
    var g = generator.apply(thisArg, _arguments || []), i, q = [];
    return i = Object.create((typeof AsyncIterator === "function" ? AsyncIterator : Object).prototype), verb("next"), verb("throw"), verb("return", awaitReturn), i[Symbol.asyncIterator] = function () { return this; }, i;
    function awaitReturn(f) { return function (v) { return Promise.resolve(v).then(f, reject); }; }
    function verb(n, f) { if (g[n]) { i[n] = function (v) { return new Promise(function (a, b) { q.push([n, v, a, b]) > 1 || resume(n, v); }); }; if (f) i[n] = f(i[n]); } }
    function resume(n, v) { try { step(g[n](v)); } catch (e) { settle(q[0][3], e); } }
    function step(r) { r.value instanceof __await ? Promise.resolve(r.value.v).then(fulfill, reject) : settle(q[0][2], r); }
    function fulfill(value) { resume("next", value); }
    function reject(value) { resume("throw", value); }
    function settle(f, v) { if (f(v), q.shift(), q.length) resume(q[0][0], q[0][1]); }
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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
var HOME = '/home/sam';
// The same person's profile on a Windows PC, and Git for Windows' bash there
var WINDOWS_HOME = 'C:\\Users\\sam';
var GIT_BASH = 'C:/Program Files/Git/bin/bash.exe';
// The mod's own folder on this machine: each area's tests are built into mods/codopus/hooks/tests/
// (on Windows a file URL's path is /D:/..., which names D:/...)
var PLUGIN = new URL('../..', import.meta.url).pathname.replace(/\/$/, '').replace(/^\/(?=[A-Za-z]:\/)/, '');
// Every test may take three minutes, not the kit's 5 seconds: the areas' files run side by side, and on a busy machine or GitHub's
// runner (two to three times as slow as a Mac) the longest scenarios passed or failed by the machine's load, not by the mod. Those
// that run the clock through hours fire the mod's timers each second of it, as in a chat: 10 to 20 seconds alone on a Mac, 30 to 60
// on GitHub's, where a minute's limit failed them, and a test that ran out took its whole file's results with it ("the file did
// not load"). SLOW is that limit, kept for the tests that name it
var SLOW = { timeoutMs: 180000 };
// The test now running, for the world's clock (below): the tests of a file run one after another
var driver;
// The tests of a long area run in pieces, each a process of its own beside the others (build.mjs's PIECES): a piece's file says
// which it is and how many there are. The build gives each test of the area its piece, so the pieces take about as long as each
// other (by src/codopus/tests/seconds.json); a test it could not name, one a loop makes, goes by its place, the nth to piece n
var PIECE = (_a = globalThis.codopusPiece) !== null && _a !== void 0 ? _a : [0, 1];
var PIECE_OF = {};
var declared = 0;
function test(name, options, body) {
    var _a;
    var at = declared++;
    if (((_a = PIECE_OF[name]) !== null && _a !== void 0 ? _a : at % PIECE[1]) !== PIECE[0])
        return;
    var run = (typeof options === 'function' ? options : body);
    var kept = function ($, on) { return ((driver = $), run($, on)); };
    if (typeof options === 'function')
        kitTest(name, SLOW, kept);
    else
        kitTest(name, __assign(__assign({}, SLOW), options), kept);
}
// A test of a parked feature (Talk, meetings.ts's TALK_PARKED): kept and type checked as it was, never run, until the feature is back
var parked = function (_name, _body) { return undefined; };
var MEMORY = "".concat(HOME, "/.claude/codopus");
// This Mac's keychain, there unless a test takes it away as a home of a trial chat's own has none
var KEYCHAIN = "".concat(HOME, "/Library/Keychains/login.keychain-db");
var composer = { kind: 'composer' };
var start = { cwd: '/repo', surface: 'desktop', isInteractive: true };
var PANE = {
    plugin: 'codopus',
    component: 'Pane',
    requestId: 'servers',
    props: { title: 'Servers', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
};
var BAND = {
    plugin: 'codopus',
    component: 'AbovePrompt',
    props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 10 }, view: {} },
};
var LIST = {
    plugin: 'codopus',
    component: 'Pane',
    requestId: 'codopus',
    props: { title: 'Codopus', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
};
// The most the engine's fs.read gives whole
var FS_READ_MOST = 4194304;
// The principles and working rules the mod ships
var PRINCIPLES = '# How I work with Claude\n\n## Principles\n\n1. My words are the spec.\n';
// The principles exactly as the mod ships them: the build puts the file's text in place of this line's string
var SHIPPED_PRINCIPLES = '<shipped: rules/CLAUDE.md>';
// The prompt each piece of work started with, as the mod left it
var prompts = [];
// The world beneath the mod: files in memory, the app's session tools, a cheap model
var world = function (on, options) {
    if (options === void 0) { options = {}; }
    var files = new Map();
    files.set(KEYCHAIN, '');
    // Someone already set up has an index.md; a new person has no memory folder at all
    if (!options.isNew)
        files.set("".concat(MEMORY, "/index.md"), '# Streams\n\nname | repo | session | state | summary\n\n');
    var titles = [];
    // Each request to a model, as asked
    var completed = [];
    var compacts = [];
    var opened = [];
    // Folders listed and panes opened, in the order they happened
    var events = [];
    // Each pane opened, with its tab's title
    var tabs = [];
    var stopped = [];
    var killed = [];
    var gitRan = [];
    var closed = [];
    var logged = [];
    var copied = [];
    // The terminal tabs opened beside the chat, by what they were opened with
    var terminals = [];
    // What the app's view tool was asked to show beside the chat; it refuses where the test lays ccd_view:refused
    var viewed = [];
    // What was sent on to an agent, what the mod wrote into an agent's chat, and what it submitted to this one
    var sent = [];
    var appended = [];
    var submitted = [];
    // (and what each of those carried for the chat's model to read with it)
    var submittedContext = [];
    // What the mod sent to an agent with $.session.send, which starts again one that has ended, as "<agent>: <text>"
    var resumed = [];
    var pressRuns = [];
    // How many lines the mod had written into chats as each SubagentHandback reached the engine
    var atHandback = [];
    var resumedAtHandback = [];
    // The model each step of a piece of work was sent to
    var stepped = [];
    // The model each Agent call reached the engine with, and each spawn was asked to start on (none: left to the agent's kind or parent)
    var agentModels = [];
    var asked = [];
    // and the kind of agent each spawn was asked to start as
    var types = [];
    var registered = [];
    // and the tools each kind is given, by its name
    var kindTools = {};
    var played = [];
    var notified = [];
    // What was handed to osascript
    var osa = [];
    var keychain = [];
    // What was handed to Codopus.app, the mod's own notifier
    var own = [];
    // The talking window: what was said aloud and not yet handed over, its watch waiting for it, and each window open until it ends
    var talkHeard = [];
    var talkNexts = [];
    var talkEnds = [];
    var hear = function (e) {
        var next = talkNexts.shift();
        if (next)
            next(JSON.stringify(e));
        else
            talkHeard.push(JSON.stringify(e));
    };
    // What was handed to open: a folder shown in Finder
    var shown = [];
    // What was handed to Tailscale to send to another device
    var dropped = [];
    // What was run over ssh, with what it was handed
    var sshed = [];
    // Each call of the leaderboard's functions, by name, with what it was sent
    var boarded = [];
    prompts.length = 0;
    var spawned = 0;
    var gateKeys = 0;
    var sleepers = [];
    // Whether each agent started ran in the background, as the engine was asked
    var backgrounds = [];
    var wake = function () { return void sleepers.splice(0).forEach(function (one) { return one(); }); };
    // What each Bash call that ran the admin runner found waiting for it: the grants, as bin/admin would read them
    var admins = [];
    // The kit's clock moves only as a test moves it: the mod's look at how late its timer comes is left out, unless a test asks for it
    // `windows`: a Windows PC, as the Claude app runs the engine there: no HOME, the person's profile, and Git for Windows' bash where
    // Claude Code finds it. Each command the mod runs is kept as it was sent (`windowsRuns`) and answered as the command it carries
    if (options.windows)
        files.set(GIT_BASH, '');
    mock.env(on, __assign(__assign(__assign({}, (options.windows ? { OS: 'Windows_NT', USERPROFILE: WINDOWS_HOME, HOME: '', SHELL: GIT_BASH.replace(/\//g, '\\') } : { HOME: HOME })), { CODOPUS_TIMING: 'test', CODOPUS_ASKS: 'bare' }), options.env));
    var kitClock = mock.clock(on, { now: 1700000000000 });
    // A hook of the mod follows each move of the clock, as in the app, where a drawing or a step of some task is never far: what the
    // mod's timers leave for a hook to send (sendHeld) goes then. A test that names `unseen` moves the clock bare, and brings the
    // hook itself, and every agent a message started while its clock moved is listed in `unseen`
    var moving = 0;
    var bare = function (ms) { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    moving += 1;
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, , 3, 4]);
                    return [4 /*yield*/, kitClock.advance(ms)];
                case 2: return [2 /*return*/, _a.sent()];
                case 3:
                    moving -= 1;
                    return [7 /*endfinally*/];
                case 4: return [2 /*return*/];
            }
        });
    }); };
    var clock = options.unseen
        ? __assign(__assign({}, kitClock), { advance: bare }) : __assign(__assign({}, kitClock), { 
        // (in moves of half a minute at most, each followed by its hook: a long move with none would be a chat where nothing ran)
        advance: (function (ms) { return __awaiter(void 0, void 0, void 0, function () {
            var left;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        left = ms;
                        _a.label = 1;
                    case 1:
                        if (!(left > 0)) return [3 /*break*/, 5];
                        return [4 /*yield*/, kitClock.advance(Math.min(left, 30000))];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, (driver === null || driver === void 0 ? void 0 : driver.session.measure({ context: {}, rateLimits: [], changed: [] }).catch(function () { return undefined; }))];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        left -= 30000;
                        return [3 /*break*/, 1];
                    case 5: return [2 /*return*/];
                }
            });
        }); }) });
    // What the engine draws where the mod draws nothing
    on('ui.render', function ($, e) {
        var Text = $.ui.resolve(e).Text;
        return <Text>the engine's own</Text>;
    });
    // Each path as the mod asked for it, on whichever system the kit runs. The kit on Windows gives it with backslashes and from a
    // drive: /home/sam/x comes as D:\home\sam\x, and the plugin's own files as D:\a\...\mods\codopus\x, which stay whole (by
    // the checkout's folder, as the kit's own plugin.root there is a copy in the temp folder). On a Mac or Linux a Windows PC's path
    // from a drive (C:/Users/sam/...) comes under the folder the kit runs in
    var inProfile = function ($, e) {
        var path = /^[A-Za-z]:\\/.test(e.path) ? e.path.replace(/\\/g, '/') : e.path;
        if (options.windows)
            return __assign(__assign({}, e), { path: path.replace(/^.*?\/(?=[A-Za-z]:\/)/, '').replace(/^[a-z](?=:)/, function (d) { return d.toUpperCase(); }) });
        var tops = [$.plugin.root, PLUGIN].map(function (one) { return one.replace(/\\/g, '/').replace(/\/mods\/codopus\/?$/, '').toLowerCase(); });
        return __assign(__assign({}, e), { path: /^[A-Za-z]:\//.test(path) && !tops.some(function (top) { return path.toLowerCase().startsWith(top); }) ? path.slice(2) : path });
    };
    on('fs.read', function (_, raw) {
        var _a, _b, _c, _d, _e, _f, _g;
        var e = inProfile(_, raw);
        // A picture's bytes, as base64, where the test gives them
        var bytes = (_a = options.bytes) === null || _a === void 0 ? void 0 : _a.call(options, e.path);
        if (bytes !== undefined)
            return { value: { base64: bytes } };
        // The octopus drawings, each an SVG naming its file, when a test asks for them
        var drawing = options.art ? (_b = /\/art\/([\w-]+)\.svg$/.exec(e.path)) === null || _b === void 0 ? void 0 : _b[1] : undefined;
        if (drawing)
            return { value: "<svg xmlns=\"http://www.w3.org/2000/svg\"><title>".concat(drawing, "</title></svg>") };
        // Or drawn as the mod's own are, where the test gives them
        var drawn = (_c = options.drawings) === null || _c === void 0 ? void 0 : _c.call(options, (_e = (_d = /\/art\/([\w-]+)\.svg$/.exec(e.path)) === null || _d === void 0 ? void 0 : _d[1]) !== null && _e !== void 0 ? _e : '');
        if (drawn !== undefined)
            return { value: drawn };
        // The texts the mod ships; a copy of one in the memory folder is the person's own, kept in files
        var isShipped = !e.path.startsWith(MEMORY);
        if (isShipped && e.path.endsWith('roles/chat.md'))
            return { value: (_f = options.chatRole) !== null && _f !== void 0 ? _f : 'CHAT ROLE' };
        if (isShipped && e.path.endsWith('roles/work.md'))
            return { value: 'WORK ROLE; an admin command runs through `{admin}`; a key runs as `{secret} NAME`; main is reached through `{release}`; a file goes into a page through `{pane-file}`; a page is drawn by `{picture}`; a heavy command runs through `{turn}`' };
        if (isShipped && e.path.endsWith('rules/CLAUDE.md'))
            return { value: options.shipped ? SHIPPED_PRINCIPLES : PRINCIPLES };
        if (isShipped && options.changelog !== undefined && e.path.endsWith('/CHANGELOG.md'))
            return { value: options.changelog };
        // A release on GitHub, where the test gives one: the mod's folder is a main checkout, whose version a reload loads
        if (options.release && e.path.endsWith('/.git/HEAD'))
            return { value: 'ref: refs/heads/main\n' };
        if (e.path.endsWith('.claude-plugin/plugin.json'))
            return { value: (_g = files.get('manifest')) !== null && _g !== void 0 ? _g : '{ "name": "codopus", "version": "0.1.0" }' };
        var text = files.get(e.path);
        if (text === undefined)
            throw new Error("ENOENT ".concat(e.path));
        // As the engine: no file over 4 MB is given whole
        if (text.length > FS_READ_MOST)
            throw new Error("".concat(e.path, " refused: the file is over the ").concat(FS_READ_MOST, "-byte limit"));
        return { value: text };
    });
    on('fs.write', function (_, raw) {
        var e = inProfile(_, raw);
        files.set(e.path, e.text);
        return { value: undefined };
    });
    on('fs.exists', function (_, e) { return ({ value: files.has(inProfile(_, e).path) }); });
    // What a folder holds: its files, and the folders its deeper files are in
    // `slow`: what the test holds until it lets it go (`list <folder>`, `run <argv>`), as a Mac under load is slow to give it
    on('fs.list', function (_, raw) {
        var _a;
        var e = inProfile(_, raw);
        var held = (_a = options.slow) === null || _a === void 0 ? void 0 : _a.call(options, "list ".concat(e.path));
        var value = function () { return (events.push("list ".concat(e.path)), {
            value: __spreadArray([], new Set(__spreadArray([], files.keys(), true).filter(function (path) { return path.startsWith("".concat(e.path, "/")); }).map(function (path) { return path.slice(e.path.length + 1); })), true).map(function (rest) { var _a, _b; return ({ name: (_a = rest.split('/')[0]) !== null && _a !== void 0 ? _a : rest, kind: rest.includes('/') ? 'dir' : 'file', size: 1, mtimeMs: Number((_b = files.get("mtime:".concat(e.path, "/").concat(rest))) !== null && _b !== void 0 ? _b : 0), isLink: false }); })
                .filter(function (one, i, all) { return all.findIndex(function (other) { return other.name === one.name; }) === i; }),
        }); };
        return held ? held.then(value) : value();
    });
    on('fs.stat', function (_, raw) {
        var _a;
        var e = inProfile(_, raw);
        var kind = files.has(e.path) ? 'file' : __spreadArray([], files.keys(), true).some(function (path) { return path.startsWith("".concat(e.path, "/")); }) ? 'dir' : '';
        if (!kind)
            throw new Error("ENOENT ".concat(e.path));
        return { value: { kind: kind, size: 1, mtimeMs: Number((_a = files.get("mtime:".concat(e.path))) !== null && _a !== void 0 ? _a : 0), isLink: false } };
    });
    // Every tool call the mod makes of another server, as made
    var mcps = [];
    on('mcp.call', function (_, e) {
        var _a;
        mcps.push({ server: e.server, tool: e.tool, args: e.args });
        if (e.server === 'terminal')
            terminals.push(e.args);
        if (e.server === 'ccd_view') {
            viewed.push(e.args);
            if (files.has('ccd_view:refused'))
                return { value: { content: [{ type: 'text', text: (_a = files.get('ccd_view:refused')) !== null && _a !== void 0 ? _a : '' }], isError: true } };
        }
        if (e.tool === 'set_session_title')
            titles.push(String(e.args.title));
        var text = e.tool === 'get_session' ? JSON.stringify({ sessionId: 'local_1', title: 'Old title' }) : '[]';
        return { value: { content: [{ type: 'text', text: text }], isError: false } };
    });
    // (another chat, where the test lays session:id)
    on('session.id', function () { var _a; return ({ value: (_a = files.get('session:id')) !== null && _a !== void 0 ? _a : 'engine-id' }); });
    // The mod's pause in a long step (breathe): answered after the test's own timers have had their turn, as the engine answers from
    // outside the helper
    on('session.turns', function () { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, new Promise(function (done) { return setTimeout(function () { return done(undefined); }, 0); })];
            case 1: return [2 /*return*/, (_a.sent(), { value: 1 })];
        }
    }); }); });
    // A chat drawn on the desktop app, as most are; `headless` none, as a -p run
    // `narrow`: a terminal under 144 columns, as a phone over ssh, which draws only a tab opened as the person asked: here, one opened
    // while the test's press is still being answered (isPressing). The engine counts only what the press's own hook opens, which the kit
    // cannot tell from what a button's closure opens in that time; tabmoves.test.tsx holds the hand-over to the hook itself
    on('session.surfaces', function () { return ({ value: options.headless ? [] : options.narrow ? ['terminal'] : ['desktop'] }); });
    on('session.version', function () { return ({ value: { version: '2.1.321', base: '2.1.321' } }); });
    // The chat of a piece of work as the engine keeps it, or its refusal to read one
    // A promise given as the chat is one the app is slow to give
    on('session.messages', function () { return __awaiter(void 0, void 0, void 0, function () {
        var _a;
        var _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    _a = {};
                    return [4 /*yield*/, ((_b = options.talk) !== null && _b !== void 0 ? _b : [])];
                case 1: return [2 /*return*/, (_a.value = (_c.sent()), _a)];
            }
        });
    }); });
    on('session.measure', function (_, e) { return ({ changed: e.changed }); });
    on('session.usage', function () { var _a; return ({ value: { startedAt: 0, context: { tokens: (_a = options.tokens) !== null && _a !== void 0 ? _a : 1000, window: 500000 }, rateLimits: [] } }); });
    // `complete`: the model's answer to each request, by what it was asked (a small model naming commands), or none
    on('model.complete', function (_, e) {
        var _a, _b;
        completed.push(e);
        var own = (_a = options.complete) === null || _a === void 0 ? void 0 : _a.call(options, e);
        if (own !== undefined)
            return own === null ? { value: { isAnswered: false, reason: 'api-error', status: 529, error: 'overloaded', usage: { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } } : { value: { isAnswered: true, text: own, usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } };
        return {
            value: {
                isAnswered: true,
                text: (_b = options.reply) !== null && _b !== void 0 ? _b : 'title: Old title',
                usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
            },
        };
    });
    // One response of a model: its text, then what the API says it was answered over
    on('turn.step', function (_, e) {
        return __asyncGenerator(this, arguments, function () {
            var _a, _b, _c, chunk, e_1_1;
            var _d, e_1, _e, _f;
            var _g, _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
                    case 0:
                        stepped.push(e.model);
                        if (!options.stream) return [3 /*break*/, 15];
                        _j.label = 1;
                    case 1:
                        _j.trys.push([1, 8, 9, 14]);
                        _a = true, _b = __asyncValues(options.stream(e));
                        _j.label = 2;
                    case 2: return [4 /*yield*/, __await(_b.next())];
                    case 3:
                        if (!(_c = _j.sent(), _d = _c.done, !_d)) return [3 /*break*/, 7];
                        _f = _c.value;
                        _a = false;
                        chunk = _f;
                        return [4 /*yield*/, __await(chunk)];
                    case 4: return [4 /*yield*/, _j.sent()];
                    case 5:
                        _j.sent();
                        _j.label = 6;
                    case 6:
                        _a = true;
                        return [3 /*break*/, 2];
                    case 7: return [3 /*break*/, 14];
                    case 8:
                        e_1_1 = _j.sent();
                        e_1 = { error: e_1_1 };
                        return [3 /*break*/, 14];
                    case 9:
                        _j.trys.push([9, , 12, 13]);
                        if (!(!_a && !_d && (_e = _b.return))) return [3 /*break*/, 11];
                        return [4 /*yield*/, __await(_e.call(_b))];
                    case 10:
                        _j.sent();
                        _j.label = 11;
                    case 11: return [3 /*break*/, 13];
                    case 12:
                        if (e_1) throw e_1.error;
                        return [7 /*endfinally*/];
                    case 13: return [7 /*endfinally*/];
                    case 14: return [3 /*break*/, 18];
                    case 15: return [4 /*yield*/, __await({ kind: 'text', index: 0, text: 'Looking at the nose.' })];
                    case 16: return [4 /*yield*/, _j.sent()];
                    case 17:
                        _j.sent();
                        _j.label = 18;
                    case 18: return [4 /*yield*/, __await({
                            turnId: e.turnId,
                            index: e.index,
                            answer: '',
                            toolUses: [],
                            stopReason: 'tool_use',
                            usage: { model: (_h = (_g = options.answered) === null || _g === void 0 ? void 0 : _g.by) !== null && _h !== void 0 ? _h : e.model, input_tokens: 5000, output_tokens: 10, cache_read_input_tokens: 290000, cache_creation_input_tokens: 10000 },
                        })];
                    case 19: return [2 /*return*/, _j.sent()];
                }
            });
        });
    });
    on('ui.log', function (_, e) {
        logged.push(e.text);
        return { value: undefined };
    });
    // `live`: panes as a surface keeps them, opened and closed as asked; a surface that never says one is shown (a chat the app runs on
    // another Mac over ssh) is told by isShown false on every open
    on('ui.panes', function () { var _a; return ({ value: options.live ? options.live.map(function (one) { return ({ id: one.id, title: one.id, isShown: one.isShown, isFocused: Boolean(one.isFocused), isPlaced: one.isPlaced }); }) : ((_a = options.panes) !== null && _a !== void 0 ? _a : []).map(function (id) { return ({ id: id, title: id, isShown: true, isFocused: false, isPlaced: true }); }) }); });
    on('ui.close', function (_, e) {
        var _a;
        closed.push(e.id);
        if (options.live)
            (_a = options.live).splice.apply(_a, __spreadArray([0, options.live.length], options.live.filter(function (one) { return one.id !== e.id; }), false));
        return { value: undefined };
    });
    // What the Mac answers: a dev server on 3100 started by a chat, and the system's own listener, which is not the person's
    var windowsRuns = [];
    on('process.run', function (_, e) {
        var _a;
        var held = (_a = options.slow) === null || _a === void 0 ? void 0 : _a.call(options, "run ".concat(e.argv.join(' ')));
        if (held)
            return held.then(function () { return runOne(e); });
        return runOne(e);
    });
    var runOne = function (e) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11, _12, _13, _14, _15, _16, _17, _18, _19, _20, _21, _22, _23, _24, _25, _26, _27, _28, _29, _30, _31, _32, _33, _34, _35, _36, _37, _38, _39, _40, _41, _42, _43, _44, _45, _46, _47, _48, _49, _50, _51, _52, _53, _54, _55, _56;
        if (options.windows)
            windowsRuns.push(__spreadArray([], e.argv, true));
        var _57 = options.windows && e.argv[0] === GIT_BASH && e.argv[1] === '-c' && e.argv[2] === 'exec "$0" "$@"' ? e.argv.slice(3) : e.argv, tool = _57[0], rest = _57.slice(1);
        var ok = function (stdout, exitCode) {
            if (stdout === void 0) { stdout = ''; }
            if (exitCode === void 0) { exitCode = 0; }
            return ({ value: { exitCode: exitCode, stdout: stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } });
        };
        // The admin gate's wait between two looks at what was pressed: it lasts until the test lets it go with wake(), as a second passing
        // The end or the first line of a file, as tail and head give them
        if (tool === 'tail' && rest[0] === '-c')
            return files.has(String(rest[2])) ? ok(((_a = files.get(String(rest[2]))) !== null && _a !== void 0 ? _a : '').slice(-Number(rest[1]))) : ok('', 1);
        if (tool === 'head' && rest[0] === '-n')
            return files.has(String(rest[2])) ? ok(((_b = files.get(String(rest[2]))) !== null && _b !== void 0 ? _b : '').split('\n').slice(0, Number(rest[1])).join('\n') + '\n') : ok('', 1);
        // The chat's own process, as the shell the mod starts names its parent
        if (tool === '/bin/sh' && rest[1] === 'echo $PPID')
            return ok('4242\n');
        // A lock of the mod's, a folder only one chat makes (takeLock): held while its time is in it
        if (tool === '/bin/sh' && String(rest[1]).startsWith('mkdir -p "$(dirname "$1")" && mkdir "$1"'))
            return files.has("".concat(rest[3], "/at")) ? ok('', 1) : (files.set("".concat(rest[3], "/at"), String(rest[4])), ok());
        if (tool === '/bin/sleep')
            return new Promise(function (done) { return sleepers.push(function () { return done(ok()); }); });
        // bin/run-it, as a command Claude Code refused is run on the person's press: started detached, it prints its process group's
        // number; it runs until the test lays run:gone; stopped, it is gone and its output says so
        if ((tool === null || tool === void 0 ? void 0 : tool.endsWith('/bin/run-it')) && rest[0] === 'start')
            return (pressRuns.push(__spreadArray([], e.argv, true)), ok('51234\n'));
        if ((tool === null || tool === void 0 ? void 0 : tool.endsWith('/bin/run-it')) && rest[0] === 'alive')
            return ok('', files.has('run:gone') ? 1 : 0);
        if ((tool === null || tool === void 0 ? void 0 : tool.endsWith('/bin/run-it')) && rest[0] === 'stop')
            return (pressRuns.push(__spreadArray([], e.argv, true)), files.set('run:gone', ''), files.set(String(rest[2]), "".concat((_c = files.get(String(rest[2]))) !== null && _c !== void 0 ? _c : '', "claudopus-exit 143 stopped\n")), ok());
        // Every admin password an earlier version kept, taken out of the keychain as the mod loads
        if (tool === '/bin/sh' && String(rest[1]).includes('delete-generic-password -s claudopus-admin'))
            return (files.set('keychain:admin-forgotten', 'yes'), ok());
        // What a password box sends, sealed by openssl to the key of the runner that asked: the test's own stand-in for it
        if (tool === '/bin/bash' && String(rest[1]).includes('pkeyutl -encrypt'))
            return ok("".concat(boxSealed(String(rest[3]), String((_e = (_d = e.init) === null || _d === void 0 ? void 0 : _d.stdin) !== null && _e !== void 0 ? _e : '')), "\n"));
        // The admin gate's seals: one for each message, under the key the keychain holds as keychain:gate; "make" makes a key where
        // there is none and "new" always, as the Mac's own shell does
        if (tool === '/bin/sh' && String(rest[1]).includes('claudopus-admin-gate')) {
            // Where the home holds no keychain, macOS asks on the person's screen for one to keep the key in
            if (!files.has(KEYCHAIN))
                files.set('keychain:dialog', 'the gate');
            var said = rest[3], messages = rest.slice(4);
            // The kept copy of the settings and texts has its key apart, as keychain:known
            var item = String(said).startsWith('known-') ? 'keychain:known' : 'keychain:gate';
            // A keychain that does not answer (locked over ssh, or refusing)
            if (files.has('keychain:refused'))
                return ok('', 1);
            var mode = String(said).replace(/^known-/, '');
            if (mode === 'new' || (mode === 'make' && !files.has(item)))
                files.set(item, "key-".concat((gateKeys += 1)));
            var key_1 = files.get(item);
            if (mode === 'has')
                return ok('', key_1 ? 0 : 3);
            return key_1 ? ok(messages.map(function (one) { return "".concat(fakeSeal(key_1, String(one)), "\n"); }).join('')) : ok('', 3);
        }
        // A line added to the end of a file, as the log is written
        if (tool === 'sh' && rest[1] === 'printf %s "$2" >> "$1"' && rest[3] !== undefined) {
            files.set(rest[3], "".concat((_f = files.get(rest[3])) !== null && _f !== void 0 ? _f : '').concat((_g = rest[4]) !== null && _g !== void 0 ? _g : ''));
            return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } };
        }
        // How the computer is used, as the line above the prompt looks at it: what the test gives, else nothing to read
        if (tool === 'sh' && String(rest[1]).startsWith('echo "@@SELF@@'))
            return ok((_j = (_h = options.usage) === null || _h === void 0 ? void 0 : _h.call(options, String(rest[1]))) !== null && _j !== void 0 ? _j : '');
        // Claude's commands taking their turn on the processor: the processes, their threads and the background mode, as the test gives them
        if (tool === 'sh' && /^echo "@@PACE@@|^for p in \$1; do taskpolicy/.test(String(rest[1])))
            return ok((_l = (_k = options.pace) === null || _k === void 0 ? void 0 : _k.call(options, rest.map(String))) !== null && _l !== void 0 ? _l : '');
        // The jobs' outputs as the panel reads them in one go, where the test gives them: each output it asks for ends in what the test
        // says, last written when it says, and every detached process it names still runs
        // (and, where the test gives them, the processes and the file each held-open command's shell writes to)
        // (as the mod asks now: every word after the script's name is an output, with no count before them, and nothing follows the last)
        // (a log's end, as its tab reads it; and how much of the processor the programs that hold each silent log open use)
        if (options.jobs && tool === 'sh' && String(rest[1]).includes('# the log tab'))
            return ok(options.jobs.output(String(rest[3])));
        if (options.jobs && tool === 'sh' && String(rest[1]).includes('@@LIVE@@'))
            return ok(rest.slice(3).flatMap(function (file) { var _a, _b; var use = (_b = (_a = options.jobs) === null || _a === void 0 ? void 0 : _a.live) === null || _b === void 0 ? void 0 : _b.call(_a, String(file)); return use === undefined ? [] : ["@@LIVE@@ ".concat(use, " ").concat(String(file))]; }).join('\n'));
        if (options.jobs && tool === 'sh' && String(rest[1]).startsWith('for f; do ') && String(rest[1]).includes('@@JOB@@'))
            return ok(rest.slice(3).map(function (file) { var _a, _b, _c, _d; return "\n@@JOB@@ ".concat(Math.floor(((_b = (_a = options.jobs) === null || _a === void 0 ? void 0 : _a.wroteAt(String(file))) !== null && _b !== void 0 ? _b : 0) / 1000), " ").concat(String(file), "\n").concat((_d = (_c = options.jobs) === null || _c === void 0 ? void 0 : _c.output(String(file))) !== null && _d !== void 0 ? _d : ''); }).join(''));
        if (options.jobs && tool === 'sh' && String(rest[1]).includes('@@JOB@@')) {
            var n = Number((_m = rest[3]) !== null && _m !== void 0 ? _m : 0);
            var asked_1 = rest.slice(4, 4 + n).map(String);
            var pids = __spreadArray([], String(rest[1]).matchAll(/for p in ([\d ]*); do kill/g), true).flatMap(function (m) { var _a; return ((_a = m[1]) !== null && _a !== void 0 ? _a : '').trim().split(/\s+/).filter(Boolean); });
            var ps = String(rest[1]).includes('@@PS@@') && options.jobs.ps ? "@@PS@@\n".concat(options.jobs.ps(), "\n") : '';
            return ok("".concat(asked_1.map(function (file) { var _a, _b, _c, _d; return "\n@@JOB@@ ".concat(Math.floor(((_b = (_a = options.jobs) === null || _a === void 0 ? void 0 : _a.wroteAt(file)) !== null && _b !== void 0 ? _b : 0) / 1000), " ").concat(file, "\n").concat((_d = (_c = options.jobs) === null || _c === void 0 ? void 0 : _c.output(file)) !== null && _d !== void 0 ? _d : ''); }).join(''), "\n@@ALIVE@@").concat(pids.filter(function (p) { var _a, _b, _c; return (_c = (_b = (_a = options.jobs) === null || _a === void 0 ? void 0 : _a.alive) === null || _b === void 0 ? void 0 : _b.call(_a, p)) !== null && _c !== void 0 ? _c : true; }).map(function (p) { return " ".concat(p); }).join(''), "\n").concat(ps));
        }
        // The newest process number, as a shell started now gets it, and the processes as a command that has just ended leaves them
        if (((_o = options.jobs) === null || _o === void 0 ? void 0 : _o.pid) && tool === 'sh' && String(rest[1]).includes('# pid now'))
            return ok("".concat(options.jobs.pid(), "\n"));
        if (((_p = options.jobs) === null || _p === void 0 ? void 0 : _p.ps) && tool === 'sh' && String(rest[1]).includes('@@LEFT@@'))
            return ok("@@LEFT@@\n".concat(options.jobs.ps(), "\n"));
        // (and as they are while a command runs, where its shell is looked for: with the shells the test says run then)
        if (((_q = options.jobs) === null || _q === void 0 ? void 0 : _q.ps) && tool === 'sh' && String(rest[1]).includes('@@SHELLS@@'))
            return ok("@@SHELLS@@\n".concat((_t = (_s = (_r = options.jobs).shells) === null || _s === void 0 ? void 0 : _s.call(_r)) !== null && _t !== void 0 ? _t : '', "\n").concat(options.jobs.ps(), "\n"));
        if (((_u = options.jobs) === null || _u === void 0 ? void 0 : _u.fd) && tool === 'sh' && String(rest[1]).includes('/proc/$p/fd/1'))
            return ok(options.jobs.fd());
        // Whose each process is by its environment, as the test says (this chat's where it says nothing)
        if (options.jobs && tool === 'sh' && String(rest[1]).includes('# whose runs'))
            return ok(rest.slice(4).map(function (p) { var _a, _b, _c; return "".concat(p, " ").concat((_c = (_b = (_a = options.jobs) === null || _a === void 0 ? void 0 : _a.owner) === null || _b === void 0 ? void 0 : _b.call(_a, String(p))) !== null && _c !== void 0 ? _c : 'mine', "\n"); }).join(''));
        // The engine's tasks folder, where the test reads jobs
        if (options.jobs && tool === 'sh' && String(rest[1]).includes('"$1"/tasks'))
            return ok('/tmp/claude-501/x/s1/tasks\n');
        // What sips says of a picture, where the test gives it
        var sipsSaid = tool === 'sips' ? (_v = options.sips) === null || _v === void 0 ? void 0 : _v.call(options, __spreadArray([], e.argv, true)) : undefined;
        if (sipsSaid !== undefined)
            return { value: { exitCode: 0, stdout: sipsSaid, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } };
        if (tool === 'osascript')
            osa.push(__spreadArray([], e.argv, true));
        // The file picker Attach opens: what the test lays as picker:chosen is picked, else the person cancels it
        if (tool === 'osascript' && e.argv.some(function (one) { return String(one).includes('choose file'); }))
            return files.has('picker:chosen') ? ok((_w = files.get('picker:chosen')) !== null && _w !== void 0 ? _w : '') : ok('', 1);
        // What Paste finds on the clipboard: files copied, by their paths, as the test lays clipboard:files; a picture copied
        // (clipboard:picture), saved where the mod asks; else nothing
        if (tool === 'osascript' && e.argv.some(function (one) { return String(one).includes('NSPasteboard'); })) {
            var to = String(e.argv.at(-1));
            if (files.has('clipboard:picture'))
                return (files.set(to, (_x = files.get('clipboard:picture')) !== null && _x !== void 0 ? _x : ''), ok("".concat(to, "\n")));
            return ok((_y = files.get('clipboard:files')) !== null && _y !== void 0 ? _y : '');
        }
        // The clipboard's text, as the test lays clipboard:text
        if (tool === 'pbpaste')
            return ok((_z = files.get('clipboard:text')) !== null && _z !== void 0 ? _z : '');
        // On Windows the same through Windows PowerShell: its Open box, and its clipboard, a picture saved where CODOPUS_PASTE_TO says
        // (each line ends as Windows ends lines)
        if (tool === 'powershell' && e.argv.some(function (one) { return String(one).includes('OpenFileDialog'); }))
            return files.has('picker:chosen') ? ok(((_0 = files.get('picker:chosen')) !== null && _0 !== void 0 ? _0 : '').replace(/\n/g, '\r\n')) : ok('');
        if (tool === 'powershell' && e.argv.some(function (one) { return String(one).includes('GetFileDropList'); })) {
            var to = String((_3 = (_2 = (_1 = e.init) === null || _1 === void 0 ? void 0 : _1.env) === null || _2 === void 0 ? void 0 : _2.CODOPUS_PASTE_TO) !== null && _3 !== void 0 ? _3 : '');
            if (files.has('clipboard:picture'))
                return (files.set(to, (_4 = files.get('clipboard:picture')) !== null && _4 !== void 0 ? _4 : ''), ok("".concat(to, "\r\n")));
            return ok(((_5 = files.get('clipboard:files')) !== null && _5 !== void 0 ? _5 : '').replace(/\n/g, '\r\n'));
        }
        // What was handed to this Mac's keychain on security's stdin
        if (tool === '/usr/bin/security' && !files.has(KEYCHAIN))
            files.set('keychain:dialog', String(rest[0]));
        if (tool === '/usr/bin/security')
            return (keychain.push(String((_7 = (_6 = e.init) === null || _6 === void 0 ? void 0 : _6.stdin) !== null && _7 !== void 0 ? _7 : '')), { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } });
        // bin/catch-up, started in a session of its own
        if (tool === '/bin/sh' && String((_8 = rest[4]) !== null && _8 !== void 0 ? _8 : '').endsWith('/bin/catch-up'))
            return (own.push(__spreadArray([], e.argv, true)), { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } });
        // bin/tidy, started the same way
        if (tool === '/bin/sh' && String((_9 = rest[4]) !== null && _9 !== void 0 ? _9 : '').endsWith('/bin/tidy'))
            return (own.push(__spreadArray([], e.argv, true)), ok());
        // The disk left, as df's last line, where the test lays it as df
        if (tool === 'sh' && String(rest[1]).startsWith('# disk left'))
            return ok((_10 = files.get('df')) !== null && _10 !== void 0 ? _10 : '');
        // Codopus.app, and Codopus Asks for --asks, answer as the apps on this Mac are set: 0 shown, 2 turned off in System Settings
        if (tool === null || tool === void 0 ? void 0 : tool.endsWith('bin/notify')) {
            own.push(__spreadArray([], e.argv, true));
            return { value: { exitCode: (_13 = (rest[0] === '--asks' ? (_11 = options.app) === null || _11 === void 0 ? void 0 : _11.asks : (_12 = options.app) === null || _12 === void 0 ? void 0 : _12.codopus)) !== null && _13 !== void 0 ? _13 : 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } };
        }
        if (tool === 'open')
            shown.push(__spreadArray([], e.argv, true));
        // The talking window's own process, started apart (TALK_START): as bin/meet open, below
        if (tool === '/bin/sh' && String((_14 = rest[4]) !== null && _14 !== void 0 ? _14 : '').endsWith('/bin/meet') && rest[5] === 'open')
            return (own.push(rest.slice(4).map(String)), files.set("".concat(rest[6], "/room.json"), JSON.stringify({ port: 47831, token: 't', window: 'open', talk: true })), ok());
        // The talking window's own command (bin/meet): open runs until end and writes room.json meanwhile; next --json hands over what
        // the test says was said aloud (hear), waiting until then; join, say and end are kept with the rest of the mod's own
        if (tool === null || tool === void 0 ? void 0 : tool.endsWith('/bin/meet')) {
            own.push(__spreadArray([], e.argv, true));
            var folder_1 = String((_15 = rest[1]) !== null && _15 !== void 0 ? _15 : '');
            if (rest[0] === 'open')
                return (files.set("".concat(folder_1, "/room.json"), JSON.stringify({ port: 47831, token: 't', window: 'open', talk: true })), new Promise(function (done) { return talkEnds.push(function () { return (files.delete("".concat(folder_1, "/room.json")), done(ok())); }); }));
            if (rest[0] === 'end')
                return (files.delete("".concat(folder_1, "/room.json")), talkEnds.splice(0).forEach(function (end) { return end(); }), talkNexts.splice(0).forEach(function (next) { return next('{"kind":"ended","why":"ended"}'); }), ok('the call is ending\n'));
            if (rest[0] === 'next')
                return (talkHeard.length ? ok("".concat(talkHeard.shift(), "\n")) : new Promise(function (done) { return talkNexts.push(function (line) { return done(ok("".concat(line, "\n"))); }); }));
            return ok(rest[0] === 'join' ? 'the window is open again\n' : 'passed on to the voice\n');
        }
        // Tailscale's file sending, where the test says this Mac has it: the devices it reaches, and what was sent
        if (tool === 'tailscale' || (tool === null || tool === void 0 ? void 0 : tool.endsWith('/Tailscale'))) {
            if (options.tailscale === undefined)
                return { value: { exitCode: 127, stdout: '', stderr: 'not found', isStdoutTruncated: false, isStderrTruncated: false } };
            if (!rest.includes('--targets'))
                dropped.push(__spreadArray([], e.argv, true));
            return { value: { exitCode: 0, stdout: rest.includes('--targets') ? options.tailscale : '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } };
        }
        if (tool === 'kill')
            killed.push.apply(killed, rest.map(String));
        // A run stopped from the panel: its processes asked to end, then made to, all of them gone
        if (tool === 'sh' && String(rest[1]).startsWith('kill -TERM "$@"'))
            return (killed.push.apply(killed, rest.slice(3).map(String)), ok(''));
        // A release on GitHub, where the test gives one: the mod's folder is Codopus's main checkout on main, a fetch of the release's
        // tag lays its commit under the download ref (and git's progress where the step reads it), and the folder's tree in that commit
        // is the one the release published unless the test says what came down instead
        var release = options.release;
        if (release && tool === 'sh' && rest[1] === '"$@" 2>"$0"') {
            var argv = rest.slice(3).map(String);
            gitRan.push(argv.slice(argv.indexOf('-C') + 2).join(' '));
            if (release.fetchFails)
                return (files.set(String(rest[2]), 'fatal: unable to access GitHub: Could not resolve host'), ok('', 128));
            files.set(String(rest[2]), 'Receiving objects:  50% (10/20), 1.00 MiB | 2.00 MiB/s\rReceiving objects: 100% (20/20), 2.00 MiB | 2.00 MiB/s, done.\nResolving deltas: 100% (5/5), done.\n');
            files.set('git:ref', release.commit);
            return ok();
        }
        if (release && tool === 'git' && rest.includes('--show-toplevel'))
            return ok('/plugins-src\n');
        // No bisect or rebase under way in it, unless the test says one is
        if (release && tool === 'sh' && String(rest[1]).includes('BISECT_LOG'))
            return ok(release.midWay ? '' : 'clear\n');
        if (release && tool === 'sh' && String(rest[1]).includes('write-tree'))
            return ok("".concat((_16 = files.get('tree:installed')) !== null && _16 !== void 0 ? _16 : release.tree, "\n"));
        if (release && tool === 'env' && rest.includes('git')) {
            var args = rest.slice(rest.indexOf('-C') + 2).map(String);
            gitRan.push(args.join(' '));
            var at = function (arg) { return (arg !== null && arg !== void 0 ? arg : '').replace(/\^\{commit\}$/, ''); };
            if (args[0] === 'rev-parse' && args.includes('--show-toplevel'))
                return ok('/plugins-src\n');
            if (args[0] === 'ls-files')
                return ok('mods/codopus/.claude-plugin/plugin.json\n');
            if (args[0] === 'rev-parse' && args.includes('--git-dir'))
                return ok(release.worktree ? '/plugins-src/.git/worktrees/fix\n/plugins-src/.git\n' : '/plugins-src/.git\n/plugins-src/.git\n');
            if (args[0] === 'symbolic-ref' && args[1] === 'HEAD')
                return ok();
            if (args[0] === 'symbolic-ref')
                return release.noBranch || release.detached ? ok('', 1) : ok(release.worktree ? 'fix-bar\n' : 'main\n');
            if (args.includes('--symbolic-full-name'))
                return ok('origin/main\n');
            if (args[0] === 'rev-parse' && args.includes('--verify')) {
                var what = (_17 = args.at(-1)) !== null && _17 !== void 0 ? _17 : '';
                if (what.startsWith('refs/codopus/update'))
                    return files.has('git:ref') ? ok("".concat(files.get('git:ref'), "\n")) : ok('', 1);
                if (what.includes(':'))
                    return what.startsWith("".concat(release.commit, ":")) && files.has('git:ref') ? ok("".concat((_18 = release.got) !== null && _18 !== void 0 ? _18 : release.tree, "\n")) : ok('', 1);
                return ok("".concat(at(what), "\n"));
            }
            if (args[0] === 'show')
                return ok(JSON.stringify({ name: 'codopus', version: (_19 = release.manifest) !== null && _19 !== void 0 ? _19 : release.version }));
            if (args[0] === 'update-ref' && args[1] === '-d')
                return (files.delete('git:ref'), ok());
            if (args[0] === 'merge-base') {
                var isMain = args.includes('refs/heads/main');
                var isOwn = release.ownCommits || (release.noBranch && args.includes('origin/main')) || (release.mainAhead && isMain) || (release.mainPast && isMain && !args.includes('origin/main'));
                return ok('', isOwn ? 1 : 0);
            }
            if (args[0] === 'merge') {
                if (release.overwrite)
                    return { value: { exitCode: 1, stdout: '', stderr: 'error: Your local changes to the following files would be overwritten by merge', isStdoutTruncated: false, isStderrTruncated: false } };
                files.set('manifest', JSON.stringify({ name: 'codopus', version: release.version }));
                return ok();
            }
            if (args[0] === 'ls-remote')
                return ok("".concat((_20 = release.online) !== null && _20 !== void 0 ? _20 : release.commit, "\tHEAD\n"));
            return ok();
        }
        // git in the mod's folder: no checkout unless the test lays git:online, the version its branch online has; then the folder is on
        // main following origin/main, behind it, and a fast-forward (refused with what git:merge says, where laid) moves the manifest there
        if (tool === 'env' && rest.includes('git')) {
            var args = rest.slice(rest.indexOf('-C') + 2);
            var online = files.get('git:online');
            if (online === undefined)
                return ok('', 128);
            gitRan.push(args.join(' '));
            if (args[0] === 'merge' && args[1] !== undefined && args[1].startsWith('--ff')) {
                if (files.has('git:merge'))
                    return { value: { exitCode: 1, stdout: '', stderr: (_21 = files.get('git:merge')) !== null && _21 !== void 0 ? _21 : '', isStdoutTruncated: false, isStderrTruncated: false } };
                files.set('manifest', JSON.stringify({ name: 'codopus', version: online }));
                return ok();
            }
            if (args.includes('--symbolic-full-name'))
                return ok('origin/main\n');
            if (args[0] === 'symbolic-ref')
                return ok('main\n');
            if (args[0] === 'rev-parse' && args.at(-1) === 'HEAD')
                return ok('aaa\n');
            if (args[0] === 'rev-parse' && args.at(-1) === '@{u}')
                return ok('bbb\n');
            return ok();
        }
        // Another Mac over ssh: what it answers is laid by the test as ssh:<what>; an answer sent there is kept as it was handed over
        if (tool === 'ssh') {
            sshed.push([String(e.argv.at(-1)), String((_23 = (_22 = e.init) === null || _22 === void 0 ? void 0 : _22.stdin) !== null && _23 !== void 0 ? _23 : '')]);
            var command = String(e.argv.at(-1));
            // Presses left there for this Mac are taken once, as moving each aside there takes it
            var opens = (_24 = files.get('ssh:opens')) !== null && _24 !== void 0 ? _24 : '';
            if (command.startsWith("sh -c 'cd $HOME/.claude/codopus/live/outbox/"))
                files.delete('ssh:opens');
            var said = command.startsWith("sh -c 'cd $HOME/.claude/codopus/live/outbox/") ? opens : command.startsWith("sh -c 'L=") ? files.get('ssh:fetch') : command.startsWith("sh -c 'echo $HOME;") ? files.get('ssh:results') : files.has('ssh:down') ? undefined : '';
            return { value: { exitCode: said === undefined ? 255 : 0, stdout: said !== null && said !== void 0 ? said : '', stderr: said === undefined ? 'ssh: connect to host m4: timed out' : '', isStdoutTruncated: command.startsWith("sh -c 'echo $HOME;") && files.has('ssh:cut'), isStderrTruncated: false } };
        }
        // The looks for chats running without Codopus here and for what the app's log says: what the test lays as sh:off and sh:applog.
        // A notification told once makes its folder under live/macs/told, which a second try finds there
        if (tool === 'sh' && (String(rest[1]).includes('custom-title.json') || String(rest[1]).includes('Starting app'))) {
            var said = (_25 = files.get(String(rest[1]).includes('Starting app') ? 'sh:applog' : 'sh:off')) !== null && _25 !== void 0 ? _25 : '';
            return { value: { exitCode: 0, stdout: said, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } };
        }
        if (tool === 'sh' && String(rest[1]).startsWith('mkdir -p "$1" && mkdir "$2"')) {
            var told = "told:".concat(String(rest[4]));
            var isNew = !files.has(told);
            files.set(told, '');
            return { value: { exitCode: isNew ? 0 : 1, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } };
        }
        // A file made only where none is, as the update's lock is taken with the shell's noclobber
        if (tool === 'sh' && rest[1] === 'set -C; printf %s "$2" > "$1"' && rest[3] !== undefined) {
            if (files.has(String(rest[3])))
                return ok('', 1);
            files.set(String(rest[3]), String((_26 = rest[4]) !== null && _26 !== void 0 ? _26 : ''));
            return ok();
        }
        // A shell run here: bringing results from another Mac lays there what the test laid as remote:<folder>/<file>, and a folder moved
        // into place goes only where none has its name
        // Another chat's transcript, read for its work's Details: the file under the projects folder named by its folder, if kept
        if (tool === 'sh' && String(rest[1]).startsWith('for f in "$1/$2/$3"')) {
            var path = "".concat(rest[3], "/").concat(rest[4], "/").concat(rest[5]);
            return files.has(path) ? ok(files.get(path)) : ok('', 1);
        }
        // The lines a task added to and took from its files, as the test lays git:numstat
        // (git:numstat:<repo> for a repo of its own)
        if (tool === 'sh' && String(rest[1]).includes('git diff --numstat'))
            return ok((_28 = (_27 = files.get("git:numstat:".concat(String(rest[3])))) !== null && _27 !== void 0 ? _27 : files.get('git:numstat')) !== null && _28 !== void 0 ? _28 : '');
        // Where a repo's work is, as the test lays git:place:<repo> or git:place (its facts, then status= and the files not committed),
        // and its branch's pull requests as git:prs (gh's JSON); none laid, gh is not there
        if (tool === 'sh' && String(rest[1]).startsWith('# where the work is'))
            return ok((_30 = (_29 = files.get("git:place:".concat(String(rest[3])))) !== null && _29 !== void 0 ? _29 : files.get('git:place')) !== null && _30 !== void 0 ? _30 : '');
        if (tool === 'sh' && String(rest[1]).startsWith('# its pull requests'))
            return files.has('git:prs') ? ok(files.get('git:prs')) : ok('', 127);
        // What changed in one file, as the test lays git:diff:<the file in its repo>; a file it lays none for is new
        if (tool === 'sh' && String(rest[1]).includes('# the changes tab'))
            return ok((_31 = files.get("git:diff:".concat(String(rest.at(-1))))) !== null && _31 !== void 0 ? _31 : 'NEW\n');
        // The move of the memory folder from its name before Codopus (chat.tsx, MEMORY_MOVE): nothing to move in the fake world
        if (tool === 'sh' && String(rest[1]).includes('export MSYS=winsymlinks'))
            return ok();
        if (tool === 'sh' || tool === 'bash') {
            sshed.push([String(rest[1]), String(rest.slice(3).join(' '))]);
            // A stream cut short lays half of what it carried and fails
            if (String(rest[1]).includes('tar xf - -C "$S"')) {
                for (var _i = 0, _58 = __spreadArray([], files, true); _i < _58.length; _i++) {
                    var _59 = _58[_i], key = _59[0], text = _59[1];
                    if (key.startsWith('remote:') && !(files.has('pull:cut') && key.endsWith('report.md')))
                        files.set("".concat(rest[3], "/").concat(key.slice(7)), text);
                }
                // Cut between two files, tar may end well: only the _end it closes with is missing
                if (files.get('pull:cut') === 'between')
                    return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } };
                if (files.has('pull:cut'))
                    return { value: { exitCode: 1, stdout: '', stderr: 'tar: Truncated input file', isStdoutTruncated: false, isStderrTruncated: false } };
                files.set("".concat(rest[3], "/_end"), '');
            }
            if (String(rest[1]).startsWith('mkdir "$3"')) {
                var _60 = [String(rest[3]), String(rest[4])], _61 = _60[0], from = _61 === void 0 ? '' : _61, _62 = _60[1], to_1 = _62 === void 0 ? '' : _62;
                if (!__spreadArray([], files.keys(), true).some(function (key) { return key.startsWith("".concat(to_1, "/")); }))
                    for (var _63 = 0, _64 = __spreadArray([], files, true); _63 < _64.length; _63++) {
                        var _65 = _64[_63], key = _65[0], text = _65[1];
                        if (key.startsWith("".concat(from, "/")))
                            (files.set("".concat(to_1).concat(key.slice(from.length)), text), files.delete(key));
                    }
            }
            return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } };
        }
        // This Mac's own name, as its Sharing settings give it
        if (tool === 'scutil')
            return { value: { exitCode: 0, stdout: 'Sams-MacBook-Air\n', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } };
        if (tool === 'rm')
            (files.delete(String(rest.at(-1))), files.delete("".concat(String(rest.at(-1)), "/at")));
        // A file moved aside
        if (tool === 'mv')
            (files.set(String(rest.at(-1)), (_32 = files.get(String(rest.at(-2)))) !== null && _32 !== void 0 ? _32 : ''), files.delete(String(rest.at(-2))));
        // A copy the mod makes of a file
        if (tool === 'cp')
            (copied.push(String(rest[2])), files.set(String(rest[2]), (_33 = files.get(String(rest[1]))) !== null && _33 !== void 0 ? _33 : ''));
        var isGone = killed.includes('700');
        // bin/keyring, as the runners keep a value: laid by the test as keyring:<service>/<account>
        if (tool === null || tool === void 0 ? void 0 : tool.endsWith('bin/keyring')) {
            var key = "keyring:".concat(rest[1], "/").concat(rest[2]);
            if (rest[0] === 'get')
                return files.has(key) ? ok(files.get(key)) : ok('', 1);
            if (rest[0] === 'has')
                return ok('', files.has(key) ? 0 : 1);
            if (rest[0] === 'set')
                return (files.set(key, String((_35 = (_34 = e.init) === null || _34 === void 0 ? void 0 : _34.stdin) !== null && _35 !== void 0 ? _35 : '').replace(/\n$/, '')), ok());
            if (rest[0] === 'delete')
                return files.has(key) ? (files.delete(key), ok()) : ok('', 1);
            if (rest[0] === 'list')
                return ok(__spreadArray([], files.keys(), true).filter(function (one) { return one.startsWith("keyring:".concat(rest[1], "/")); }).map(function (one) { return "".concat(one.split('/').pop(), "\n"); }).join(''));
            // Every service and account a value is kept under, never a value: the keys laid as secret:<name> and keychain-entry:<service>\t<account>
            // (a keychain that does not answer, where the test lays keyring:refused, fails it)
            if (rest[0] === 'entries' && files.has('keyring:refused'))
                return ok('', 1);
            if (rest[0] === 'entries')
                return ok(__spreadArray([], files.keys(), true).flatMap(function (one) { return (one.startsWith('secret:') && one !== 'secret:refused' ? ["claudopus-secret\t".concat(one.slice(7), "\n")] : one.startsWith('keychain-entry:') ? ["".concat(one.slice(15), "\n")] : []); }).join(''));
            return ok('', 2);
        }
        // git, asked what a folder is as a command would change it: a main checkout where the test lays checkout:<folder>, a worktree
        // of it where that says worktree, else no repo
        if (tool === 'git' && rest.includes('--path-format=absolute') && rest.includes('--git-common-dir') && rest.includes('--show-toplevel')) {
            var folder = String(rest[rest.indexOf('-C') + 1]);
            var on_1 = files.get("checkout:".concat(folder));
            if (on_1 === undefined)
                return ok('', 128);
            return ok("".concat(on_1 === 'worktree' ? "".concat(folder, "/../.git/worktrees/x") : "".concat(folder, "/.git"), "\n").concat(folder, "/.git\n").concat(folder, "\n"));
        }
        // git grep, as the test lays what it finds in git:grep
        if (tool === 'git' && rest.includes('grep'))
            return ok((_36 = files.get('git:grep')) !== null && _36 !== void 0 ? _36 : '', files.has('git:grep') ? 0 : 1);
        // git, asked where a worktree is and which branch it is on, as the test lays git:top and git:branch
        // (git:top:<folder> for a folder in a repo of its own)
        var topLaid = (_37 = files.get("git:top:".concat(String(rest[rest.indexOf('-C') + 1])))) !== null && _37 !== void 0 ? _37 : files.get('git:top');
        if (tool === 'git' && rest.includes('rev-parse') && rest.includes('--show-toplevel'))
            return ok(topLaid !== undefined ? "".concat(topLaid, "\n") : '', topLaid !== undefined ? 0 : 128);
        // and where the repo a worktree belongs to keeps its git folder, as git:common lays it
        if (tool === 'git' && rest.includes('rev-parse') && rest.includes('--git-common-dir'))
            return ok(files.has('git:common') ? "".concat(files.get('git:common'), "\n") : '', files.has('git:common') ? 0 : 128);
        if (tool === 'git' && rest.includes('rev-parse') && rest.includes('--abbrev-ref'))
            return ok(files.has('git:branch') ? "".concat(files.get('git:branch'), "\n") : '', files.has('git:branch') ? 0 : 128);
        // and what a branch adds to main: its commits' subjects as git:log lays them, the files it changes as git:diff does
        // and what a repo's main holds as a task starts: its release commits as git:releases lays them, its newest commit as git:newest does
        if (tool === 'git' && rest.includes('log') && rest.includes('--glob=refs/heads/mai[n]'))
            return ok((_38 = files.get(rest.includes('-1') ? 'git:newest' : rest.includes('--no-merges') ? 'git:since' : 'git:releases')) !== null && _38 !== void 0 ? _38 : '');
        // (and what is online fetched first, the repo kept as git:fetched)
        if (tool === 'git' && rest.includes('fetch') && rest.includes('--no-tags'))
            return (files.set('git:fetched', String(rest[1])), ok());
        if (tool === 'git' && rest.includes('log') && rest.includes('--format=%s'))
            return ok((_39 = files.get('git:log')) !== null && _39 !== void 0 ? _39 : '');
        if (tool === 'git' && rest.includes('diff') && rest.includes('--name-only'))
            return ok((_40 = files.get('git:diff')) !== null && _40 !== void 0 ? _40 : '');
        // and where a branch's work is, as Mark as done looks (keep.tsx placeWork): its remote as git:origin lays it, the remote branches
        // holding its tip as git:remote does, its commits on no remote as git:ahead counts them, what its worktree has not committed as
        // git:status:<folder> lays it, and its push, kept as git:pushed:<folder>, refused where git:push:<folder> is laid
        var gitAt = String(rest[rest.indexOf('-C') + 1]);
        if (tool === 'git' && rest.includes('remote') && rest.includes('get-url'))
            return ok(files.has('git:origin') ? "".concat(files.get('git:origin'), "\n") : '', files.has('git:origin') ? 0 : 2);
        if (tool === 'git' && rest.includes('branch') && rest.includes('--contains'))
            return ok((_41 = files.get('git:remote')) !== null && _41 !== void 0 ? _41 : '');
        if (tool === 'git' && rest.includes('rev-list') && rest.includes('--count'))
            return ok("".concat((_42 = files.get('git:ahead')) !== null && _42 !== void 0 ? _42 : '0', "\n"));
        if (tool === 'git' && rest.includes('status') && rest.includes('--porcelain'))
            return ok((_43 = files.get("git:status:".concat(gitAt))) !== null && _43 !== void 0 ? _43 : '');
        if (tool === 'git' && rest.includes('push'))
            return (files.set("git:pushed:".concat(gitAt), rest.slice(rest.indexOf('push')).join(' ')), ok('', files.has("git:push:".concat(gitAt)) ? 1 : 0));
        // and a branch's tip as git:tip lays it, and main as the remote has it as git:main lays its commits, newest first: a commit's
        // merge base with main is the commit itself only when main holds it
        if (tool === 'git' && rest.includes('rev-parse') && rest.some(function (arg) { return String(arg).startsWith('refs/heads/'); }))
            return ok(files.has('git:tip') ? "".concat(files.get('git:tip'), "\n") : '', files.has('git:tip') ? 0 : 1);
        if (tool === 'git' && rest.includes('merge-base')) {
            var commit = String(rest[rest.indexOf('merge-base') + 1]);
            return ((_44 = files.get('git:main')) !== null && _44 !== void 0 ? _44 : '').split(' ').includes(commit) ? ok("".concat(commit, "\n")) : ok('base0\n');
        }
        // The secret runner: one key kept when the test lays its value, swapped for its name in what it is handed
        var kept = files.get('keychain:API_KEY');
        if (tool === null || tool === void 0 ? void 0 : tool.endsWith('bin/secret')) {
            // and the keys a test lays as secret:<name>, each listed by its name and hidden in what passes through
            var more = __spreadArray([], files, true).filter(function (_a) {
                var key = _a[0];
                return key.startsWith('secret:');
            }).map(function (_a) {
                var key = _a[0], value = _a[1];
                return [key.slice(7), value];
            });
            if (rest[0] === '--hide' && files.has('secret:refused'))
                return ok('', 1);
            var hidden = more.reduce(function (text, _a) {
                var name = _a[0], value = _a[1];
                return text.replaceAll(value, "[hidden ".concat(name, "]"));
            }, kept ? String((_46 = (_45 = e.init) === null || _45 === void 0 ? void 0 : _45.stdin) !== null && _46 !== void 0 ? _46 : '').replaceAll(kept, '[hidden API_KEY]') : String((_48 = (_47 = e.init) === null || _47 === void 0 ? void 0 : _47.stdin) !== null && _48 !== void 0 ? _48 : ''));
            var said = rest[0] === '--list' ? "".concat(kept ? 'API_KEY\n' : '').concat(more.map(function (_a) {
                var name = _a[0];
                return "".concat(name, "\n");
            }).join('')) : hidden;
            return { value: { exitCode: 0, stdout: said, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } };
        }
        // The leaderboard's functions through curl, answered as the test lays board:<fn> ("<body>\n<status>"); none laid, curl couldn't connect
        if (tool === 'curl' && String(e.argv.at(-1)).includes('/rest/v1/rpc/')) {
            var fn_1 = (_49 = String(e.argv.at(-1)).split('/').at(-1)) !== null && _49 !== void 0 ? _49 : '';
            boarded.push({ fn: fn_1, body: JSON.parse(String((_51 = (_50 = e.init) === null || _50 === void 0 ? void 0 : _50.stdin) !== null && _51 !== void 0 ? _51 : '{}')) });
            var said_1 = files.get("board:".concat(fn_1));
            var answer_1 = function () { return (said_1 === undefined ? ok('', 7) : ok(said_1)); };
            // hold:<fn> keeps the call on its way until the test lets it go: held.get(fn)?.('')
            return files.has("hold:".concat(fn_1)) ? new Promise(function (done) { return held.set(fn_1, function () { return done(answer_1()); }); }) : answer_1();
        }
        // jq:missing: none on the PATH (as on Windows, where Git for Windows has none), only one at its own full path
        if (tool === 'jq' && files.has('jq:missing'))
            return ok('', 127);
        // hold:jq keeps every chat's records being read, as they are for half a minute after a reload, until the test lets them go
        if (/jq(?:\.exe)?$/.test(tool !== null && tool !== void 0 ? tool : '') && files.has('hold:jq')) {
            var sum_1 = (_52 = files.get("".concat(String(e.argv.at(-1)), ".sum"))) !== null && _52 !== void 0 ? _52 : '{"s":[],"u":[],"d":[]}';
            return new Promise(function (done) { return held.set("jq:".concat(String(e.argv.at(-1))), function () { return done(ok(sum_1)); }); });
        }
        // grep -oF -e <words>... <file>: each of the words the file holds, as the look over a chat's transcript asks it (resultsUnsaid)
        if (tool === '/usr/bin/grep' && rest[0] === '-oF') {
            var text_1 = files.get(String(rest.at(-1)));
            if (text_1 === undefined)
                return ok('', 2);
            var found = rest.filter(function (_, n) { return rest[n - 1] === '-e'; }).filter(function (one) { return String(text_1).includes(one); });
            return ok(found.map(function (one) { return "".concat(one, "\n"); }).join(''), found.length ? 0 : 1);
        }
        // grep handed a .env file for the names before each =, as the list of keys reads one: only what -o matches comes back
        if (tool === '/usr/bin/grep' && rest[0] === '-ohE')
            return ok(((_53 = files.get(String(rest[2]))) !== null && _53 !== void 0 ? _53 : '').split('\n').flatMap(function (line) { var _a, _b; return (_b = (_a = line.match(/^\s*(?:export\s+)?[A-Za-z_][A-Za-z0-9_]*\s*=/)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : []; }).map(function (one) { return "".concat(one, "\n"); }).join(''));
        var stdout = /jq(?:\.exe)?$/.test(tool !== null && tool !== void 0 ? tool : '')
            ? // What jq makes of a transcript: the test lays it beside it
                ((_54 = files.get("".concat(String(e.argv.at(-1)), ".sum"))) !== null && _54 !== void 0 ? _54 : '{"s":[],"u":[],"d":[]}')
            : tool === 'grep'
                ? // grep -rniF --include=*.md -e <phrase> <folder>, as recall asks it, over the .md files the test laid there
                    __spreadArray([], files, true).filter(function (_a) {
                        var path = _a[0];
                        return path.startsWith("".concat(String(rest.at(-1)), "/")) && path.endsWith('.md');
                    })
                        .flatMap(function (_a) {
                        var path = _a[0], text = _a[1];
                        return String(text).split('\n').flatMap(function (line, i) { return (line.toLowerCase().includes(String(rest[rest.indexOf('-e') + 1]).toLowerCase()) ? ["".concat(path, ":").concat(i + 1, ":").concat(line, "\n")] : []); });
                    })
                        .join('')
                : tool === 'lsof' && rest.includes('-iTCP')
                    ? "p635\nn*:7000\n".concat(isGone ? '' : 'p700\nn127.0.0.1:3100\nn[::1]:3100\n')
                    : tool === 'lsof'
                        ? "p635\nfcwd\nn/\np700\nfcwd\nn".concat(HOME, "/Documents/GitHub/3d-sandbox\n")
                        : tool === 'ps' && rest.includes('-ww')
                            ? // The commands running on this Mac, as a test lays them
                                ((_55 = files.get('ps:running')) !== null && _55 !== void 0 ? _55 : '')
                            : tool === 'ps' && rest.includes('-A')
                                ? '  1 0 /sbin/launchd\n500 1 /Users/sam/Library/claude.app/Contents/MacOS/claude\n600 500 /bin/zsh\n700 600 /usr/local/bin/node\n635 1 /System/ControlCenter\n'
                                : tool === 'ps'
                                    ? '700 node /repo/node_modules/.bin/next dev -p 3100\n635 /System/ControlCenter\n'
                                    : tool === 'stat'
                                        ? // A folder's birth in seconds, as a test lays it as born:<folder>
                                            ((_56 = files.get("born:".concat(String(rest.at(-1))))) !== null && _56 !== void 0 ? _56 : '')
                                        : '';
        return { value: { exitCode: 0, stdout: stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } };
    };
    on('tool.register', function (_, e) { return ({ value: { tool: "mcp__codopus__".concat(e.name) } }); });
    on('command.register', function (_, e) { return ({ value: { command: e.name } }); });
    on('ui.open', function (_, e) {
        events.push("open ".concat(e.id));
        opened.push(e.id);
        tabs.push("".concat(e.id, ": ").concat(e.title));
        // A screen with nowhere to draw a pane, as a Remote Control chat seen from another device
        if (options.unplaced)
            return { value: { isPlaced: false, reason: 'no-surface' } };
        if (options.narrow && !options.narrow.isPressing) {
            if (options.live && !options.live.some(function (one) { return one.id === e.id; }))
                options.live.push({ id: e.id, isShown: false, isPlaced: false });
            return { value: { isPlaced: false, reason: 'unasked below 144 columns (42 now)' } };
        }
        // `blind`: an engine with no surface to ask (a chat the app runs on another Mac over ssh) says nothing of any tab, drawn or not
        if (options.live && !options.live.some(function (one) { return one.id === e.id; }))
            options.live.push({ id: e.id, isShown: false, isPlaced: !options.blind });
        return { value: { isPlaced: true } };
    });
    on('session.append', function (_, e, next) {
        var _a, _b;
        if (e.agentId !== undefined && ((_a = options.ended) === null || _a === void 0 ? void 0 : _a.has(e.agentId)))
            return { deny: 'no running loop' };
        appended.push("".concat(e.agentId, ": ").concat((_b = e.message.content[0].text) !== null && _b !== void 0 ? _b : ''));
        return next(e);
    });
    // (`slow`: `send <agent>` is held until the test lets it go, as a task's message is slow to go out on a Mac under load)
    on('session.send', function (_, e) { return __awaiter(void 0, void 0, void 0, function () {
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, ((_a = options.slow) === null || _a === void 0 ? void 0 : _a.call(options, "send ".concat(e.to)))];
                case 1:
                    _c.sent();
                    if ((_b = options.unresumable) === null || _b === void 0 ? void 0 : _b.has(e.to))
                        return [2 /*return*/, { isDelivered: false, reason: 'no such agent' }
                            // `unseen`: the agents a message started from a timer of the mod's, as the clock moved with no hook around it: the engine
                            // leaves every hook of the mod out of such a run (seen in the kit: a hook of the mod's own answers its call from inside a hook,
                            // and is left out of the same call from a timer)
                        ];
                    // `unseen`: the agents a message started from a timer of the mod's, as the clock moved with no hook around it: the engine
                    // leaves every hook of the mod out of such a run (seen in the kit: a hook of the mod's own answers its call from inside a hook,
                    // and is left out of the same call from a timer)
                    if (options.unseen && moving)
                        options.unseen.push(e.to);
                    resumed.push("".concat(e.to, ": ").concat(e.text));
                    return [2 /*return*/, { isDelivered: true }];
            }
        });
    }); });
    // A command a test holds running until it lets it go, with what it then prints: `held.get(id)?.(text)`
    var held = new Map();
    // A call a test starts and leaves running, kept so its test can end it: `keep(call)`, then `await settle()` as the test ends.
    // Left running, the call ends after its test, and the look the mod takes as a call ends runs against a later test's files
    var kept = [];
    var keep = function (call) { return (kept.push(call.catch(function () { return undefined; })), call); };
    // Lets every held command go and every wait for a second end, until each kept call has ended
    var settle = function () { return __awaiter(void 0, void 0, void 0, function () {
        var isDone, all, n, _i, _a, _b, id, go;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    isDone = false;
                    all = Promise.all(kept.splice(0)).then(function () { return (isDone = true); });
                    n = 0;
                    _c.label = 1;
                case 1:
                    if (!(n < 2000 && !isDone)) return [3 /*break*/, 4];
                    for (_i = 0, _a = __spreadArray([], held, true); _i < _a.length; _i++) {
                        _b = _a[_i], id = _b[0], go = _b[1];
                        (held.delete(id), go(''));
                    }
                    wake();
                    return [4 /*yield*/, Promise.race([all, new Promise(function (resolve) { return setTimeout(function () { return resolve(); }, 5); })])];
                case 2:
                    _c.sent();
                    _c.label = 3;
                case 3:
                    n++;
                    return [3 /*break*/, 1];
                case 4:
                    if (!isDone)
                        throw new Error('a call the test kept did not end');
                    return [2 /*return*/];
            }
        });
    }); };
    on('tool.call', function (_, e) { return __awaiter(void 0, void 0, void 0, function () {
        var command, _a, _b, name_1, text_2, action, w, forGood, url;
        var _c, _d, _e, _f;
        var _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t;
        return __generator(this, function (_u) {
            switch (_u.label) {
                case 0:
                    if (e.tool === 'Agent')
                        agentModels.push(e.model);
                    command = String((_g = e.command) !== null && _g !== void 0 ? _g : '');
                    // The person says no to the app's prompt for this tool
                    // as the engine says it: an error result in words, the same for an approval cut short
                    if (files.get('refuse') === e.tool)
                        return [2 /*return*/, { result: "The user doesn't want to proceed with this tool use. The tool use was rejected (eg. if it was a file edit, the new_string was NOT written to the file). STOP what you are doing and wait for the user to tell you how to proceed.", isError: true }];
                    if (files.get('interrupt') === e.tool)
                        return [2 /*return*/, { result: '[Request interrupted by user for tool use]', isError: true }
                            // A command marked to fail at its end (npm run build # fails) fails as the engine's does, with what the test lays in `fails`
                        ];
                    // A command marked to fail at its end (npm run build # fails) fails as the engine's does, with what the test lays in `fails`
                    if (e.tool === 'Bash' && command.endsWith(' # fails'))
                        return [2 /*return*/, { result: "Exit code 1\n".concat((_h = files.get('fails')) !== null && _h !== void 0 ? _h : ''), isError: true }
                            // Claude Code's auto mode refuses this tool outright, as it does a background task's call, with no prompt to the person
                        ];
                    // Claude Code's auto mode refuses this tool outright, as it does a background task's call, with no prompt to the person
                    if (files.get('auto-refuse') === e.tool)
                        return [2 /*return*/, { result: "Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Unauthorized Access]. If you have other tasks that don't depend on this action, continue working on those.", isError: true }
                            // What the chat had been told when a hand-back reached the engine, which hands it on at once
                        ];
                    // What the chat had been told when a hand-back reached the engine, which hands it on at once
                    if (String(e.tool) === 'SubagentHandback')
                        (atHandback.push(appended.length), resumedAtHandback.push(resumed.length));
                    // Claude Code refuses a hand-back with a plain result too, as for a second report
                    if (String(e.tool) === 'SubagentHandback' && files.get('handback-not-sent'))
                        return [2 /*return*/, { result: { success: false, message: 'Nothing was sent: an earlier report of yours was already delivered.' } }
                            // A command started detached prints its process, as `echo $!` does
                        ];
                    // A command started detached prints its process, as `echo $!` does
                    if (e.tool === 'Bash' && /\bnohup\b/.test(command) && command.includes('$!'))
                        return [2 /*return*/, { result: { stdout: '48213\n', stderr: '', interrupted: false } }
                            // A command that writes a file of the memory folder, by a path the hook cannot read in it: `effect <name> <text>` writes it,
                            // `effect <name>` takes it away, and `effect <name> hold <key>` writes it once the test lets the call end
                            // Write to the person's rules and roles writes them, as the tool does
                        ];
                    // A command that writes a file of the memory folder, by a path the hook cannot read in it: `effect <name> <text>` writes it,
                    // `effect <name>` takes it away, and `effect <name> hold <key>` writes it once the test lets the call end
                    // Write to the person's rules and roles writes them, as the tool does
                    if (e.tool === 'Write' && /\/\.claude\/codopus\/(?:rules|roles)\//.test(String(e.file_path)))
                        files.set(String(e.file_path), String((_j = e.content) !== null && _j !== void 0 ? _j : ''));
                    if (!(e.tool === 'Bash' && command.startsWith('effect '))) return [3 /*break*/, 3];
                    _a = command.split(' '), _b = _a[1], name_1 = _b === void 0 ? '' : _b, text_2 = _a.slice(2);
                    if (!(text_2[0] === 'hold')) return [3 /*break*/, 2];
                    return [4 /*yield*/, new Promise(function (done) { var _a; return held.set((_a = text_2[1]) !== null && _a !== void 0 ? _a : '', done); })];
                case 1:
                    _u.sent();
                    _u.label = 2;
                case 2:
                    if (text_2.length)
                        files.set("".concat(MEMORY, "/").concat(name_1), text_2[0] === 'hold' ? text_2.slice(2).join(' ') : text_2.join(' '));
                    else
                        files.delete("".concat(MEMORY, "/").concat(name_1));
                    return [2 /*return*/, { result: { stdout: '', stderr: '', interrupted: false } }];
                case 3:
                    if (!(e.tool === 'Bash' && / # hold (\S+)$/.test(command))) return [3 /*break*/, 5];
                    _c = {};
                    _d = {};
                    return [4 /*yield*/, new Promise(function (done) { var _a, _b; return held.set((_b = (_a = command.match(/ # hold (\S+)$/)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : '', done); })];
                case 4: return [2 /*return*/, (_c.result = (_d.stdout = _u.sent(), _d.stderr = '', _d.interrupted = false, _d), _c)
                    // One sent to the background comes back at once, as the engine's does, and ends with the test
                ];
                case 5:
                    // One sent to the background comes back at once, as the engine's does, and ends with the test
                    if (e.tool === 'Bash' && e.run_in_background && command.startsWith('hold ')) {
                        void new Promise(function (done) { return held.set(command.slice(5), done); });
                        return [2 /*return*/, { result: { stdout: '', stderr: '', interrupted: false, backgroundTaskId: "bg-".concat(e.tool_use_id) } }];
                    }
                    if (!(e.tool === 'Bash' && command.startsWith('hold '))) return [3 /*break*/, 7];
                    _e = {};
                    _f = {};
                    return [4 /*yield*/, new Promise(function (done) { return held.set(command.slice(5), done); })];
                case 6: return [2 /*return*/, (_e.result = (_f.stdout = _u.sent(), _f.stderr = '', _f.interrupted = false, _f), _e)];
                case 7:
                    if (e.tool === 'Bash' && command.includes('admin'))
                        admins.push({ command: command, grants: __spreadArray([], files, true).filter(function (_a) {
                                var path = _a[0];
                                return path.startsWith("".concat(MEMORY, "/admin-grants/"));
                            }).map(function (_a) {
                                var text = _a[1];
                                return JSON.parse(text);
                            }) });
                    action = String((_k = e.action) !== null && _k !== void 0 ? _k : '');
                    if (files.has("result:".concat(e.tool, ":").concat(action)))
                        return [2 /*return*/, { result: JSON.parse((_l = files.get("result:".concat(e.tool, ":").concat(action))) !== null && _l !== void 0 ? _l : '{}') }
                            // A command prints what the test lays as stdout:<the command>
                        ];
                    // A command prints what the test lays as stdout:<the command>
                    if (e.tool === 'Bash' && files.has("stdout:".concat(command)))
                        return [2 /*return*/, { result: { stdout: files.get("stdout:".concat(command)), stderr: '', interrupted: false } }
                            // (a stop the test holds, `stop <task>`, as Claude Code's own stop of a task with helpers and commands takes seconds under load)
                        ];
                    if (!(e.tool === 'TaskStop')) return [3 /*break*/, 9];
                    return [4 /*yield*/, ((_m = options.slow) === null || _m === void 0 ? void 0 : _m.call(options, "stop ".concat(String(e.task_id))))];
                case 8:
                    _u.sent();
                    _u.label = 9;
                case 9:
                    if (e.tool === 'TaskStop')
                        stopped.push(String(e.task_id));
                    if (e.tool === 'SendMessage')
                        sent.push(String(e.message));
                    // A command that prints the key, as one could print it by mistake
                    if (e.tool === 'Bash' && String(e.command).includes('echo $API_KEY'))
                        return [2 /*return*/, { result: { stdout: "token is ".concat((_o = files.get('keychain:API_KEY')) !== null && _o !== void 0 ? _o : 'none'), stderr: '', interrupted: false } }
                            // A file that holds the key, as a .env does
                        ];
                    // A file that holds the key, as a .env does
                    if (e.tool === 'Read' && String(e.file_path).endsWith('/.env'))
                        return [2 /*return*/, { result: { type: 'text', file: { content: "API_KEY=".concat((_p = files.get('keychain:API_KEY')) !== null && _p !== void 0 ? _p : 'none') } } }
                            // A workflow runs in the background: the tool answers with its run, its task and where its transcripts go
                            // A command sent to the background answers at once with its task, as a real one did on 13 Nov; a watch the same
                        ];
                    // A workflow runs in the background: the tool answers with its run, its task and where its transcripts go
                    // A command sent to the background answers at once with its task, as a real one did on 13 Nov; a watch the same
                    if (e.tool === 'Bash' && e.run_in_background)
                        return [2 /*return*/, { result: { stdout: '', stderr: '', interrupted: false, isImage: false, noOutputExpected: false, backgroundTaskId: "bg-".concat(e.tool_use_id) } }
                            // SBOS's list of names, as the test lays it
                        ];
                    // SBOS's list of names, as the test lays it
                    if (e.tool === 'mcp__sbos__secrets')
                        return [2 /*return*/, { result: { content: [{ type: 'text', text: (_q = files.get('sbos:secrets')) !== null && _q !== void 0 ? _q : '[]' }] } }];
                    if (e.tool === 'Monitor') {
                        w = e;
                        forGood = w.persistent === undefined || w.persistent === true || w.persistent === 'true';
                        return [2 /*return*/, { result: { taskId: "mon-".concat(e.tool_use_id), timeoutMs: forGood ? 0 : Math.min((_r = w.timeout_ms) !== null && _r !== void 0 ? _r : 300000, 1800000), persistent: forGood } }];
                    }
                    url = String((_s = e.url) !== null && _s !== void 0 ? _s : '');
                    if (e.tool === 'WebFetch' && files.has("webfetch-error:".concat(url)))
                        return [2 /*return*/, { result: files.get("webfetch-error:".concat(url)), isError: true }];
                    if (e.tool === 'WebFetch' && files.has("webfetch-result:".concat(url)))
                        return [2 /*return*/, { result: JSON.parse((_t = files.get("webfetch-result:".concat(url))) !== null && _t !== void 0 ? _t : '{}') }];
                    if (e.tool === 'Workflow')
                        return [2 /*return*/, { result: { status: 'async_launched', taskId: 'wt1', runId: 'wf_1', taskType: 'local_workflow', workflowName: 'rounds', transcriptDir: '/t/wf_1', scriptPath: '/t/wf_1.js' } }];
                    return [2 /*return*/, { result: 'ran' }];
            }
        });
    }); });
    on('agent.spawn', function (_, e) {
        var _a, _b, _c, _d, _e;
        prompts.push(e.prompt);
        backgrounds.push(e.background);
        asked.push(e.model);
        types.push(e.subagentType);
        var resume = e.resume;
        // The model an agent's own type starts it on, by its task's few words, as Explore starts on Haiku
        return { model: (_d = (_c = (_a = options.startedOn) === null || _a === void 0 ? void 0 : _a[(_b = e.description) !== null && _b !== void 0 ? _b : '']) !== null && _c !== void 0 ? _c : options.model) !== null && _d !== void 0 ? _d : 'm', agentId: (_e = resume === null || resume === void 0 ? void 0 : resume.agentId) !== null && _e !== void 0 ? _e : "a".concat((spawned += 1)) };
    });
    // The kinds of agent the mod registers, by name
    on('agent.register', function (_, e) { var _a; return (registered.push(String(e.name)), (kindTools[String(e.name)] = (_a = e.tools) !== null && _a !== void 0 ? _a : []), { value: undefined }); });
    on('agent.list', function () { var _a; return ({ value: Object.entries((_a = options.agents) !== null && _a !== void 0 ? _a : {}).map(function (_a) {
            var _b, _c, _d;
            var id = _a[0], status = _a[1];
            return (__assign({ id: id, description: 'Listed by the engine', type: (_c = (_b = options.kinds) === null || _b === void 0 ? void 0 : _b[id]) !== null && _c !== void 0 ? _c : 'fork', status: status }, (((_d = options.parents) === null || _d === void 0 ? void 0 : _d[id]) ? { parentId: options.parents[id] } : {})));
        }) }); });
    on('session.start', function (_, e) { return ({ cwd: e.cwd }); });
    on('prompt.submit', function (_, e) {
        var _a;
        if (e.origin.kind !== 'composer')
            (submitted.push(e.text), submittedContext.push(((_a = e.context) !== null && _a !== void 0 ? _a : []).join('\n')));
        return { text: e.text, context: e.context };
    });
    on('turn.complete', function (_, e) { return ({ text: e.answer }); });
    on('turn.start', function (_, e) { return ({ turnId: e.turnId }); });
    // The sounds played and the notifications raised, each as "title | text"
    on('audio.play', function (_, e) {
        played.push(String(e.clip.asset));
        return { value: undefined };
    });
    // The app takes it, or, as the desktop app does today, takes none from a mod
    on('ui.notify', function (_, e) {
        var _a, _b;
        if ((_a = options.app) === null || _a === void 0 ? void 0 : _a.noSurface)
            return { value: { isSent: false, reason: 'no-surface' } };
        notified.push("".concat((_b = e.title) !== null && _b !== void 0 ? _b : '', " | ").concat(e.text));
        return { value: { isSent: true, channel: 'client' } };
    });
    on('tool.describe', function (_, e) { return ({ description: e.description }); });
    // The settings hooks beneath: none answers a permission request, unless a test lays one that allows
    on('classic.Notification', function () { return ({}); });
    on('classic.PostToolBatch', function () { return ({}); });
    on('classic.PermissionRequest', function () { return (files.has('settings:allow') ? { decision: { behavior: 'allow' } } : {}); });
    on('session.compact', function (_, e) {
        compacts.push(e.instructions);
        return { messages: e.messages };
    });
    return { hear: hear, windowsRuns: windowsRuns, files: files, completed: completed, pressRuns: pressRuns, titles: titles, compacts: compacts, opened: opened, tabs: tabs, viewed: viewed, stopped: stopped, killed: killed, closed: closed, logged: logged, sent: sent, appended: appended, submitted: submitted, submittedContext: submittedContext, resumed: resumed, atHandback: atHandback, resumedAtHandback: resumedAtHandback, mcps: mcps, clock: clock, copied: copied, stepped: stepped, played: played, notified: notified, osa: osa, own: own, shown: shown, dropped: dropped, terminals: terminals, sshed: sshed, events: events, held: held, keep: keep, settle: settle, keychain: keychain, admins: admins, boarded: boarded, wake: wake, gitRan: gitRan, backgrounds: backgrounds, agentModels: agentModels, asked: asked, types: types, registered: registered, kindTools: kindTools };
};
// A seal as the test world makes it: 64 hex digits from the key and the message, the same for the same two
var fakeSeal = function (key, message) {
    return Array.from({ length: 8 }, function (_, n) { return __spreadArray([], "".concat(n).concat(key, "\n").concat(message), true).reduce(function (h, c) { return Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; }, 2166136261 + n).toString(16).padStart(8, '0'); }).join('');
};
// A box's value as the test world seals it to a runner's key: hex of the key's start and the value, long as a real one, never the
// value itself as typed
var boxSealed = function (key, value) { return "".concat(__spreadArray([], "".concat(key.slice(0, 12), "|").concat(value), true).map(function (c) { return c.charCodeAt(0).toString(16).padStart(2, '0'); }).join('')).padEnd(344, 'A'); };
// The public half of a runner's key, as bin/admin puts it in a request
var BOX_PUBLIC = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA".concat('x'.repeat(300), "IDAQAB");
// One of the person's settings or texts as Config writes it: the file, and what Codopus knows it holds, so no check puts it back
var ownSet = function (files, name, text) {
    var _a;
    var _b;
    var kept = (function () {
        var _a, _b;
        try {
            return (_b = JSON.parse((_a = files.get("".concat(MEMORY, "/admin-known.json"))) !== null && _a !== void 0 ? _a : '{}').files) !== null && _b !== void 0 ? _b : {};
        }
        catch (_c) {
            return {};
        }
    })();
    var known = __assign(__assign({}, kept), (_a = {}, _a[name] = text, _a));
    if (!files.has('keychain:known'))
        files.set('keychain:known', 'key-known');
    var count = (function () {
        var _a, _b;
        try {
            return Number((_b = JSON.parse((_a = files.get("".concat(MEMORY, "/admin-known.json"))) !== null && _a !== void 0 ? _a : '{}').count) !== null && _b !== void 0 ? _b : 0) + 1;
        }
        catch (_c) {
            return 1;
        }
    })();
    files.set("".concat(MEMORY, "/admin-known.json"), JSON.stringify({ files: known, count: count, seal: fakeSeal((_b = files.get('keychain:known')) !== null && _b !== void 0 ? _b : '', "known\n".concat(count, "\n").concat(JSON.stringify(known))) }));
    files.set("".concat(MEMORY, "/").concat(name), text);
};
// A button of the open card by its key less the count of presses the card adds to it, where it adds one
var keyed = function (pane, base) { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
    switch (_a.label) {
        case 0: return [4 /*yield*/, pane.findAll({ type: 'Button' })];
        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return new RegExp("^".concat(base, "(?:-\\d+)?$")).test((_a = one.key) !== null && _a !== void 0 ? _a : ''); })];
    }
}); }); };
var pressed = function (pane, base) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, _b;
    var _c;
    var _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                _b = (_a = pane).press;
                _c = {};
                return [4 /*yield*/, keyed(pane, base)];
            case 1: return [2 /*return*/, _b.apply(_a, [(_c.key = (_e = (_d = (_f.sent())) === null || _d === void 0 ? void 0 : _d.key) !== null && _e !== void 0 ? _e : base, _c)])
                // How many tasks are under Done, as its heading says (`Done 2`, `Done 0` when none): read under its tab, the only place Done is
                // drawn, then All picked again, where the cards up are
            ];
        }
    });
}); };
// How many tasks are under Done, as its heading says (`Done 2`, `Done 0` when none): read under its tab, the only place Done is
// drawn, then All picked again, where the cards up are
var DONE_HEAD = /^Done [\d,]+$/;
var doneCount = function (pane) { return __awaiter(void 0, void 0, void 0, function () {
    var head;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, pressed(pane, 'tasks-finished')];
            case 1:
                _a.sent();
                return [4 /*yield*/, until(function () { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, pane.find({ type: 'Text', text: DONE_HEAD })];
                    }); }); })];
            case 2:
                head = _a.sent();
                return [4 /*yield*/, pressed(pane, 'tasks-all')];
            case 3:
                _a.sent();
                return [4 /*yield*/, until(function () { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, pane.find({ type: 'Text', text: DONE_HEAD })];
                            case 1: return [2 /*return*/, ((_a.sent()) ? undefined : true)];
                        }
                    }); }); })];
            case 4:
                _a.sent();
                return [2 /*return*/, head ? Number(String(head.text).replace(/\D/g, '')) : NaN];
        }
    });
}); };
var spawn = { subagentType: 'general-purpose', fork: false, background: true, description: 'Fix the nose' };
// The memory folder on the Windows PC of world(on, { windows: true })
var WINDOWS_MEMORY = 'C:/Users/sam/.claude/codopus';
var windowsPC = function (on, answer) {
    if (answer === void 0) { answer = function () { return undefined; }; }
    var runs = [];
    var said = function (stdout, exitCode) {
        if (exitCode === void 0) { exitCode = 0; }
        return ({ value: { exitCode: exitCode, stdout: stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } });
    };
    var wrapped = new Proxy(on, {
        apply: function (to, self, args) {
            var _a = args, name = _a[0], handle = _a[1];
            if (name !== 'process.run' || typeof handle !== 'function')
                return Reflect.apply(to, self, args);
            var run = function (c, e) {
                var _a, _b, _c, _d;
                var argv = __spreadArray([], e.argv, true);
                var inBash = argv[0] === GIT_BASH && argv[1] === '-c' && argv[2] === 'exec "$0" "$@"';
                var tool = String(inBash ? argv[3] : argv[0]);
                if (inBash && /^(?:ps|lsof|pgrep|pkill)$/.test(tool))
                    return said('', 1);
                if (inBash && tool === '/bin/sh' && argv[5] === 'echo $PPID')
                    return said('1\n');
                if (!inBash) {
                    var one = { argv: argv, env: __assign({}, ((_b = (_a = e.init) === null || _a === void 0 ? void 0 : _a.env) !== null && _b !== void 0 ? _b : {})), cwd: (_d = (_c = e.init) === null || _c === void 0 ? void 0 : _c.cwd) !== null && _d !== void 0 ? _d : '' };
                    runs.push(one);
                    var out = answer(one);
                    if (out !== undefined)
                        return said(out);
                }
                return handle(c, e);
            };
            return Reflect.apply(to, self, [name, run]);
        },
    });
    return { on: wrapped, runs: runs };
};
var until = function (look) { return __awaiter(void 0, void 0, void 0, function () {
    var end, got;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                end = Date.now() + 40000;
                _a.label = 1;
            case 1: return [4 /*yield*/, look()];
            case 2:
                got = _a.sent();
                if (got)
                    return [2 /*return*/, got];
                if (Date.now() > end)
                    return [2 /*return*/, undefined];
                return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(function () { return resolve(); }, 5); })];
            case 3:
                _a.sent();
                _a.label = 4;
            case 4: return [3 /*break*/, 1];
            case 5: return [2 /*return*/];
        }
    });
}); };
// Config's More opened, where it is closed
var moreShown = function (pane) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, keyed(pane, 'config-more-show')];
            case 1:
                if (!_a.sent()) return [3 /*break*/, 3];
                return [4 /*yield*/, pressed(pane, 'config-more-show')];
            case 2:
                _a.sent();
                _a.label = 3;
            case 3: return [2 /*return*/, until(function () { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, keyed(pane, 'config-more-hide')];
                        case 1: return [2 /*return*/, ((_a.sent()) ? true : undefined)];
                    }
                }); }); })];
        }
    });
}); };
// ---- Set-ups more than one area uses ----
var steps = function ($, index, model, agentId) { return __awaiter(void 0, void 0, void 0, function () {
    var chunks, _a, _b, _c, c, e_2_1;
    var _d, e_2, _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                chunks = [];
                _g.label = 1;
            case 1:
                _g.trys.push([1, 6, 7, 12]);
                _a = true, _b = __asyncValues($.turn.step(__assign({ turnId: 't', index: index, model: model, messageCount: 2 }, (agentId ? { agentId: agentId } : {}))));
                _g.label = 2;
            case 2: return [4 /*yield*/, _b.next()];
            case 3:
                if (!(_c = _g.sent(), _d = _c.done, !_d)) return [3 /*break*/, 5];
                _f = _c.value;
                _a = false;
                c = _f;
                chunks.push(c);
                _g.label = 4;
            case 4:
                _a = true;
                return [3 /*break*/, 2];
            case 5: return [3 /*break*/, 12];
            case 6:
                e_2_1 = _g.sent();
                e_2 = { error: e_2_1 };
                return [3 /*break*/, 12];
            case 7:
                _g.trys.push([7, , 10, 11]);
                if (!(!_a && !_d && (_e = _b.return))) return [3 /*break*/, 9];
                return [4 /*yield*/, _e.call(_b)];
            case 8:
                _g.sent();
                _g.label = 9;
            case 9: return [3 /*break*/, 11];
            case 10:
                if (e_2) throw e_2.error;
                return [7 /*endfinally*/];
            case 11: return [7 /*endfinally*/];
            case 12: return [2 /*return*/, chunks];
        }
    });
}); };
var ADMIN = '/plug/codopus/bin/admin';
var GRANTS = "".concat(MEMORY, "/admin-grants/");
var ALLOWED = "".concat(MEMORY, "/admin-allowed.json");
// A piece of work under way in a chat of Sam's, and the panel
var gated = function ($_1, on_2) {
    var args_1 = [];
    for (var _i = 2; _i < arguments.length; _i++) {
        args_1[_i - 2] = arguments[_i];
    }
    return __awaiter(void 0, __spreadArray([$_1, on_2], args_1, true), void 0, function ($, on, config, options) {
        var w, list, bash, labels, held, grants, press;
        if (config === void 0) { config = {}; }
        if (options === void 0) { options = {}; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    w = world(on, options);
                    w.files.set("".concat(MEMORY, "/config.json"), JSON.stringify(__assign({ name: 'Sam' }, config)));
                    return [4 /*yield*/, $.session.start(start)];
                case 1:
                    _a.sent();
                    return [4 /*yield*/, $.prompt.submit({ text: 'fix the hosts file', wait: false, origin: composer })
                        // (a plan's task, whose release waits for the press, as a task outside a plan's goes out with nothing asked)
                    ];
                case 2:
                    _a.sent();
                    // (a plan's task, whose release waits for the press, as a task outside a plan's goes out with nothing asked)
                    return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Fix the hosts file', prompt: 'fix the hosts file\nPlan to-do: hosts/1' }))];
                case 3:
                    // (a plan's task, whose release waits for the press, as a task outside a plan's goes out with nothing asked)
                    _a.sent();
                    return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
                case 4:
                    list = _a.sent();
                    bash = function (id, command, agentId, more) {
                        if (agentId === void 0) { agentId = 'a1'; }
                        if (more === void 0) { more = {}; }
                        return $.tool.call(__assign({ tool: 'Bash', tool_use_id: id, command: command, agentId: agentId }, more));
                    };
                    labels = function () { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, list.findAll({ type: 'Button' })];
                            case 1: return [2 /*return*/, (_a.sent()).map(function (one) { var _a; return String((_a = one.props.label) !== null && _a !== void 0 ? _a : ''); })
                                // The call is held once its buttons are on the card
                            ];
                        }
                    }); }); };
                    held = function (id) { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, until(function () { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
                                return [2 /*return*/, keyed(list, "gate-".concat(id, "-0-deny"))];
                            }); }); })];
                    }); }); };
                    grants = function () { return __spreadArray([], w.files.keys(), true).filter(function (path) { return path.startsWith(GRANTS); }); };
                    press = function (key) { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, pressed(list, key)];
                            case 1: return [2 /*return*/, (_a.sent(), w.wake())];
                        }
                    }); }); };
                    return [2 /*return*/, __assign(__assign({}, w), { holding: w.held, list: list, bash: bash, labels: labels, held: held, grants: grants, press: press })];
            }
        });
    });
};
// A prompt's Yes or No, by the start of its key: the prompt's id and the count of presses follow
var button = function (pane, start) { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
    switch (_a.label) {
        case 0: return [4 /*yield*/, pane.findAll({ type: 'Button' })];
        case 1: return [2 /*return*/, (_a.sent()).find(function (one) { var _a; return String((_a = one.key) !== null && _a !== void 0 ? _a : '').startsWith(start); })];
    }
}); }); };
var NOW = 1700000000000;
// This chat's own work as its file shares it with the other chats
var read$todos = function (files) { return __awaiter(void 0, void 0, void 0, function () { var _a, _b, _c; return __generator(this, function (_d) {
    return [2 /*return*/, ((_c = (_b = JSON.parse((_a = files.get("".concat(MEMORY, "/live/engine-id.json"))) !== null && _a !== void 0 ? _a : '{}').cards) === null || _b === void 0 ? void 0 : _b.find(function (one) { return one.id === 'a1'; })) !== null && _c !== void 0 ? _c : {})
        // Another chat's file as that chat writes it: one piece of work that asks for a go-ahead, and one that runs
    ];
}); }); };
// Another chat's file as that chat writes it: one piece of work that asks for a go-ahead, and one that runs
var otherChat = function (at, chat, title) {
    if (chat === void 0) { chat = 'chat-b'; }
    if (title === void 0) { title = 'Billing page'; }
    return JSON.stringify({
        chat: chat,
        title: title,
        folder: '/repo/billing',
        host: '',
        at: at,
        cards: [
            { id: 'b1', parentId: '', isFork: false, tokens: 0, model: 'claude-opus-5-5', title: 'Send the invoices', words: 'send them', items: [{ text: 'Draft the mail', state: 'done' }], entries: [{ at: at, kind: 'note', text: 'I drafted the mail.' }], answer: '', ask: { text: 'May I send 12 invoices?', choices: ['Send', 'Not now'], from: 'b1', at: at }, startedAt: at - 60000, endedAt: 0, status: 'working' },
            { id: 'b2', parentId: '', isFork: false, tokens: 0, title: 'Check the totals', words: 'check', items: [], entries: [{ at: at, kind: 'note', text: 'Adding up March.' }], answer: '', startedAt: at - 30000, endedAt: 0, status: 'working' },
        ],
    });
};
// A drawing past what the app draws (2000 parts, 32 deep, 262144 characters) is thrown away whole by the app, with no word to the
// mod, and the tab says "Nothing to show yet" for good (19 Nov: Details of a task with 22 helpers and 206 ended commands). The
// app's own check, as it runs before it draws a tab
var appDraws = function (tree) {
    var parts = 0;
    var deepest = 0;
    var plain = function (n) {
        var _a, _b;
        if (n === null || n === undefined || typeof n === 'boolean')
            return null;
        if (typeof n === 'string' || typeof n === 'number')
            return String(n);
        if (Array.isArray(n))
            return n.map(plain).filter(function (one) { return one !== null; });
        var el = n;
        var props = {};
        for (var _i = 0, _c = Object.entries((_a = el.props) !== null && _a !== void 0 ? _a : {}); _i < _c.length; _i++) {
            var _d = _c[_i], k = _d[0], v = _d[1];
            if (typeof v !== 'function' && k !== 'children' && v !== undefined)
                props[k] = v;
        }
        return { type: el.type, props: __assign(__assign({}, props), { key: el.key }), children: ((_b = el.children) !== null && _b !== void 0 ? _b : []).map(plain).filter(function (one) { return one !== null; }) };
    };
    var walk = function (n, depth) {
        var _a;
        if (typeof n === 'string')
            return void (parts += 1);
        var el = n;
        parts += 1;
        deepest = Math.max(deepest, depth + 1);
        for (var _i = 0, _b = (_a = el.children) !== null && _a !== void 0 ? _a : []; _i < _b.length; _i++) {
            var child = _b[_i];
            walk(child, depth + 1);
        }
    };
    var sent = plain(tree);
    walk(sent, 0);
    return { parts: parts, deepest: deepest, chars: JSON.stringify(sent).length, isDrawn: parts <= 2000 && deepest <= 32 && JSON.stringify(sent).length <= 262144 };
};
// The desktop draws each moving picture (an Svg with isInteractive) in a frame of its own, and when a pane is drawn again keeps a
// frame it drew before, its animation going on, only as its engine surface matches them (Uc, in the app's own code): in the new
// drawing's order, each takes the first frame of the drawing before, at or after the last one taken, that is the same picture with
// the same words and size, whose elements from the pane's top down are as many and of the same kinds, and none of them taken for
// another place. Any other is made anew and its animation starts again (27 Nov: rings that turned a little and jumped back). Each
// moving picture of the new drawing, by its words, and whether the app keeps it
var appKeeps = function (before, after) {
    var TAGS = { Box: 'div', Text: 'span', div: 'div', span: 'span', b: 'b' };
    var framesOf = function (root) {
        var out = [];
        var walk = function (n, path, tags) {
            var _a, _b;
            if (!n || typeof n !== 'object')
                return;
            if (Array.isArray(n))
                return n.forEach(function (one) { return walk(one, path, tags); });
            var el = n;
            var p = (_a = el.props) !== null && _a !== void 0 ? _a : {};
            if (el.type === 'Svg') {
                if (p.isInteractive)
                    out.push({ path: __spreadArray(__spreadArray([], path, true), [el], false), tags: __spreadArray(__spreadArray([], tags, true), ['iframe'], false), leaf: JSON.stringify([p.source, p.alt, p.width, p.height]), alt: String(p.alt), isMoving: String(p.source).includes('<animate') });
                return;
            }
            // A part that is no element of the app's own puts its children in its parent's place
            var tag = el.type ? TAGS[el.type] : undefined;
            for (var _i = 0, _c = (_b = el.children) !== null && _b !== void 0 ? _b : []; _i < _c.length; _i++) {
                var child = _c[_i];
                tag ? walk(child, __spreadArray(__spreadArray([], path, true), [el], false), __spreadArray(__spreadArray([], tags, true), [tag], false)) : walk(child, path, tags);
            }
        };
        walk(root, [], []);
        return out;
    };
    var old = framesOf(before);
    var map = new Map();
    var used = new Set();
    var from = 0;
    return framesOf(after).flatMap(function (f) {
        var i = old.findIndex(function (o, n) { return n >= from && o.path.length === f.path.length && o.leaf === f.leaf && f.path.every(function (el, k) { return (map.has(el) ? map.get(el) === o.path[k] : !used.has(o.path[k]) && o.tags[k] === f.tags[k]); }); });
        if (i !== -1)
            ((from = i + 1), f.path.forEach(function (el, k) { return (map.set(el, old[i].path[k]), used.add(old[i].path[k])); }));
        return f.isMoving ? [{ alt: f.alt, isKept: i !== -1 }] : [];
    });
};
