// A piece of work's own chat, read for its Details tab: what it was told, what it wrote, each tool step; and opening that tab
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
var _this = this;
// A picture a step can make, by its name
var IMAGE = /\.(png|jpe?g|gif|webp|svg)$/i;
// The most picture files one command may name and still be taken to have made them
var SEEN_MOST = 4;
// The pictures one tool step made: a file it wrote or sent, and the picture files its command or output names or that it looked
// at, which count when made since the work began (a work looks at what it rendered)
var picturesOf = function (use) {
    var _a, _b;
    var input = (_a = use.input) !== null && _a !== void 0 ? _a : {};
    var given = function (key) { return (typeof input[key] === 'string' ? String(input[key]) : ''); };
    if (use.isError)
        return { pictures: [], seen: [] };
    // One file as /tmp and /private/tmp alike, and a Windows one with forward slashes
    var same = function (path) { return slashed(path).replace(/^\/private(?=\/(tmp|var)\/)/, ''); };
    var sent = use.tool === 'SendUserFile' && Array.isArray(input.files) ? input.files.filter(function (one) { return typeof one === 'string'; }) : [];
    var written = ['Write', 'Edit'].includes(use.tool) ? [given('file_path')] : [];
    var named = use.tool === 'Bash' ? namedPaths("".concat(given('command'), "\n").concat((_b = use.text) !== null && _b !== void 0 ? _b : '')) : use.tool === 'Read' ? [given('file_path')] : [];
    // A command that lists a folder of pictures made none of them: past a few, it names none
    var seen = __spreadArray([], new Set(named.filter(function (one) { return IMAGE.test(one); }).map(same)), true);
    return { pictures: __spreadArray([], new Set(__spreadArray(__spreadArray([], written, true), sent, true).filter(function (one) { return IMAGE.test(one); }).map(same)), true), seen: seen.length > SEEN_MOST ? [] : seen };
};
// A tool's name as a person reads it: the last part of a connector's tool, in words
var toolName = function (tool) { var _a; return (tool.startsWith('mcp__') ? ((_a = tool.split('__').pop()) !== null && _a !== void 0 ? _a : tool).replaceAll('_', ' ') : tool); };
// (on Windows a backslash parts a path as a slash does)
var fileName = function (path) { var _a; return (_a = (isWindows ? path.split(/[\\/]/) : path.split('/')).pop()) !== null && _a !== void 0 ? _a : path; };
// What a tool step was for: the call's own description where it has one, else what it was pointed at
var aim = function (input) {
    var given = function (key) { return (typeof input[key] === 'string' ? String(input[key]) : ''); };
    var path = given('file_path') || given('path') || given('notebook_path');
    return given('description') || (path && fileName(path)) || given('pattern') || given('query') || given('url') || given('skill') || given('command') || given('prompt') || given('message') || '';
};
// One tool step as one short line. What the work wrote for the person through a tool is its own words, not a step
var stepOf = function (use) {
    var _a, _b;
    var input = (_a = use.input) !== null && _a !== void 0 ? _a : {};
    var given = function (key) { return (typeof input[key] === 'string' ? String(input[key]) : ''); };
    if (isTool(use.tool, 'note'))
        return { kind: 'said', text: given('text'), isUse: true };
    if (use.tool === 'SubagentHandback' || isTool(use.tool, 'report'))
        return { kind: 'said', text: whole(given('message')), full: given('message'), isUse: true };
    if (use.tool === 'Agent')
        return { kind: 'step', text: "Started a helper: ".concat(given('description') || 'unnamed'), isError: use.isError, isUse: true, tool: use.tool, name: given('description') };
    var file = given('file_path') || given('notebook_path');
    var text = isTool(use.tool, 'todo')
        ? "".concat((_b = { doing: 'Started', done: 'Done', dropped: 'Dropped' }[given('state')]) !== null && _b !== void 0 ? _b : 'To-do', ": ").concat(given('item'))
        : given('description')
            ? oneLine(given('description'))
            : file
                ? "".concat(toolName(use.tool), " ").concat(fileName(file))
                : [toolName(use.tool), oneLine(aim(input))].filter(Boolean).join(': ');
    var _c = picturesOf(use), pictures = _c.pictures, seen = _c.seen;
    return __assign(__assign(__assign(__assign({ kind: 'step' }, (use.tool_use_id ? { id: use.tool_use_id } : {})), { text: text.length > STEP_CHARS ? "".concat(text.slice(0, STEP_CHARS), " \u2026") : text, isError: use.isError, isUse: true, tool: use.tool }), (pictures.length ? { pictures: pictures } : {})), (seen.length ? { seen: seen } : {}));
};
// The steps of an opened run as it lists them: helpers started one after another are one line, named by what their names share
var listed = function (steps) {
    return steps.reduce(function (all, line) {
        var _a, _b, _c, _d;
        var last = all.at(-1);
        if (line.tool !== 'Agent' || (last === null || last === void 0 ? void 0 : last.tool) !== 'Agent' || line.isError || last.isError)
            return __spreadArray(__spreadArray([], all, true), [__assign(__assign({}, line), { covers: line.name })], false);
        var names = __spreadArray(__spreadArray([], ((_a = last.covers) !== null && _a !== void 0 ? _a : '').split('\n'), true), [(_b = line.name) !== null && _b !== void 0 ? _b : ''], false);
        var first = (_c = names[0]) !== null && _c !== void 0 ? _c : '';
        var end = (_d = names.at(-1)) !== null && _d !== void 0 ? _d : '';
        var same = 0;
        while (same < first.length && names.every(function (name) { return name[same] === first[same]; }))
            same += 1;
        var text = same >= 6 ? "Started ".concat(names.length, " helpers: ").concat(first, " to ").concat(end.slice(same) || end) : "Started ".concat(names.length, " helpers: ").concat(names.slice(0, 3).join(', ')).concat(names.length > 3 ? " and ".concat(names.length - 3, " more") : '');
        return __spreadArray(__spreadArray([], all.slice(0, -1), true), [__assign(__assign({}, last), { text: text, covers: names.join('\n') })], false);
    }, []);
};
// A message as the chat draws it: whole, unless it is too long for one drawing
var whole = function (text) { return (text.length > SAID_CHARS ? "".concat(text.slice(0, SAID_CHARS), "\n\n\u2026") : text); };
// What the app adds around a message for the model alone is no part of the chat
var unwrapped = function (text) {
    var _a;
    return ((_a = text.replace(/<system-reminder[^>]*>[\s\S]*?<\/system-reminder[^>]*>/g, '').split(workHead())[0]) !== null && _a !== void 0 ? _a : '')
        .replace(PANEL_RULE, '')
        .trim();
};
var bare = function (text) { return whole(unwrapped(text)); };
// The chat of a piece of work as lines. The rows the engine gives hold each message's text and its tool calls, and no thinking
var talkOf = function (rows) {
    return rows.flatMap(function (row) {
        var text = bare(row.text);
        var moved = row.role === 'user' ? MODEL_LINE.exec(text) : null;
        if (moved)
            return [{ kind: 'model', text: "".concat(MODEL_HEAD).concat(moved[1], " \u00B7 ").concat(moved[2]) }];
        if (row.role === 'user')
            return text ? [{ kind: 'told', text: text }] : [];
        return __spreadArray(__spreadArray([], (text ? [__assign({ kind: 'said', text: text }, (text.length < unwrapped(row.text).length ? { full: unwrapped(row.text) } : {}))] : []), true), row.toolUses.map(stepOf), true);
    });
};
// A run of tool steps in a few words, as the app's own chat folds one: "Ran 3 commands, read 2 files"
var folded = function (steps) {
    var count = function (tools) { return steps.filter(function (line) { var _a; return tools.includes((_a = line.tool) !== null && _a !== void 0 ? _a : ''); }).length; };
    var some = function (n, did, thing) { return (n ? "".concat(did, " ").concat(n, " ").concat(thing).concat(n === 1 ? '' : 's') : ''); };
    var known = ['Bash', 'Read', 'Edit', 'Write', 'NotebookEdit', 'Grep', 'Glob', 'Agent', "".concat(TOOLS, "todo"), "".concat(OLD_TOOLS, "todo")];
    var parts = [
        some(count(['Bash']), 'ran', 'command'),
        some(count(['Read']), 'read', 'file'),
        some(count(['Edit', 'Write', 'NotebookEdit']), 'edited', 'file'),
        some(count(['Grep', 'Glob']), 'made', 'search'),
        some(count(['Agent']), 'started', 'helper'),
        count(["".concat(TOOLS, "todo"), "".concat(OLD_TOOLS, "todo")]) ? 'updated its to-dos' : '',
        some(steps.filter(function (line) { var _a; return !known.includes((_a = line.tool) !== null && _a !== void 0 ? _a : ''); }).length, 'used', 'other tool'),
        steps.some(function (line) { return line.isError; }) ? "".concat(steps.filter(function (line) { return line.isError; }).length, " failed") : '',
    ]
        .filter(Boolean)
        .join(', ');
    return "".concat(parts.charAt(0).toUpperCase()).concat(parts.slice(1));
};
// A message as it is compared: on one line, without quote marks or the app's own tags
var flat = function (text) { return oneLine(text.replace(/<\/?pasted_content[^>]*>/g, ' ')).replace(/["“”]/g, ''); };
// Each steer of the person's is shown once, in their words, where it arrived. One sent to work that had stopped is a message in the rows
// the engine gives: it takes that message's place. One sent to work under way is in no row: it goes before what the work did
// about it, its to-dos and the line it then wrote. One the work has written nothing since is last. One whose reading is followed
// (isFollowed) says when it was sent and whether it was read
var withSteers = function (lines, entries) {
    var all = __spreadArray([], lines, true);
    var from = 1;
    entries.forEach(function (entry, i) {
        var _a, _b, _c, _d, _e, _f, _g;
        if (entry.kind !== 'steer')
            return;
        var text = oneLine(entry.text.replace(/<\/?pasted_content[^>]*>/g, ' '));
        var when = isFollowed(entry) ? __assign(__assign({ sentAt: entry.at }, (entry.readAt ? { readAt: entry.readAt } : {})), (entry.isLost ? { isLost: true } : {})) : {};
        var head = flat(text).slice(0, 40);
        var sent = all.findIndex(function (line, n) { var _a; return n > 0 && flat((_a = line.covers) !== null && _a !== void 0 ? _a : (line.kind === 'told' ? line.text : '')).includes(head); });
        if (sent >= 0) {
            var covers = (_d = (_b = (_a = all[sent]) === null || _a === void 0 ? void 0 : _a.covers) !== null && _b !== void 0 ? _b : (_c = all[sent]) === null || _c === void 0 ? void 0 : _c.text) !== null && _d !== void 0 ? _d : '';
            var isFirst = ((_e = all[sent]) === null || _e === void 0 ? void 0 : _e.kind) === 'told';
            var at_1 = sent;
            while (!isFirst && ((_f = all[at_1 + 1]) === null || _f === void 0 ? void 0 : _f.covers) === covers)
                at_1 += 1;
            all.splice(isFirst ? sent : at_1 + 1, isFirst ? 1 : 0, __assign({ kind: 'steer', text: text, covers: covers }, when));
            from = Math.max(from, at_1 + 1);
            return;
        }
        var later = entries.slice(i + 1).filter(isOwnEntry).map(function (one) { return one.text; });
        var at = all.findIndex(function (line, n) { return n >= from && line.kind === 'said' && later.includes(oneLine(line.text).slice(0, NOTE_CHARS)); });
        while (at > from && isTool((_g = all[at - 1]) === null || _g === void 0 ? void 0 : _g.tool, 'todo'))
            at -= 1;
        all.splice(at < 0 ? all.length : at, 0, __assign({ kind: 'steer', text: text }, when));
        from = at < 0 ? all.length : at + 1;
    });
    return all;
};
// The newest lines of a chat that one drawing has room for; fewer in a Details tab drawn with less in it (`squeeze`, drawingFits)
var TALK_SQUEEZED = [
    [TALK_KEPT, TALK_CHARS],
    [100, 16000],
    [30, 6000],
    [10, 2000],
];
var newest = function (lines, squeeze) {
    var _a;
    if (squeeze === void 0) { squeeze = 0; }
    var _b = (_a = TALK_SQUEEZED[Math.min(squeeze, TALK_SQUEEZED.length - 1)]) !== null && _a !== void 0 ? _a : TALK_SQUEEZED[0], kept = _b[0], chars = _b[1];
    var room = chars;
    var from = lines.findLastIndex(function (line, i) { return i < lines.length - kept || (room -= line.text.length) < 0; });
    return lines.slice(from + 1);
};
var liveSteps = new Map();
// The calls each agent runs now, by tool_use_id, with what they were given and since when
var liveCalls = new Map();
// How many times each agent's conversation moved in a way its rows show (a call began or ended, a step or turn ended): the reading
// of its Details is keyed by it, so it is read again then
var talkMarks = new Map();
// The most responses under way kept at once (an agent no tab looked at keeps its last until this many came after it)
var LIVE_KEPT = 60;
// The most thinking and words one response keeps while it streams: the newest of it
var LIVE_THINKING = 1200;
var talkMoved = function (id) { var _a; return void talkMarks.set(id, ((_a = talkMarks.get(id)) !== null && _a !== void 0 ? _a : 0) + 1); };
// A response begins: it is shown as thinking until its first part comes
var liveBegun = function (id, from) {
    var _a;
    liveSteps.delete(id);
    liveSteps.set(id, { from: from, blocks: [] });
    while (liveSteps.size > LIVE_KEPT)
        liveSteps.delete((_a = liveSteps.keys().next().value) !== null && _a !== void 0 ? _a : '');
    talkMoved(id);
};
// One piece of the response arrives. Only what the person would see: thinking, words, the call's name and its arguments
// (false when it begins a part and was not told the time: only a part's first piece needs it)
var liveChunk = function (id, chunk, at) {
    var _a, _b;
    var step = liveSteps.get(id);
    if (!step || step.endedAt !== undefined || typeof chunk.index !== 'number')
        return true;
    var kind = chunk.kind === 'input' ? 'tool' : chunk.kind;
    if (kind !== 'thinking' && kind !== 'text' && kind !== 'tool')
        return true;
    var block = step.blocks.find(function (one) { return one.index === chunk.index && one.kind === kind; });
    if (!block && at === undefined)
        return false;
    if (!block)
        step.blocks.push((block = { kind: kind, index: chunk.index, text: '', at: at !== null && at !== void 0 ? at : 0 }));
    if (chunk.kind === 'tool')
        Object.assign(block, { id: chunk.id, name: chunk.name });
    var more = chunk.kind === 'input' ? ((_a = chunk.json) !== null && _a !== void 0 ? _a : '') : ((_b = chunk.text) !== null && _b !== void 0 ? _b : '');
    block.text = kind === 'thinking' ? (block.text + more).slice(-LIVE_THINKING) : (block.text + more).slice(0, SAID_CHARS * 2);
    return true;
};
var liveEnded = function (id, at) {
    var _a;
    var step = liveSteps.get(id);
    if (step && step.endedAt === undefined)
        Object.assign(step, { endedAt: at, endedMark: (_a = talkMarks.get(id)) !== null && _a !== void 0 ? _a : 0 });
};
// The conversation was read at `mark`, from `from`: a response that ended before that is in what was read, and leaves the live part
var liveCaughtUp = function (id, mark, from) {
    var _a;
    var step = liveSteps.get(id);
    if ((step === null || step === void 0 ? void 0 : step.endedMark) !== undefined && (mark > step.endedMark || from >= ((_a = step.endedAt) !== null && _a !== void 0 ? _a : Infinity)))
        liveSteps.delete(id);
};
var callBegins = function (agent, id, tool, input, at) {
    var _a;
    var calls = (_a = liveCalls.get(agent)) !== null && _a !== void 0 ? _a : new Map();
    calls.set(id, { tool: tool, input: input, at: at });
    liveCalls.set(agent, calls);
    talkMoved(agent);
};
var callEnds = function (agent, id) {
    var calls = liveCalls.get(agent);
    calls === null || calls === void 0 ? void 0 : calls.delete(id);
    if (calls && !calls.size)
        liveCalls.delete(agent);
    talkMoved(agent);
};
// A response passed on piece by piece as it came, each piece also kept for the live part
function followStream($, id, stream) {
    return __asyncGenerator(this, arguments, function followStream_1() {
        var _a, _b, isDone, got, _c, _d, _e, _f;
        var _g;
        return __generator(this, function (_h) {
            switch (_h.label) {
                case 0:
                    _a = liveBegun;
                    _b = [id];
                    return [4 /*yield*/, __await(nowOf($))];
                case 1:
                    _a.apply(void 0, _b.concat([_h.sent()]));
                    isDone = false;
                    _h.label = 2;
                case 2:
                    _h.trys.push([2, , 13, 17]);
                    _h.label = 3;
                case 3: return [4 /*yield*/, __await(stream.next())];
                case 4:
                    got = _h.sent();
                    if (!got.done) return [3 /*break*/, 6];
                    return [4 /*yield*/, __await(((isDone = true), got.value)
                        // (the clock is asked only as a part begins: asked at every piece, each piece of every task's response went to the engine
                        // and back once more)
                        )];
                case 5: return [2 /*return*/, _h.sent()];
                case 6:
                    if (!!liveChunk(id, got.value)) return [3 /*break*/, 8];
                    _c = liveChunk;
                    _d = [id, got.value];
                    return [4 /*yield*/, __await(nowOf($))];
                case 7:
                    _c.apply(void 0, _d.concat([_h.sent()]));
                    _h.label = 8;
                case 8: return [4 /*yield*/, __await(got.value)];
                case 9: return [4 /*yield*/, _h.sent()];
                case 10:
                    _h.sent();
                    _h.label = 11;
                case 11: return [3 /*break*/, 3];
                case 12: return [3 /*break*/, 17];
                case 13:
                    _e = liveEnded;
                    _f = [id];
                    return [4 /*yield*/, __await(nowOf($))];
                case 14:
                    _e.apply(void 0, _f.concat([_h.sent()]));
                    if (!!isDone) return [3 /*break*/, 16];
                    return [4 /*yield*/, __await(((_g = stream.return) === null || _g === void 0 ? void 0 : _g.call(stream, undefined)))];
                case 15:
                    _h.sent();
                    _h.label = 16;
                case 16: return [7 /*endfinally*/];
                case 17: return [2 /*return*/];
            }
        });
    });
}
// A call's arguments while they are still being written: whole where they already parse, else each text value written so far
// (a note's words, a command's description), so what it says shows as it is written
var partialInput = function (json) {
    try {
        var whole_1 = JSON.parse(json);
        if (whole_1 && typeof whole_1 === 'object')
            return whole_1;
    }
    catch (_a) {
        // still being written
    }
    var found = {};
    for (var _i = 0, _b = json.matchAll(/"(\w+)"\s*:\s*"((?:[^"\\]|\\.)*)/g); _i < _b.length; _i++) {
        var _c = _b[_i], key = _c[1], _d = _c[2], value = _d === void 0 ? '' : _d;
        try {
            found[key !== null && key !== void 0 ? key : ''] = JSON.parse("\"".concat(value.replace(/\\(u[0-9a-fA-F]{0,3})?$/, ''), "\""));
        }
        catch (_e) {
            found[key !== null && key !== void 0 ? key : ''] = value;
        }
    }
    return found;
};
// What a call is doing, in the app's own chat's words for it while it runs
var runningWords = function (tool) {
    return tool === 'Bash' ? 'Running a command' : tool === 'Read' ? 'Reading a file' : ['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(tool) ? 'Editing a file' : tool === 'Grep' ? 'Searching files' : tool === 'Glob' ? 'Finding files' : tool === 'WebFetch' ? 'Reading a page' : tool === 'WebSearch' ? 'Searching the web' : tool === 'Agent' || tool === 'Task' ? 'Starting a helper' : tool === 'Skill' ? 'Running skill' : 'Using a tool';
};
var liveLinesOf = function (id, shown, at) {
    var _a;
    var step = liveSteps.get(id);
    var calls = (_a = liveCalls.get(id)) !== null && _a !== void 0 ? _a : new Map();
    var lines = [];
    if (step) {
        var blocks_1 = __spreadArray([], step.blocks, true).sort(function (a, b) { return a.index - b.index; });
        blocks_1.forEach(function (block, n) {
            var _a, _b, _c, _d, _e, _f;
            var after = blocks_1[n + 1];
            if (block.kind === 'thinking') {
                var isOn = !after && step.endedAt === undefined;
                lines.push(isOn ? { kind: 'thinking', text: 'Thinking…' } : { kind: 'thought', text: "Thought for ".concat(took(Math.max(1000, ((_b = (_a = after === null || after === void 0 ? void 0 : after.at) !== null && _a !== void 0 ? _a : step.endedAt) !== null && _b !== void 0 ? _b : at) - block.at))), detail: block.text.trim() });
                return;
            }
            if (block.kind === 'text') {
                if (block.text.trim())
                    lines.push({ kind: 'said', text: whole(block.text.trimEnd()) });
                return;
            }
            if (block.id && (calls.has(block.id) || shown.has(block.id)))
                return;
            var line = stepOf({ tool_use_id: (_c = block.id) !== null && _c !== void 0 ? _c : '', tool: (_d = block.name) !== null && _d !== void 0 ? _d : '', input: partialInput(block.text) });
            if (line.kind === 'said')
                return void (line.text.trim() && lines.push({ kind: 'said', text: line.text }));
            if (isTool(block.name, 'todo'))
                return;
            lines.push(__assign({ kind: 'call', head: runningWords((_e = block.name) !== null && _e !== void 0 ? _e : ''), text: line.text || toolName((_f = block.name) !== null && _f !== void 0 ? _f : ''), since: block.at }, (block.id ? { id: block.id } : {})));
        });
        // Asked for, and nothing back yet: it thinks
        if (!blocks_1.length && step.endedAt === undefined)
            lines.push({ kind: 'thinking', text: 'Thinking…' });
    }
    for (var _i = 0, calls_1 = calls; _i < calls_1.length; _i++) {
        var _b = calls_1[_i], callId = _b[0], call = _b[1];
        var line = stepOf({ tool_use_id: callId, tool: call.tool, input: call.input });
        // (the mod's own tools say what they say in the conversation, and end at once)
        if (line.kind !== 'step' || call.tool.startsWith(TOOLS) || call.tool.startsWith(OLD_TOOLS))
            continue;
        lines.push({ kind: 'call', head: runningWords(call.tool), text: line.text, since: call.at, id: callId });
    }
    return lines;
};
// What a Details tab's live part shows, in a few values: it is drawn again when this moves (calmLook), the times every LIVE_STEP_TICK
var LIVE_STEP_TICK = 5000;
var liveSign = function (ids, at) {
    return JSON.stringify(ids.map(function (id) {
        var _a, _b, _c, _d;
        var step = liveSteps.get(id);
        var isOn = (step && step.endedAt === undefined) || liveCalls.has(id);
        return [(_a = talkMarks.get(id)) !== null && _a !== void 0 ? _a : 0, step ? [(_b = step.endedAt) !== null && _b !== void 0 ? _b : 0, step.blocks.map(function (one) { return [one.kind, one.text.length]; })] : 0, __spreadArray([], ((_d = (_c = liveCalls.get(id)) === null || _c === void 0 ? void 0 : _c.keys()) !== null && _d !== void 0 ? _d : []), true), isOn ? Math.floor(at / LIVE_STEP_TICK) : 0];
    }));
};
// The Details tabs drawn lately, by pane, with the task each shows: what calmLook watches for its live part
var paneWork = new Map();
// A piece of work's Details is a tab of its own, named after the work, beside the list, as a result is: closing it leaves the
// list as it was. A press on Details for work whose tab is open brings that tab to the front
var WORK_PANE = 'work-';
var workPaneOf = function (id) { return "".concat(WORK_PANE).concat(id.replace(/[^A-Za-z0-9_-]/g, '-')).slice(0, 64); };
var titleOf = function (one) { return one.title || quoted(one.words, 60) || 'Background task'; };
var openWork = function ($, id) {
    presses += 1;
    void comingTab((function () { return __awaiter(_this, void 0, void 0, function () {
        var there, one, _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, read($, others)];
                case 1:
                    there = _b.sent();
                    _a = [[]];
                    return [4 /*yield*/, read($, todos)];
                case 2:
                    one = __spreadArray.apply(void 0, [__spreadArray.apply(void 0, [__spreadArray.apply(void 0, _a.concat([(_b.sent()), true])), cardsOf(there), true]), helpersOf(there), true]).find(function (card) { return card.id === id; });
                    if (!one)
                        return [2 /*return*/];
                    return [4 /*yield*/, $.ui.panes()];
                case 3:
                    // A tab opened afresh starts folded; one already open keeps what was unfolded in it
                    if (!(_b.sent()).some(function (pane) { return pane.id === workPaneOf(id); }))
                        (folds.delete(id), pictureIn.delete(workPaneOf(id)));
                    return [4 /*yield*/, front($, workPaneOf(id), cut(titleOf(one), 30))
                        // The pressed card's button gets a new name, so the app does not hold the list where that button was
                    ];
                case 4:
                    _b.sent();
                    // The pressed card's button gets a new name, so the app does not hold the list where that button was
                    redraw($);
                    return [2 /*return*/];
            }
        });
    }); })()).catch(function (err) { return log($, "details of ".concat(id, " not opened: ").concat(String(err))); });
};
