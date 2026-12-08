// Memory files in the mod's tabs, and Config's Memory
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
test('a memory path in a reply opens in a tab of the mod on the desktop, never the app file pane; the terminal keeps its own', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, tabs, MSG, said, plain, _b, reply, drawn, words, coded, _c, other, _d, opened, tab, text, _e;
    var _this = this;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                _a = world(on), files = _a.files, tabs = _a.tabs;
                files.set("".concat(MEMORY, "/words/chat-1.md"), "# Launch video\n\nSee also ".concat(MEMORY, "/streams/launch.md.\n"));
                files.set("".concat(MEMORY, "/streams/launch.md"), '# Launch\n\nThe brief.\n');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _f.sent();
                MSG = { plugin: 'codopus', component: 'AssistantMessage', requestId: 'm1' };
                said = "Its account is in `".concat(MEMORY, "/words/chat-1.md`, and [the brief](").concat(MEMORY, "/streams/launch.md); the repo is /repo/x.md. **").concat(MEMORY, "/index.md** at ").concat(MEMORY, "/log.md:12, run `cat ").concat(MEMORY, "/log.md`.\n\n```\ncat ").concat(MEMORY, "/log.md\n```");
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { props: { text: said, isFirstOfReply: true }, surface: 'terminal' }))];
            case 2:
                plain = _f.sent();
                _b = expect;
                return [4 /*yield*/, plain.find({ type: 'Text', text: "the engine's own" })];
            case 3:
                _b.apply(void 0, [_f.sent()]).toBeDefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { props: { text: said, isFirstOfReply: true }, surface: 'desktop' }))];
            case 4:
                reply = _f.sent();
                return [4 /*yield*/, reply.find({ type: 'Markdown' })];
            case 5:
                drawn = _f.sent();
                words = "file://".concat(MEMORY, "/words/chat-1.md");
                expect(drawn === null || drawn === void 0 ? void 0 : drawn.props.text).toContain("[`".concat(MEMORY, "/words/chat-1.md`](").concat(words, ")"));
                expect(drawn === null || drawn === void 0 ? void 0 : drawn.props.text).toContain("[the brief](file://".concat(MEMORY, "/streams/launch.md)"));
                // Other paths and a fenced block stay as written
                expect(drawn === null || drawn === void 0 ? void 0 : drawn.props.text).toContain('the repo is /repo/x.md.');
                expect(drawn === null || drawn === void 0 ? void 0 : drawn.props.text).toContain("cat ".concat(MEMORY, "/log.md\n"));
                // Bold keeps its marks, a line number is not the file's, and code holding more than a path stays code
                expect(drawn === null || drawn === void 0 ? void 0 : drawn.props.text).toContain("**[".concat(MEMORY, "/index.md](file://").concat(MEMORY, "/index.md)**"));
                expect(drawn === null || drawn === void 0 ? void 0 : drawn.props.text).toContain("[".concat(MEMORY, "/log.md:12](file://").concat(MEMORY, "/log.md),"));
                expect(drawn === null || drawn === void 0 ? void 0 : drawn.props.text).toContain("run `cat ".concat(MEMORY, "/log.md`."));
                expect(drawn === null || drawn === void 0 ? void 0 : drawn.props.pressableLinks).toEqual([words, "file://".concat(MEMORY, "/streams/launch.md"), "file://".concat(MEMORY, "/index.md"), "file://".concat(MEMORY, "/log.md")]);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'm3', props: { text: "```\ncat ".concat(MEMORY, "/log.md\n```"), isFirstOfReply: true }, surface: 'desktop' }))];
            case 6:
                coded = _f.sent();
                _c = expect;
                return [4 /*yield*/, coded.find({ type: 'Text', text: "the engine's own" })];
            case 7:
                _c.apply(void 0, [_f.sent()]).toBeDefined();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { requestId: 'm2', props: { text: 'See /repo/x.md', isFirstOfReply: true }, surface: 'desktop' }))];
            case 8:
                other = _f.sent();
                _d = expect;
                return [4 /*yield*/, other.find({ type: 'Text', text: "the engine's own" })];
            case 9:
                _d.apply(void 0, [_f.sent()]).toBeDefined();
                // Pressed, the file opens in a tab of its own named after its heading, and a memory link in it opens there too
                return [4 /*yield*/, reply.press({ key: String(drawn === null || drawn === void 0 ? void 0 : drawn.key), link: { href: words } })];
            case 10:
                // Pressed, the file opens in a tab of its own named after its heading, and a memory link in it opens there too
                _f.sent();
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tabs.find(function (tab) { return tab.startsWith('memory-words-chat-1-md-'); })];
                    }); }); })];
            case 11:
                opened = _f.sent();
                expect(opened).toMatch(/^memory-words-chat-1-md-\d+: Launch video$/);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: (opened !== null && opened !== void 0 ? opened : '').split(':')[0], surface: 'desktop' }))];
            case 12:
                tab = _f.sent();
                return [4 /*yield*/, tab.find({ type: 'Markdown' })];
            case 13:
                text = _f.sent();
                expect(text === null || text === void 0 ? void 0 : text.props.text).toContain('# Launch video');
                expect(text === null || text === void 0 ? void 0 : text.props.text).toContain("[".concat(MEMORY, "/streams/launch.md](file://").concat(MEMORY, "/streams/launch.md)."));
                return [4 /*yield*/, tab.press({ key: String(text === null || text === void 0 ? void 0 : text.key), link: { href: "file://".concat(MEMORY, "/streams/launch.md") } })];
            case 14:
                _f.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tabs.find(function (one) { return /^memory-streams-launch-md-\d+: Launch$/.test(one); })];
                    }); }); })];
            case 15:
                _e.apply(void 0, [_f.sent()]).toBeDefined();
                return [2 /*return*/];
        }
    });
}); });
test("Memory is in Config, not at the panel's top: its Open opens the memory folder in Finder, and in the terminal as a tab of the panel", function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, shown, tabs, panel, _b, config, _c, _d, _e, terminal, _f;
    var _this = this;
    var _g;
    return __generator(this, function (_h) {
        switch (_h.label) {
            case 0:
                _a = world(on), shown = _a.shown, tabs = _a.tabs;
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _h.sent();
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { props: __assign(__assign({}, LIST.props), { bodyColumns: 80 }), surface: 'desktop' }))];
            case 2:
                panel = _h.sent();
                _b = expect;
                return [4 /*yield*/, panel.findAll({ type: 'Button' })];
            case 3:
                _b.apply(void 0, [(_h.sent()).some(function (one) { return one.props.label === 'Memory'; })]).toBe(false);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'config', props: __assign(__assign({}, LIST.props), { title: 'Config', bodyColumns: 80 }), surface: 'desktop' }))];
            case 4:
                config = _h.sent();
                _c = expect;
                return [4 /*yield*/, config.find({ type: 'Text', text: 'Memory' })];
            case 5:
                _c.apply(void 0, [_h.sent()]).toBeDefined();
                _d = expect;
                return [4 /*yield*/, keyed(config, 'config-memory-open')];
            case 6:
                _d.apply(void 0, [(_g = (_h.sent())) === null || _g === void 0 ? void 0 : _g.props.label]).toBe('Open');
                return [4 /*yield*/, pressed(config, 'config-memory-open')];
            case 7:
                _h.sent();
                _e = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, shown.find(function (argv) { return argv[1] === MEMORY; })];
                    }); }); })];
            case 8:
                _e.apply(void 0, [_h.sent()]).toEqual(['open', MEMORY]);
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, LIST), { requestId: 'config', props: __assign(__assign({}, LIST.props), { title: 'Config', bodyColumns: 80 }), surface: 'terminal' }))];
            case 9:
                terminal = _h.sent();
                return [4 /*yield*/, pressed(terminal, 'config-memory-open')];
            case 10:
                _h.sent();
                _f = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tabs.find(function (tab) { return /^memory-.*: Memory$/.test(tab); })];
                    }); }); })];
            case 11:
                _f.apply(void 0, [_h.sent()]).toBeDefined();
                return [2 /*return*/];
        }
    });
}); });
test('every chat starts the catch-up a minute after it loads and every ten minutes, with memory and its chat records only, never the other Macs; and the tidy of what tasks left two minutes after it loads, every ten minutes and as a task stops', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var _a, files, own, clock, runs, tidies, stop;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _a = world(on), files = _a.files, own = _a.own, clock = _a.clock;
                on('classic.SubagentStop', function () { return ({ value: {} }); });
                files.set("".concat(MEMORY, "/config.json"), JSON.stringify({ macs: ['sam@m4.local'] }));
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _c.sent();
                runs = function () { return own.filter(function (one) { var _a; return String((_a = one[5]) !== null && _a !== void 0 ? _a : '').endsWith('/bin/catch-up'); }); };
                tidies = function () { return own.filter(function (one) { var _a; return String((_a = one[5]) !== null && _a !== void 0 ? _a : '').endsWith('/bin/tidy'); }); };
                expect(runs()).toHaveLength(0);
                return [4 /*yield*/, clock.advance(61000)];
            case 2:
                _c.sent();
                expect(runs()).toHaveLength(1);
                expect((_b = runs()[0]) === null || _b === void 0 ? void 0 : _b.slice(6)).toEqual([MEMORY, "".concat(HOME, "/.claude/projects")]);
                expect(tidies()).toHaveLength(0);
                return [4 /*yield*/, clock.advance(60000)];
            case 3:
                _c.sent();
                expect(tidies().map(function (one) { return one.slice(6); })).toEqual([[MEMORY]]);
                return [4 /*yield*/, clock.advance(9 * 60000)];
            case 4:
                _c.sent();
                expect(runs()).toHaveLength(2);
                expect(tidies()).toHaveLength(2);
                // A task that stops starts it again, at once (bin/tidy keeps its own pause); a helper's stop does not
                return [4 /*yield*/, $.prompt.submit({ text: 'shoot the pages', wait: false, origin: composer })];
            case 5:
                // A task that stops starts it again, at once (bin/tidy keeps its own pause); a helper's stop does not
                _c.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Shoot the pages', prompt: 'shoot' }))];
            case 6:
                _c.sent();
                return [4 /*yield*/, $.agent.spawn(__assign(__assign({}, spawn), { description: 'Shoot the footer', prompt: 'footer', parentAgentId: 'a1' }))];
            case 7:
                _c.sent();
                stop = function (id) { return $.classic.SubagentStop({ agent_id: id, agent_type: 'general-purpose', agent_transcript_path: '', stop_hook_active: false, background_tasks: [] }); };
                return [4 /*yield*/, stop('a2')];
            case 8:
                _c.sent();
                expect(tidies()).toHaveLength(2);
                return [4 /*yield*/, stop('a1')];
            case 9:
                _c.sent();
                expect(tidies().map(function (one) { return one.slice(6); })).toEqual([[MEMORY], [MEMORY], [MEMORY]]);
                return [2 /*return*/];
        }
    });
}); });
// On Windows a memory path is from the drive, C:/Users/..., which a file link writes as file:///C:/Users/...; and the catch-up starts
// apart from the chat by PowerShell, as the watcher does, while nothing tidies what tasks left there
test('on a Windows PC a memory path in a reply is a file:/// link that opens in a tab of the mod, and the catch-up starts apart by PowerShell with the chat records of the profile', function ($, on) { return __awaiter(_this, void 0, void 0, function () {
    var pc, _a, files, tabs, clock, windowsRuns, MSG, reply, drawn, href, _b, started;
    var _this = this;
    var _c, _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                pc = windowsPC(on);
                _a = world(pc.on, { windows: true }), files = _a.files, tabs = _a.tabs, clock = _a.clock, windowsRuns = _a.windowsRuns;
                files.set("".concat(WINDOWS_MEMORY, "/words/chat-1.md"), '# Launch video\n');
                return [4 /*yield*/, $.session.start(start)];
            case 1:
                _f.sent();
                MSG = { plugin: 'codopus', component: 'AssistantMessage', requestId: 'm1' };
                return [4 /*yield*/, $.ui.mount(__assign(__assign({}, MSG), { props: { text: "Its account is in ".concat(WINDOWS_MEMORY, "/words/chat-1.md."), isFirstOfReply: true }, surface: 'desktop' }))];
            case 2:
                reply = _f.sent();
                return [4 /*yield*/, reply.find({ type: 'Markdown' })];
            case 3:
                drawn = _f.sent();
                href = "file:///".concat(WINDOWS_MEMORY, "/words/chat-1.md");
                expect(drawn === null || drawn === void 0 ? void 0 : drawn.props.text).toBe("Its account is in [".concat(WINDOWS_MEMORY, "/words/chat-1.md](").concat(href, ")."));
                expect(drawn === null || drawn === void 0 ? void 0 : drawn.props.pressableLinks).toEqual([href]);
                return [4 /*yield*/, reply.press({ key: String(drawn === null || drawn === void 0 ? void 0 : drawn.key), link: { href: href } })];
            case 4:
                _f.sent();
                _b = expect;
                return [4 /*yield*/, until(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                        return [2 /*return*/, tabs.find(function (tab) { return /^memory-words-chat-1-md-\d+: Launch video$/.test(tab); })];
                    }); }); })];
            case 5:
                _b.apply(void 0, [_f.sent()]).toBeDefined();
                return [4 /*yield*/, reply.unmount()
                    // A minute on, the catch-up, its words in the environment of a hidden window of Git's bash, never a shell of the engine's own
                ];
            case 6:
                _f.sent();
                // A minute on, the catch-up, its words in the environment of a hidden window of Git's bash, never a shell of the engine's own
                return [4 /*yield*/, clock.advance(61000)];
            case 7:
                // A minute on, the catch-up, its words in the environment of a hidden window of Git's bash, never a shell of the engine's own
                _f.sent();
                started = pc.runs.filter(function (run) { var _a; return String((_a = run.env.CODOPUS_RUN) !== null && _a !== void 0 ? _a : '').includes('/bin/catch-up'); });
                expect(started).toHaveLength(1);
                expect((_c = started[0]) === null || _c === void 0 ? void 0 : _c.argv.join(' ')).toContain('Start-Process -WindowStyle Hidden');
                expect((_d = started[0]) === null || _d === void 0 ? void 0 : _d.env.CODOPUS_RUN).toContain("set -- '".concat(WINDOWS_MEMORY, "' '").concat(PLUGIN, "/bin/catch-up' '").concat(WINDOWS_MEMORY, "' 'C:/Users/sam/.claude/projects';"));
                expect((_e = started[0]) === null || _e === void 0 ? void 0 : _e.env.CODOPUS_RUN).toMatch(/exec nice -n 10 "\$@" >> "\$l" 2>&1 < \/dev\/null$/);
                expect(windowsRuns.filter(function (argv) { return argv.join(' ').includes('POSIX::setsid'); })).toEqual([]);
                return [2 /*return*/];
        }
    });
}); });
