"use strict";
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
exports.talkTaken = exports.TALK_SAID = exports.typedPick = exports.isNamedWhole = exports.namedBy = exports.typedMeet = exports.spokenOf = exports.TALK_SAY_MOST = exports.talkEventOf = exports.talkAbout = exports.meetDay = exports.meetFolder = exports.meetSlug = exports.meetVoiceOf = exports.MEET_VOICES = exports.MEETINGS_DIR = exports.TALK_PARKED = void 0;
// Talking with Codopus (6 Dec, the person: "the second one makes more sense, because if you could start the tasks immediately and
// if you could have the context and know what's going on throughout, it would be the best"): no room and no meeting task. Talk, in
// the bar above the chat or beside a plan, a phase, a to-do or a delivered card, opens a small voice window over the chat (bin/meet
// open --talk, meet/meet.py); what the person says there goes into this chat as their message, and the chat's reply is said back by
// the voice. A talk about a plan or a result keeps what it is about in its folder's about.json, which the voice reads as it opens.
// Pure: talking.tsx runs the window and carries the words both ways; plans-tab.tsx and panel.tsx draw the buttons
// talking.tsx: Talk opens the window at once, with nothing said in the chat and nothing asked first; pressed again while it is open,
// the window comes to the front; End talk, or its window closed, ends it, and the next Talk just starts a new one. The person's words
// go into the chat from inside a drawing of the bar or the panel, never from the watch that hears them: a message the mod sends with
// no hook of its own around it runs with every hook of the mod left out (prompts.tsx, sendOwn), so its turn would neither carry what
// the talk is about nor give its reply back to the voice. The window's process starts apart (TALK_START), as no command time limit
// may cut a talk; until its server answers (room.json) the watch looks every half second for twenty seconds, and a window that could
// not open for want of the voice's key says so in its log (bin/meet's exit 3)
// Parked (7 Dec, the person: "park for now the meeting feature keep it in code but remove all of its usage. its a nice demo but not
// truly useful"): no Talk button, Config section or typed meeting opens it, and config.json's `meetings` no longer turns it on;
// talking.tsx, this module, meet/ and window/ stay as they are, and false here brings every way in back
exports.TALK_PARKED = true;
exports.MEETINGS_DIR = 'meetings';
// The voice of a meeting (config.json's `meetVoice`, the model and the voice in one, as meet.py's setting() reads it), each shown by
// the voice's name. The first is what the room uses with none set
exports.MEET_VOICES = ['marin', 'cedar', 'gleam', 'meridian', 'halo', 'vesper', 'willow', 'stone', 'pearl', 'ripple'].map(function (voice) { return ({ value: "gpt-live-1.1 ".concat(voice), label: "".concat(voice.charAt(0).toUpperCase()).concat(voice.slice(1)) }); });
var meetVoiceOf = function (value) { var _a, _b; return (exports.MEET_VOICES.some(function (one) { return one.value === value; }) ? String(value) : (_b = (_a = exports.MEET_VOICES[0]) === null || _a === void 0 ? void 0 : _a.value) !== null && _b !== void 0 ? _b : ''); };
exports.meetVoiceOf = meetVoiceOf;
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
// What a talk said aloud is about, for the chat to have with the words: the plan's file, the to-do or phase, the result to read
var talkAbout = function (m) {
    var _a;
    return __spreadArray(__spreadArray([
        "It is about ".concat(MEET_WORD[m.kind], " \u201C").concat(oneLine(cutTo(m.title, 200)), "\u201D").concat(m.kind === 'idea' ? '' : " (".concat(m.about, ")"), ".")
    ], (m.plan ? ["Its plan: ".concat(m.plan)] : []), true), ((_a = m.tasks) !== null && _a !== void 0 ? _a : []).flatMap(function (t) { return __spreadArray(__spreadArray(["Task: ".concat(t.id, " \u00B7 ").concat(oneLine(cutTo(t.title, 120)))], (t.result ? ["Its result: ".concat(t.result)] : []), true), (t.worktree ? ["Its worktree: ".concat(t.worktree)] : []), true); }), true).join('\n');
};
exports.talkAbout = talkAbout;
var MEET_WORD = { plan: 'the plan', todo: 'the to-do', phase: 'the phase', delivery: 'the delivered task', idea: 'a new idea' };
var talkEventOf = function (text) {
    var _a, _b, _c, _d, _e, _f;
    var line = (_a = text.trim().split('\n').filter(Boolean).pop()) !== null && _a !== void 0 ? _a : '';
    try {
        var e = JSON.parse(line);
        if (e.kind === 'question' && typeof e.id === 'string' && e.id) {
            // (their words since the last hand-over; where the window had none, their last line of what was said last)
            var last = (_d = (_c = String((_b = e.text) !== null && _b !== void 0 ? _b : '').split('\n').filter(function (one) { return /^you:/i.test(one); }).pop()) === null || _c === void 0 ? void 0 : _c.replace(/^you:\s*/i, '')) !== null && _d !== void 0 ? _d : '';
            return { kind: 'question', id: e.id, said: oneLine(String((_e = e.said) !== null && _e !== void 0 ? _e : '') || last) };
        }
        if (e.kind === 'ended')
            return { kind: 'ended', why: String((_f = e.why) !== null && _f !== void 0 ? _f : '') };
        if (e.kind === 'none')
            return { kind: 'none' };
    }
    catch (_g) {
        // not the window's line
    }
    return undefined;
};
exports.talkEventOf = talkEventOf;
// The chat's reply as the voice gets it: the words before anything to read (a list, code, a table, a picture, a path), without the
// marks of Markdown, at most about a short paragraph; the voice says its gist in its own words, and the rest stays on the screen
exports.TALK_SAY_MOST = 700;
var spokenOf = function (answer) {
    var kept = [];
    for (var _i = 0, _a = answer.replace(/```[\s\S]*?(```|$)/g, '\n\n---\n\n').split(/\n{2,}/); _i < _a.length; _i++) {
        var raw = _a[_i];
        var part = raw.trim();
        if (!part)
            continue;
        if (/^(?:[-*+] |\d+[.)] |\||#|!\[|>|---)/.test(part) || /^\/(?:Users|private|tmp|var|home)\//.test(part)) {
            if (kept.length)
                break;
            continue;
        }
        kept.push(part);
        if (kept.join(' ').length >= exports.TALK_SAY_MOST / 2)
            break;
    }
    var said = oneLine(kept.join(' ').replace(/\*\*|__|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'));
    return cutTo(said, exports.TALK_SAY_MOST);
};
exports.spokenOf = spokenOf;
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
var typedPick = function (asked, plans, cards, titleOf, seenPlan, seenItem) {
    var _a = seenItem.split('/'), _b = _a[0], itemPlan = _b === void 0 ? '' : _b, _c = _a[1], itemId = _c === void 0 ? '' : _c;
    var words = asked.words;
    var plan = (words && (0, exports.namedBy)(words, plans, function (one) { return one.title; })) || plans.find(function (one) { return one.id === (asked.kind === 'todo' ? itemPlan : seenPlan); }) || (asked.kind === 'plan' ? plans[0] : undefined);
    var phases = __spreadArray([], new Set(plan === null || plan === void 0 ? void 0 : plan.items.map(function (one) { var _a; return (_a = one.group) !== null && _a !== void 0 ? _a : ''; }).filter(Boolean)), true);
    var item = plan && ((words && (0, exports.namedBy)(words, plan.items, function (one) { return one.text; })) || (plan.id === itemPlan ? plan.items.find(function (one) { return one.id === itemId; }) : undefined));
    var card = (words && (0, exports.namedBy)(words, cards, titleOf)) || cards[0];
    var phase = (words && (0, exports.namedBy)(words, phases, function (one) { return one; })) || (item === null || item === void 0 ? void 0 : item.group) || phases[0];
    var whole = plans.find(function (one) { return (0, exports.isNamedWhole)(words, one.title); });
    if (asked.kind === 'plan')
        return plan && { plan: plan, kind: 'plan', about: plan.id };
    if (asked.kind === 'phase')
        return phase && plan ? { plan: plan, kind: 'phase', about: "".concat(plan.id, "/").concat(phase) } : undefined;
    if (asked.kind === 'todo')
        return plan && item ? { plan: plan, kind: 'todo', about: "".concat(plan.id, "/").concat(item.id) } : undefined;
    if (asked.kind === 'task')
        return card === undefined ? undefined : { card: card };
    return whole ? { plan: whole, kind: 'plan', about: whole.id } : { idea: { kind: 'idea', about: "idea: ".concat(words.replace(/\s+/g, ' ')), title: words } };
};
exports.typedPick = typedPick;
// What the voice says back when nothing came through, when a reply has nothing to say aloud, and to words answered with later ones
exports.TALK_SAID = { lost: 'Nothing of what they said came through: ask them to say it again.', done: 'It is done, and on their screen.', joined: 'Answered together with what they said next.' };
// The ids of the words said aloud that a turn of the chat carries, taken off those still waiting
var talkTaken = function (waiting, text) {
    var ids = [];
    for (var _i = 0, waiting_1 = waiting; _i < waiting_1.length; _i++) {
        var _a = waiting_1[_i], said_1 = _a[0], id = _a[1];
        if (text.includes(said_1))
            ids.push(id), waiting.delete(said_1);
    }
    return ids;
};
exports.talkTaken = talkTaken;
