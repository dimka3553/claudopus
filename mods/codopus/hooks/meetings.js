"use strict";
// Meetings started from the panel (4 Dec, the person: a Meet button on a plan, a to-do, a phase and a delivered task, and "let's
// have a meeting about <idea>" typed in the chat). A press starts the meeting's own task at once, with nothing said in the chat, as
// Start does: a task of Codopus's own kind whose instructions name the meeting in lines its rules read (roles/meeting.md): what
// kind of meeting, what it is about, its folder, the rules file, and for a delivery or a phase how words reach the task they are
// about. The panel picks the folder, so it knows which folder is which card's: the room writes room.json there while the call is
// open (bin/meet, meet/meet.py), and the card says the meeting is on, with Join again once its window is closed.
// Pure: plans-tab.tsx, panel.tsx and chat.tsx read the files, start the task and draw the card
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isNamedWhole = exports.namedBy = exports.typedMeet = exports.roomOf = exports.meetLinkOf = exports.meetAsk = exports.meetTask = exports.meetLines = exports.WANTS_LINE = exports.MEET_CONTEXT_MOST = exports.meetDay = exports.meetFolder = exports.meetSlug = exports.TELL_REFUSED = exports.TELL_TOOL_SAID = exports.TELL_LINE = exports.TELL_TOOL = exports.meetVoiceOf = exports.MEET_VOICES = exports.MEETINGS_DIR = void 0;
exports.MEETINGS_DIR = 'meetings';
// The voice of a meeting (config.json's `meetVoice`, the model and the voice in one, as meet.py's setting() reads it), each shown by
// the voice's name. The first is what the room uses with none set
exports.MEET_VOICES = ['marin', 'cedar', 'gleam', 'meridian', 'halo', 'vesper', 'willow', 'stone', 'pearl', 'ripple'].map(function (voice) { return ({ value: "gpt-live-1.1 ".concat(voice), label: "".concat(voice.charAt(0).toUpperCase()).concat(voice.slice(1)) }); });
var meetVoiceOf = function (value) { var _a, _b; return (exports.MEET_VOICES.some(function (one) { return one.value === value; }) ? String(value) : (_b = (_a = exports.MEET_VOICES[0]) === null || _a === void 0 ? void 0 : _a.value) !== null && _b !== void 0 ? _b : ''); };
exports.meetVoiceOf = meetVoiceOf;
// How a meeting task sends the person's words to a delivered task, which starts it again with them, as their reply on its card would
exports.TELL_TOOL = 'mcp__codopus__tell';
exports.TELL_LINE = "the tool ".concat(exports.TELL_TOOL, ", with `task` the task's id and `words` the person's words as they said them: it starts that task again with exactly those words, as their reply on its card would. When they say a task is fine, the same tool with `task` and `done: true` and no words marks it done, as Mark as done on its card");
exports.TELL_TOOL_SAID = "For a meeting's task: sends the person's own words, said in the meeting, to a task your instructions name (a `Task:` line), which starts it again with exactly those words, as their reply on its card would. With `done: true` and no words it marks that task done instead, as Mark as done on its card.";
exports.TELL_REFUSED = "Not sent: only a meeting's task sends words to a task, and only to one its instructions name on a `Task:` line.";
var cutTo = function (text, most) { return (text.length <= most ? text : "".concat(text.slice(0, most - 1).trimEnd(), "\u2026")); };
var oneLine = function (text) { return text.replace(/\s+/g, ' ').trim(); };
// The folder's name, as meet.py names one from a short name: the day, then the name in small letters and dashes; a second meeting
// on the same day about the same thing gets -2, -3
var meetSlug = function (title) { return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+/, '').slice(0, 40).replace(/-+$/, '') || 'meeting'; };
exports.meetSlug = meetSlug;
var meetFolder = function (dir, title, day, taken) {
    var base = "".concat(day, "-").concat((0, exports.meetSlug)(title));
    var name = base;
    for (var n = 2; taken.includes(name); n += 1)
        name = "".concat(base, "-").concat(n);
    return "".concat(dir, "/").concat(exports.MEETINGS_DIR, "/").concat(name);
};
exports.meetFolder = meetFolder;
// The day as the computer's clock has it, 2026-12-04
var meetDay = function (at) {
    var d = new Date(at);
    return "".concat(d.getFullYear(), "-").concat(String(d.getMonth() + 1).padStart(2, '0'), "-").concat(String(d.getDate()).padStart(2, '0'));
};
exports.meetDay = meetDay;
// What the person wrote in the box Meet opens (5 Dec, the person: "have it include a textbox above the chat like a reply where you can
// provide the context of what meeting you want for it to prepare it before you start"): the meeting is prepared for it first
exports.MEET_CONTEXT_MOST = 2000;
exports.WANTS_LINE = 'Prepare the meeting for what `Wants:` says, in the words they wrote as they pressed Meet: the agenda, the demo and what goes on the screen start from it, and the voice already has it from context.md as the call opens.';
// The lines the meeting's rules read, as they stand
var meetLines = function (m, folder, rules) {
    var _a, _b;
    return __spreadArray(__spreadArray(__spreadArray(__spreadArray([
        "Meeting: ".concat(m.kind),
        "About: ".concat(m.about),
        "Folder: ".concat(folder),
        "Rules: ".concat(rules),
        'Read the rules file first and follow it: it says how to open the call, prepare the meeting, answer during it and write what comes of it.'
    ], (((_a = m.context) === null || _a === void 0 ? void 0 : _a.trim()) ? ["Wants: ".concat(oneLine(cutTo(m.context.trim(), exports.MEET_CONTEXT_MOST))), exports.WANTS_LINE] : []), true), (m.plan ? ["Plan: ".concat(m.plan)] : []), true), ((_b = m.tasks) !== null && _b !== void 0 ? _b : []).flatMap(function (t) { return __spreadArray(__spreadArray(["Task: ".concat(t.id, " \u00B7 ").concat(oneLine(cutTo(t.title, 120)))], (t.result ? ["Result: ".concat(t.result)] : []), true), (t.worktree ? ["Worktree: ".concat(t.worktree)] : []), true); }), true), (m.kind === 'delivery' || m.kind === 'phase' ? ["Words to a task: ".concat(exports.TELL_LINE)] : []), true).join('\n');
};
exports.meetLines = meetLines;
var MEET_WORD = { plan: 'the plan', todo: 'the task', phase: 'the phase', delivery: 'the delivered task', idea: 'a new idea' };
// What the panel starts: the meeting's own task, in the background, named after what it is about
var meetTask = function (m, folder, rules, who) { return ({
    fork: false,
    background: true,
    subagentType: 'codopus:task',
    description: cutTo("Meeting: ".concat(oneLine(m.title)), 60),
    prompt: "".concat(who, " asked for a meeting about ").concat(MEET_WORD[m.kind], " \u201C").concat(oneLine(cutTo(m.title, 200)), "\u201D, and holding it is your job.\n\n").concat((0, exports.meetLines)(m, folder, rules)),
}); };
exports.meetTask = meetTask;
// Where the app starts no task for a meeting asked for in the chat, the chat is told to, with the same instructions (a press on
// Meet never writes in the chat)
var meetAsk = function (task, who) {
    return "From the Codopus panel: ".concat(who, " asked for a meeting. Start one task with subagent_type \"codopus:task\", in the background, named \"").concat(task.description, "\", whose instructions are these lines as they stand:\n\n").concat(task.prompt);
};
exports.meetAsk = meetAsk;
// The meeting a task's instructions name, as its card keeps it: its folder (a full path under the meetings folder) and what it is about
var meetLinkOf = function (prompt) {
    var _a, _b, _c, _d, _e;
    var kind = (_a = /^Meeting: (plan|todo|phase|delivery|idea)$/m.exec(prompt)) === null || _a === void 0 ? void 0 : _a[1];
    var about = (_c = (_b = /^About: (.+)$/m.exec(prompt)) === null || _b === void 0 ? void 0 : _b[1]) === null || _c === void 0 ? void 0 : _c.trim();
    var folder = (_e = (_d = /^Folder: (.+)$/m.exec(prompt)) === null || _d === void 0 ? void 0 : _d[1]) === null || _e === void 0 ? void 0 : _e.trim();
    return kind && about && folder && /^(?:\/|[A-Za-z]:\/)/.test(folder) && folder.includes("/".concat(exports.MEETINGS_DIR, "/")) && !folder.split('/').includes('..') ? { folder: folder, about: about } : undefined;
};
exports.meetLinkOf = meetLinkOf;
var roomOf = function (text) {
    try {
        var r = JSON.parse(text);
        if (!r || typeof r !== 'object' || !r.port)
            return undefined;
        return { window: r.window === 'open' || r.window === 'closed' ? r.window : 'opening' };
    }
    catch (_a) {
        return undefined;
    }
};
exports.roomOf = roomOf;
// A meeting asked for in the chat, in the person's own words: "meet about the plan", "let's have a meeting about pricing", "can we
// meet about this task". Only a message that begins so, and is short, asks for one
var TYPED_MEET = /^(?:(?:ok(?:ay)?|so|please|hey|now)[,\s]+)?(?:(?:let'?s|let us|can we|could we|shall we|i (?:want|would like|'d like) to|we should)\s+)?(?:(?:have|hold|start|set up|do|open)\s+(?:a|an)\s+)?(?:meet|meeting)\s+(?:about|on|over)\s+([\s\S]{1,300}?)[\s.!?]*$/i;
var typedMeet = function (text) {
    var _a, _b, _c, _d;
    var said = (_b = (_a = TYPED_MEET.exec(text.trim())) === null || _a === void 0 ? void 0 : _a[1]) === null || _b === void 0 ? void 0 : _b.trim();
    if (!said)
        return undefined;
    var m = /^(?:the|this|that|our|my)\s+(whole\s+plan|plan|to-?do|phase|task|result|delivery)\b[\s,:]*(?:(?:for|of|about|called|named)\s+)?([\s\S]*)$/i.exec(said);
    var what = ((_c = m === null || m === void 0 ? void 0 : m[1]) !== null && _c !== void 0 ? _c : '').toLowerCase().replace(/^whole\s+/, '');
    var rest = ((_d = m === null || m === void 0 ? void 0 : m[2]) !== null && _d !== void 0 ? _d : '').trim();
    if (what === 'plan')
        return { kind: 'plan', words: rest };
    if (what === 'todo' || what === 'to-do')
        return { kind: 'todo', words: rest };
    if (what === 'phase')
        return { kind: 'phase', words: rest };
    if (what)
        return { kind: 'task', words: rest };
    return { kind: 'idea', words: said };
};
exports.typedMeet = typedMeet;
// The plan or phase words name: the one whose name shares the most words of three letters or more with them
var wordsOf = function (text) { return new Set(text.toLowerCase().split(/[^a-z0-9]+/).filter(function (word) { return word.length > 2 && !['the', 'and', 'for', 'plan', 'phase'].includes(word); })); };
var namedBy = function (words, ones, nameOf) {
    var said = wordsOf(words);
    var best;
    var most = 0;
    for (var _i = 0, ones_1 = ones; _i < ones_1.length; _i++) {
        var one = ones_1[_i];
        var n = __spreadArray([], wordsOf(nameOf(one)), true).filter(function (word) { return said.has(word); }).length;
        if (n > most)
            (best = one), (most = n);
    }
    return best;
};
exports.namedBy = namedBy;
// A plan's name said whole in an idea's words ("a meeting about the seed shop") is that plan
var isNamedWhole = function (words, name) {
    var own = __spreadArray([], wordsOf(name), true);
    var said = wordsOf(words);
    return own.length > 0 && own.every(function (word) { return said.has(word); });
};
exports.isNamedWhole = isNamedWhole;
