"use strict";
// Task colours: which chat reply is about which task, read from the chat's own transcript, and the links each reply gives.
// Plain code, nothing here touches the engine: the hooks in src/codopus/colours.tsx feed it rows and draw what it answers.
// Config's Task colours (`taskColours`, on as shipped) draws each reply about a task in a box of its colour; Links at the end
// (`replyLinks`, on as shipped) lists a reply's links at its end and a task's in its Details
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
exports.joinBits = exports.Builder = exports.carries = exports.personWords = exports.passedOn = exports.peerIn = exports.notificationsIn = exports.linksIn = exports.kindOf = exports.cut = exports.textHash = exports.stems = exports.slotsFor = exports.NO_ANSWER = exports.PALETTE = exports.handedIn = exports.quoteFor = void 0;
/** The message of the person's a reply about a task answers: the newest they sent that task before the reply's row, or before now. */
var quoteFor = function (index, id, row) { var _a, _b; return (_b = __spreadArray([], ((_a = index.said[id]) !== null && _a !== void 0 ? _a : []), true).reverse().find(function (one) { return (row === undefined ? one.until === undefined : one.row <= row && (one.until === undefined || row <= one.until)); })) === null || _b === void 0 ? void 0 : _b.text; };
exports.quoteFor = quoteFor;
/** How many tasks or more one message the chat passes on must go to, in one turn, to be a note to them all rather than a task's own. */
var NOTE_TO_ALL = 3;
/** The tasks a hand-off from Codopus names: a task's part of its result, or its report, given to the chat to pass on. */
var handedIn = function (text) {
    return __spreadArray([], text.matchAll(/From C(?:laud|od)opus: the task "([^"\n]*)" \(([A-Za-z0-9_-]+)\) (?:is still working, and handed in this part of its result|has finished, and its report follows)/g), true).map(function (m) { var _a, _b; return ({ title: (_a = m[1]) !== null && _a !== void 0 ? _a : '', id: (_b = m[2]) !== null && _b !== void 0 ? _b : '' }); });
};
exports.handedIn = handedIn;
/** Twelve colours that read on a light and a dark chat alike. */
exports.PALETTE = [
    '#E5484D',
    '#EC6A1F',
    '#C99A00',
    '#3E9B4F',
    '#0E9F8E',
    '#0091FF',
    '#6E56CF',
    '#AB4ABA',
    '#D6409F',
    '#8D7A5B',
    '#0797B9',
    '#7A8B2E',
];
/** The chat's answer to a notification that needs none; Codopus hides it. */
exports.NO_ANSWER = 'No response requested.';
/** The order fresh colours are taken in, each far from those before it: red, blue, green, purple, orange, then the rest. */
var SPREAD = [0, 5, 3, 6, 1, 10, 7, 2, 8, 4, 11, 9];
/**
 * A colour for each card that has none, in the order the cards started: the one least used by the eleven cards started just
 * before it, else of those the one used longest ago, taken far from each other (SPREAD), so any twelve tasks started one after
 * another differ, and two side by side are never red and orange. Only the new ones.
 */
var slotsFor = function (cards) {
    var fresh = {};
    var ordered = __spreadArray([], cards, true).sort(function (a, b) { return a.startedAt - b.startedAt; });
    ordered.forEach(function (card, at) {
        var _a, _b;
        if (card.colour !== undefined)
            return;
        var before = ordered.slice(Math.max(0, at - (exports.PALETTE.length - 1)), at).map(function (one) { var _a; return (_a = fresh[one.id]) !== null && _a !== void 0 ? _a : one.colour; });
        var uses = exports.PALETTE.map(function (_, slot) { return before.filter(function (one) { return one !== undefined && one % exports.PALETTE.length === slot; }).length; });
        var lastAt = exports.PALETTE.map(function (_, slot) { return before.map(function (one) { return (one === undefined ? -1 : one % exports.PALETTE.length); }).lastIndexOf(slot); });
        var fewest = Math.min.apply(Math, uses);
        var slots = exports.PALETTE.map(function (_, slot) { return slot; }).filter(function (slot) { return uses[slot] === fewest; });
        var oldest = Math.min.apply(Math, slots.map(function (slot) { var _a; return (_a = lastAt[slot]) !== null && _a !== void 0 ? _a : -1; }));
        fresh[card.id] = (_b = (_a = SPREAD.find(function (slot) { var _a; return slots.includes(slot) && ((_a = lastAt[slot]) !== null && _a !== void 0 ? _a : -1) === oldest; })) !== null && _a !== void 0 ? _a : slots[0]) !== null && _b !== void 0 ? _b : 0;
    });
    return fresh;
};
exports.slotsFor = slotsFor;
/** Words too common in task names to tell one task from another. */
var STOP = new Set(('task tasks with from into that this then than what when which where make start check test tests ' +
    'update page pages note notes model models network networks baseline round next step steps review ' +
    'runs build chat data faces face photo photos sheet sheets research notion short first final more ' +
    'your their them they have will done only also each again about after before still just like some ' +
    'over here there these those been were being does into onto upon work working fine catch label labels ' +
    'labelling labeling detection detector score scores level levels release retrain train trained training ' +
    'unseen rounds frozen freeze export').split(' '));
var stem = function (word) { return (word.length >= 5 ? word.slice(0, 5) : word); };
/** The distinct word stems of a text that can name a task. */
var stems = function (text) {
    return new Set(text
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter(function (word) { return word.length >= 4 && !STOP.has(word); })
        .map(stem));
};
exports.stems = stems;
/** A short, steady hash of a reply's text, to find a reply drawn without its row id. */
var textHash = function (text) {
    var _a;
    var hash = 0x811c9dc5;
    for (var _i = 0, _b = text.replace(/\s+/g, ' ').trim(); _i < _b.length; _i++) {
        var char = _b[_i];
        hash ^= (_a = char.codePointAt(0)) !== null && _a !== void 0 ? _a : 0;
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16);
};
exports.textHash = textHash;
var cut = function (text, most) {
    return text.length > most ? "".concat(text.slice(0, most - 1).trimEnd(), "\u2026") : text;
};
exports.cut = cut;
var clean = function (text) {
    return text
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/https?:\/\/\S+/g, '')
        .replace(/[*`>#]+|(^|\s)_+|_+(\s|$)/g, ' ')
        .replace(/\s+([.,;:!?])/g, '$1')
        .replace(/^\s*(?:[-•]|\d+[.)])\s+/, '')
        .replace(/\s+/g, ' ')
        .replace(/[\s:–—-]+$/, '')
        .trim();
};
/** Where a link goes, in a word or two. */
var kindOf = function (url) {
    var host = url.hostname.replace(/^www\./, '');
    if (/(^|\.)notion\.(so|site|com)$/.test(host))
        return 'Notion';
    if (host === 'github.com')
        return 'GitHub';
    if (host === 'linear.app')
        return 'Linear';
    if (/(^|\.)figma\.com$/.test(host))
        return 'Figma';
    if (host === 'docs.google.com' || host === 'drive.google.com')
        return 'Google';
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]')
        return 'This Mac';
    return host;
};
exports.kindOf = kindOf;
/** A Notion page's name, from the words its address carries before the page's id. */
var notionName = function (url) {
    var _a;
    var last = decodeURIComponent((_a = url.pathname.split('/').filter(Boolean).at(-1)) !== null && _a !== void 0 ? _a : '');
    var words = last.replace(/-?[0-9a-f]{32}$/i, '').replace(/-/g, ' ').trim();
    return words.length > 2 ? words : '';
};
/** The links a reply gives, in the order it gives them, each with a name for it. */
var linksIn = function (text) {
    var found = [];
    var seen = new Set();
    var lines = text.split('\n');
    lines.forEach(function (line, at) {
        var _a, _b, _c;
        var named = new Map();
        for (var _i = 0, _d = line.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g); _i < _d.length; _i++) {
            var _e = _d[_i], _f = _e[1], label = _f === void 0 ? '' : _f, _g = _e[2], href = _g === void 0 ? '' : _g;
            named.set(href, label);
        }
        for (var _h = 0, _j = line.matchAll(/https?:\/\/[^\s<>()\[\]"'`]+/g); _h < _j.length; _h++) {
            var raw = _j[_h][0];
            var href = raw.replace(/[.,;:!?*]+$/, '');
            var url = void 0;
            try {
                url = new URL(href);
            }
            catch (_k) {
                continue;
            }
            if (seen.has(url.href))
                continue;
            seen.add(url.href);
            // The words before it in its own sentence: "The new fit is on the review page at", not the whole line
            var before = (_a = clean(line.slice(0, line.indexOf(raw)).replace(/\[[^\]]*$/, '')).split(/(?<=[.!?])\s+/).at(-1)) !== null && _a !== void 0 ? _a : '';
            var above = clean((_b = lines.slice(0, at).reverse().find(function (one) { return clean(one); })) !== null && _b !== void 0 ? _b : '');
            var label = clean((_c = named.get(href)) !== null && _c !== void 0 ? _c : '') ||
                ((0, exports.kindOf)(url) === 'Notion' ? notionName(url) : '') ||
                before ||
                above ||
                url.pathname.split('/').filter(Boolean).at(-1) ||
                url.hostname;
            found.push({ url: url.href, label: (0, exports.cut)(label, 80), kind: (0, exports.kindOf)(url) });
        }
    });
    return found;
};
exports.linksIn = linksIn;
/** The subagent notifications a user row carries, each with its task's name and how it ended. */
var notificationsIn = function (text) {
    var _a, _b, _c, _d, _e, _f;
    var found = [];
    for (var _i = 0, _g = text.matchAll(/<task-notification>([\s\S]*?)<\/task-notification>/g); _i < _g.length; _i++) {
        var _h = _g[_i], _j = _h[1], body = _j === void 0 ? '' : _j;
        var id = (_a = /<task-id>\s*([^<\s]+)\s*<\/task-id>/.exec(body)) === null || _a === void 0 ? void 0 : _a[1];
        var summary = (_d = (_c = (_b = /<summary>([\s\S]*?)<\/summary>/.exec(body)) === null || _b === void 0 ? void 0 : _b[1]) === null || _c === void 0 ? void 0 : _c.trim()) !== null && _d !== void 0 ? _d : '';
        var named_1 = /^Agent "([\s\S]+)"\s*([\s\S]*)$/.exec(summary);
        if (!id || !named_1)
            continue;
        var rest = ((_e = named_1[2]) !== null && _e !== void 0 ? _e : '').toLowerCase();
        var status_1 = rest.includes('waiting')
            ? 'waiting'
            : rest.startsWith('finished') || rest.startsWith('completed')
                ? 'finished'
                : rest.includes('fail')
                    ? 'failed'
                    : rest.includes('stop') || rest.includes('kill')
                        ? 'stopped'
                        : 'finished';
        found.push({ id: id, title: (_f = named_1[1]) !== null && _f !== void 0 ? _f : '', status: status_1 });
    }
    return found;
};
exports.notificationsIn = notificationsIn;
/** A message a task sent the chat itself ("Another Claude session sent a message"). */
var peerIn = function (text) {
    var _a, _b;
    var id = (_a = /<agent-message from="([^"]+)"/.exec(text)) === null || _a === void 0 ? void 0 : _a[1];
    if (!id)
        return undefined;
    return { id: id, title: (_b = /The task "([^"]+)"/.exec(text)) === null || _b === void 0 ? void 0 : _b[1] };
};
exports.peerIn = peerIn;
/** Words as compared: no marks, one space, lower case. */
var plain = function (text) { return text.replace(/[*_`#>\[\]()|]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); };
/** How many letters a reply needs to be told from another by its words alone: a shorter one, as "I've started that task.", is said in many turns about many tasks. */
var TOLD_APART = 40;
/**
 * The task whose result a reply passes on: the chat is told to pass a task's result on as it came, so the reply's start is in
 * it. The newest result given first; none for a reply too short to tell.
 */
var passedOn = function (reply, results) {
    var _a;
    var start = plain(reply).slice(0, 120);
    if (start.length < TOLD_APART)
        return undefined;
    return (_a = __spreadArray([], results, true).reverse().find(function (one) { return plain(one.text).includes(start); })) === null || _a === void 0 ? void 0 : _a.id;
};
exports.passedOn = passedOn;
/** A row's own id, where the transcript gives one. */
var idOf = function (row) {
    var id = row.uuid;
    return typeof id === 'string' && id ? id : undefined;
};
/** A row's mark: a short hash of who wrote it, its words and the tools it called or answered, to find the row again. */
var markOf = function (row) { var _a, _b, _c; return (0, exports.textHash)("".concat(row.role, "\n").concat((_a = row.text) !== null && _a !== void 0 ? _a : '', "\n").concat(((_b = row.toolUses) !== null && _b !== void 0 ? _b : []).map(function (use) { return use.tool_use_id; }).join(' '), "\n").concat(((_c = row.toolResults) !== null && _c !== void 0 ? _c : []).map(function (result) { return result.tool_use_id; }).join(' '))); };
/** The person's own words in a message of theirs, without what the app or a mod put beside them. */
var personWords = function (text) {
    return text
        .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '')
        .replace(/<(command-[a-z]+|local-command-[a-z]+)>[\s\S]*?<\/\1>/g, '')
        // Text the person pasted is theirs: its words stay, the app's marks around it go
        .replace(/<\/?pasted_content[^>]*>/g, '')
        // A picture they sent is no words of theirs to quote, nor the app's marks
        .replace(/\[Image(?: #\d+)?(?:: source: [^\]]*)?\]/g, '')
        .replace(/<artifact-content-authored-by-others\/>/g, '')
        .trim()
        // Words written on a result go to the chat after the result they continue from: the words alone are theirs
        .replace(/^Continue from the result "[^\n]*?" \([^)\n]*\), [^\n]*?\/report\.md: /, '');
};
exports.personWords = personWords;
// Compared as whole words: letters and digits alone, any quote, apostrophe or dash the chat retyped left out
var STRETCH = 40;
var wordsOnly = function (text) { return " ".concat(text.toLowerCase().replace(/[’‘']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), " "); };
/** Whether a message the chat sent carries the person's words: whole when short, else a stretch of STRETCH letters of them. */
var carries = function (message, words) {
    var m = wordsOnly(message);
    var w = wordsOnly(words);
    if (!w.trim())
        return false;
    if (w.length <= STRETCH)
        return m.includes(w);
    var starts = __spreadArray([0], __spreadArray([], w, true).flatMap(function (c, i) { return (c === ' ' ? [i + 1] : []); }), true).filter(function (i) { return i + STRETCH <= w.length; });
    return starts.some(function (i) { return m.includes(w.slice(i, i + STRETCH)); });
};
exports.carries = carries;
/**
 * A user row that only reminds the model of something: it opens no turn. One that also carries a message, a notification, or a task's
 * result handed to the chat in a reminder beside it, does (27 Nov: a task's part of its result went under the task before it)
 */
var isReminder = function (text) {
    // (and the summary a compaction leaves, which is no one's message)
    return text.includes('This session is being continued from a previous conversation') ||
        !text.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').trim() && !text.includes('<task-notification>') && !(0, exports.handedIn)(text).length;
};
var agentIdOf = function (result, text) {
    var _a;
    if (result && typeof result === 'object' && 'agentId' in result) {
        var id = result.agentId;
        if (typeof id === 'string' && id)
            return id;
    }
    return (_a = /agentId:\s*([A-Za-z0-9_-]+)/.exec(text !== null && text !== void 0 ? text : '')) === null || _a === void 0 ? void 0 : _a[1];
};
/**
 * Walks the transcript once, oldest first, and then each new row as it comes.
 *
 * A turn opens on a user row that follows the chat's own words: the person's
 * message, a task's notification, or a message a task sent. Rows of the same
 * turn share its tasks: the notified or messaging task, and every task the
 * chat started (Agent), wrote to (SendMessage) or stopped in it; where the
 * person's own message is in the turn, the tasks the chat acted on win over a
 * notification that came in beside it. A turn with none of those (the person
 * asking about a result) goes to the task whose name its words share,
 * counting the task of the reply before it.
 */
var Builder = /** @class */ (function () {
    function Builder(colours) {
        if (colours === void 0) { colours = {}; }
        this.coloursChanged = false;
        /** How many of the transcript's rows it has read: the next pass reads only those after them. */
        this.read = 0;
        this.known = new Map();
        this.names = new Map();
        this.launches = new Map();
        /** Each row's mark, to find again where a message on a card fell after a compaction or a reload (stamp, place). */
        this.marks = [];
        this.turns = [];
        this.saidLast = false;
        this.colours = __assign({}, colours);
    }
    Builder.prototype.ingest = function (rows) {
        for (var _i = 0, rows_1 = rows; _i < rows_1.length; _i++) {
            var row = rows_1[_i];
            var at = this.read;
            this.read += 1;
            this.marks.push(markOf(row));
            if (row.role === 'user')
                this.user(row, at);
            else
                this.assistant(row, at);
        }
    };
    /** Where the transcript stands now, as read: for a message the person writes on a card. */
    Builder.prototype.stamp = function () {
        var _a;
        return { row: this.read, mark: (_a = this.marks[this.read - 1]) !== null && _a !== void 0 ? _a : '' };
    };
    /** The place of a message on a card among the rows: after the row it was stamped at, found by its mark; before them all, gone. */
    Builder.prototype.place = function (one) {
        if (one.row > 0 && this.marks[one.row - 1] === one.mark)
            return one.row - 0.5;
        var at = one.mark ? this.marks.lastIndexOf(one.mark) : -1;
        return at >= 0 ? at + 0.5 : -1;
    };
    Builder.prototype.open = function () {
        if (!this.turn) {
            this.turn = { opening: '', notified: [], acted: [], routes: [], hasPrompt: false, prompt: '', promptRow: 0, replies: [] };
            this.turns.push(this.turn);
        }
        return this.turn;
    };
    Builder.prototype.know = function (id, title, rank, status) {
        var _a;
        var was = (_a = this.known.get(id)) !== null && _a !== void 0 ? _a : { title: '', rank: 0, status: 'working' };
        var named = title === null || title === void 0 ? void 0 : title.replace(/\s+/g, ' ').trim();
        this.known.set(id, {
            title: named && rank >= was.rank ? named : was.title,
            rank: named && rank >= was.rank ? rank : was.rank,
            status: status !== null && status !== void 0 ? status : was.status,
        });
    };
    Builder.prototype.join = function (ids, id) {
        if (!ids.includes(id))
            ids.push(id);
    };
    Builder.prototype.user = function (row, at) {
        var _a, _b;
        for (var _i = 0, _c = (_a = row.toolResults) !== null && _a !== void 0 ? _a : []; _i < _c.length; _i++) {
            var result = _c[_i];
            this.answered(result);
        }
        var text = (_b = row.text) !== null && _b !== void 0 ? _b : '';
        if (!text.trim() || isReminder(text))
            return;
        if (this.saidLast)
            this.turn = undefined;
        this.saidLast = false;
        var turn = this.open();
        turn.opening = "".concat(turn.opening, "\n").concat(text.slice(0, 4000));
        var notified = (0, exports.notificationsIn)(text);
        for (var _d = 0, notified_1 = notified; _d < notified_1.length; _d++) {
            var one = notified_1[_d];
            this.know(one.id, one.title, 2, one.status);
            this.join(turn.notified, one.id);
        }
        var peer = (0, exports.peerIn)(text);
        if (peer && (peer.title || this.known.has(peer.id))) {
            this.know(peer.id, peer.title, 1);
            this.join(turn.notified, peer.id);
        }
        // A task's result Codopus handed the chat to pass on: the turn is that task's
        var handed = (0, exports.handedIn)(text);
        for (var _e = 0, handed_1 = handed; _e < handed_1.length; _e++) {
            var one = handed_1[_e];
            this.know(one.id, one.title, 2);
            this.join(turn.notified, one.id);
        }
        if (!notified.length && !peer) {
            // The person's own words, the newest of the turn: what its replies answer
            var words = (0, exports.personWords)(text);
            if (/^From C(?:laud|od)opus:/.test(words))
                return;
            if (words || !handed.length)
                turn.hasPrompt = true;
            if (words)
                (turn.prompt = words), (turn.promptRow = at);
        }
    };
    Builder.prototype.assistant = function (row, at) {
        var _a, _b, _c, _d;
        this.saidLast = true;
        var turn = this.open();
        if (((_a = row.text) !== null && _a !== void 0 ? _a : '').trim())
            turn.replies.push({ uuid: idOf(row), row: at, text: (_b = row.text) !== null && _b !== void 0 ? _b : '' });
        for (var _i = 0, _e = (_c = row.toolUses) !== null && _c !== void 0 ? _c : []; _i < _e.length; _i++) {
            var use = _e[_i];
            this.used(use, turn, at);
        }
        // The chat's answer to a notice that needs none closes that turn: what it says next, with no message of the person's between
        // (a task's own message to the chat is not always in the rows it is given), is a turn of its own, never the noticed task's
        if (((_d = row.text) !== null && _d !== void 0 ? _d : '').trim() === exports.NO_ANSWER)
            this.turn = undefined;
    };
    Builder.prototype.used = function (use, turn, row) {
        var _a, _b, _c, _d;
        var input = (_a = use.input) !== null && _a !== void 0 ? _a : {};
        if (use.tool === 'Agent') {
            var title = typeof input.description === 'string' ? input.description : '';
            var name_1 = typeof input.name === 'string' ? input.name : undefined;
            var text = typeof input.prompt === 'string' ? input.prompt : '';
            var id_1 = (_b = use.agentId) !== null && _b !== void 0 ? _b : agentIdOf(use.result, use.text);
            if (id_1)
                this.started(id_1, title, name_1, turn, row, text);
            else
                this.launches.set(use.tool_use_id, { title: title, name: name_1, turn: turn, row: row, text: text });
            return;
        }
        var to = use.tool === 'SendMessage' ? input.to : use.tool === 'TaskStop' ? ((_c = input.task_id) !== null && _c !== void 0 ? _c : input.shell_id) : undefined;
        if (typeof to !== 'string' || !to)
            return;
        var id = (_d = this.names.get(to)) !== null && _d !== void 0 ? _d : to;
        if (this.known.has(id) || /^a[0-9a-f]{12,}$/.test(id)) {
            if (!this.known.has(id))
                this.know(id, undefined, 0);
            this.join(turn.acted, id);
            turn.routes.push({ id: id, row: row, text: use.tool === 'SendMessage' && typeof input.message === 'string' ? input.message : '' });
        }
    };
    Builder.prototype.answered = function (result) {
        var launch = this.launches.get(result.tool_use_id);
        if (!launch)
            return;
        this.launches.delete(result.tool_use_id);
        var id = agentIdOf(result.result, result.text);
        if (id)
            this.started(id, launch.title, launch.name, launch.turn, launch.row, launch.text);
    };
    Builder.prototype.started = function (id, title, name, turn, row, text) {
        this.know(id, title, 3);
        if (name)
            this.names.set(name, id);
        this.join(turn.acted, id);
        turn.routes.push({ id: id, row: row, text: text });
    };
    /** The task's stored colour, or for a new one the colour least used by the tasks active beside it. */
    Builder.prototype.colourOf = function (id, beside) {
        var _a;
        var stored = this.colours[id];
        if (stored !== undefined)
            return stored % exports.PALETTE.length;
        var uses = exports.PALETTE.map(function () { return 0; });
        for (var _i = 0, beside_1 = beside; _i < beside_1.length; _i++) {
            var one = beside_1[_i];
            var slot_1 = this.colours[one];
            if (slot_1 !== undefined)
                uses[slot_1 % exports.PALETTE.length] = ((_a = uses[slot_1 % exports.PALETTE.length]) !== null && _a !== void 0 ? _a : 0) + 1;
        }
        var fewest = Math.min.apply(Math, uses);
        var slot = Math.max(0, uses.indexOf(fewest));
        this.colours[id] = slot;
        this.coloursChanged = true;
        return slot;
    };
    /** The colour of a task found some other way (a result the chat passed on): its own, else the one least used of late. */
    Builder.prototype.pick = function (id) {
        return this.colourOf(id, Object.keys(this.colours).slice(-12));
    };
    /**
     * Which task each reply is about, as the drawing reads it. `cards`: what the person wrote to tasks on their cards; `heard`: the
     * person's chat messages, the newest last, those sent while the chat was at work among them (the transcript has no row of theirs)
     */
    Builder.prototype.index = function (_a) {
        var _this = this;
        var _b, _c;
        var _d = _a === void 0 ? {} : _a, _e = _d.cards, cards = _e === void 0 ? [] : _e, _f = _d.heard, heard = _f === void 0 ? [] : _f;
        var named = __spreadArray([], this.known, true).filter(function (_a) {
            var one = _a[1];
            return one.title;
        });
        var owners = new Map();
        var wordsOf = new Map();
        for (var _i = 0, named_2 = named; _i < named_2.length; _i++) {
            var _g = named_2[_i], id = _g[0], one = _g[1];
            var words = (0, exports.stems)(one.title);
            wordsOf.set(id, words);
            for (var _h = 0, words_1 = words; _h < words_1.length; _h++) {
                var word = words_1[_h];
                owners.set(word, ((_b = owners.get(word)) !== null && _b !== void 0 ? _b : 0) + 1);
            }
        }
        // How strongly a text names a task: each of its name's words the text has,
        // a word shared by several tasks' names counting for less.
        var names = function (id, have) {
            var _a, _b;
            var score = 0;
            for (var _i = 0, _c = (_a = wordsOf.get(id)) !== null && _a !== void 0 ? _a : []; _i < _c.length; _i++) {
                var word = _c[_i];
                if (have.has(word))
                    score += 1 / ((_b = owners.get(word)) !== null && _b !== void 0 ? _b : 1);
            }
            return score;
        };
        var stemsOf = function (reply) { var _a; return ((_a = reply.stems) !== null && _a !== void 0 ? _a : (reply.stems = (0, exports.stems)(reply.text))); };
        var titled = function (ids) { return ids.filter(function (id) { var _a; return (_a = _this.known.get(id)) === null || _a === void 0 ? void 0 : _a.title; }); };
        var replies = {};
        var texts = {};
        var clashed = new Set();
        var links = new Map();
        var seen = new Map();
        var colours = new Map();
        var before = [];
        // What the person sent each task, as the transcript and their cards tell it
        var said = new Map();
        var sayTo = function (id, row, text, until) { var _a; return said.set(id, __spreadArray(__spreadArray([], ((_a = said.get(id)) !== null && _a !== void 0 ? _a : []), true), [__assign({ row: row, text: text }, (until === undefined ? {} : { until: until }))], false)); };
        var rows = {};
        var more = {};
        var heardWords = heard.map(exports.personWords).filter(Boolean);
        var heardAt = function (text) { return heardWords.map(wordsOnly).lastIndexOf(wordsOnly(text)); };
        // The newest of the person's messages each task was given, by its place among those messages
        var newestHeard = new Map();
        this.turns.forEach(function (turn, at) {
            var _a, _b, _c, _d, _e;
            var replied = turn.replies.filter(function (reply) { return reply.text.trim() !== exports.NO_ANSWER; });
            var acted = titled(turn.acted);
            var notified = titled(turn.notified);
            // The person's own message with tasks the chat acted on: a notification that came in
            // beside it counts only where a reply names that task.
            var base = turn.hasPrompt && acted.length ? acted : __spreadArray([], new Set(__spreadArray(__spreadArray([], notified, true), acted, true)), true);
            var aside = turn.hasPrompt && acted.length ? notified.filter(function (id) { return !acted.includes(id); }) : [];
            var guessed = [];
            if (!base.length && replied.length) {
                var have_1 = (0, exports.stems)(turn.opening);
                for (var _i = 0, replied_1 = replied; _i < replied_1.length; _i++) {
                    var reply = replied_1[_i];
                    for (var _f = 0, _g = stemsOf(reply); _f < _g.length; _f++) {
                        var word = _g[_f];
                        have_1.add(word);
                    }
                }
                var scored = named
                    .map(function (_a) {
                    var id = _a[0];
                    return ({ id: id, score: names(id, have_1) + (before.length === 1 && before[0] === id ? 1 : 0) });
                })
                    .sort(function (a, b) { return b.score - a.score; });
                var best = scored[0], second = scored[1];
                if (best && best.score >= 1.5 && (!second || second.score < best.score))
                    guessed = [best.id];
            }
            var ids = base.length ? base : guessed;
            var gifts = [];
            if (turn.prompt) {
                // The person's message goes to the tasks the chat acted on in its turn, and where some of what the chat sent carries their
                // words, to those alone: a message they sent while the chat was at work was passed on to another task in the same turn
                // (27 Nov: a result quoted "Why was there only one Don't Allow button", which had gone to the task that fixes that button)
                var carriers = turn.hasPrompt && acted.length ? __spreadArray([], new Set(turn.routes.filter(function (route) { return acted.includes(route.id) && (0, exports.carries)(route.text, turn.prompt); }).map(function (route) { return route.id; })), true) : [];
                for (var _h = 0, _j = carriers.length ? carriers : ids; _h < _j.length; _h++) {
                    var id = _j[_h];
                    gifts.push({ id: id, row: turn.promptRow, text: turn.prompt });
                }
            }
            var _loop_2 = function (route) {
                if (!((_a = _this.known.get(route.id)) === null || _a === void 0 ? void 0 : _a.title) || !route.text)
                    return "continue";
                var theirs = heardWords.findLast(function (words) { return wordsOnly(words) !== wordsOnly(turn.prompt) && (0, exports.carries)(route.text, words); });
                // (and newer than the message of the turn: one sent while the chat was at work came after it)
                if (theirs && heardAt(theirs) > Math.max((_b = newestHeard.get(route.id)) !== null && _b !== void 0 ? _b : -1, turn.prompt ? heardAt(turn.prompt) : -1))
                    gifts.push({ id: route.id, row: route.row, text: theirs });
            };
            // A message of theirs that came while the chat was at work goes to the task the chat passed it on to, from that row: only one
            // newer than any it was given before, as the chat's own notes to a task quote older messages of theirs too
            for (var _k = 0, _l = turn.routes; _k < _l.length; _k++) {
                var route = _l[_k];
                _loop_2(route);
            }
            // A message the chat passed on to several tasks at once is a note to them all: the replies of its turn answer it, and their
            // later results do not (27 Nov: "cause like 50 or 60 watts how??", passed to four tasks, headed each of their results)
            var end = Math.max.apply(Math, __spreadArray(__spreadArray([turn.promptRow], turn.replies.map(function (reply) { return reply.row; }), false), turn.routes.map(function (route) { return route.row; }), false));
            var _loop_3 = function (gift) {
                var many = new Set(gifts.filter(function (other) { return other.text === gift.text; }).map(function (other) { return other.id; })).size >= NOTE_TO_ALL;
                sayTo(gift.id, gift.row, gift.text, many ? end : undefined);
                newestHeard.set(gift.id, Math.max((_c = newestHeard.get(gift.id)) !== null && _c !== void 0 ? _c : -1, heardAt(gift.text)));
            };
            for (var _m = 0, gifts_1 = gifts; _m < gifts_1.length; _m++) {
                var gift = gifts_1[_m];
                _loop_3(gift);
            }
            var told = new Set();
            var _loop_4 = function (reply) {
                var mine = ids;
                if (ids.length > 1) {
                    // A reply that names some of its turn's tasks and not the rest is about those.
                    var naming = ids.filter(function (id) { return names(id, stemsOf(reply)) > 0; });
                    if (naming.length && naming.length < ids.length)
                        mine = naming;
                }
                var extra = aside.filter(function (id) { return names(id, stemsOf(reply)) >= 1; });
                if (extra.length)
                    mine = __spreadArray(__spreadArray([], mine, true), extra, true);
                var hash = (0, exports.textHash)(reply.text);
                // Its place, for the message it answers: the newest its task was sent before it (quoteFor)
                if (reply.uuid)
                    rows[reply.uuid] = reply.row;
                rows[hash] = reply.row;
                if (!mine.length)
                    return "continue";
                // The second reply of a turn about the same tasks carries on from the first (28 Nov, the person, of a line before a task
                // was started and another after: "This could be, by the way, one message")
                // By its words only where they tell it apart: a short line said before about another task is drawn as it comes, before this
                // reads it, and took that task's box (1 Dec: "I've started that task." after a task was started stood in a green box, the
                // box of an older task marked done)
                var isApart = plain(reply.text).length >= TOLD_APART;
                if (told.has(mine.join())) {
                    if (reply.uuid)
                        more[reply.uuid] = true;
                    if (isApart)
                        more[hash] = true;
                }
                told.add(mine.join());
                if (reply.uuid)
                    replies[reply.uuid] = mine;
                if (isApart && !clashed.has(hash)) {
                    var was = texts[hash];
                    if (was && was.join() !== mine.join()) {
                        delete texts[hash];
                        clashed.add(hash);
                    }
                    else
                        texts[hash] = mine;
                }
                var _loop_5 = function (id) {
                    if (!colours.has(id)) {
                        var beside = __spreadArray([], seen, true).filter(function (_a) {
                            var one = _a[0], last = _a[1];
                            return one !== id && last >= at - 40;
                        }).map(function (_a) {
                            var one = _a[0];
                            return one;
                        });
                        colours.set(id, _this.colourOf(id, beside));
                    }
                    seen.set(id, at);
                    var given = ((_d = reply.links) !== null && _d !== void 0 ? _d : (reply.links = (0, exports.linksIn)(reply.text)));
                    if (given.length)
                        links.set(id, __spreadArray(__spreadArray([], ((_e = links.get(id)) !== null && _e !== void 0 ? _e : []), true), given, true));
                };
                for (var _p = 0, mine_1 = mine; _p < mine_1.length; _p++) {
                    var id = mine_1[_p];
                    _loop_5(id);
                }
            };
            for (var _o = 0, replied_2 = replied; _o < replied_2.length; _o++) {
                var reply = replied_2[_o];
                _loop_4(reply);
            }
            if (replied.length)
                before = ids;
        });
        // What the person wrote on a card, where it fell among the rows
        for (var _j = 0, cards_1 = cards; _j < cards_1.length; _j++) {
            var one = cards_1[_j];
            if (one.text.trim())
                sayTo(one.id, this.place(one), one.text.trim());
        }
        var tasks = {};
        for (var _k = 0, colours_1 = colours; _k < colours_1.length; _k++) {
            var _l = colours_1[_k], id = _l[0], colour = _l[1];
            var one = this.known.get(id);
            if (!one)
                continue;
            var newest_1 = [];
            var _loop_1 = function (link) {
                if (newest_1.length < 12 && !newest_1.some(function (kept) { return kept.url === link.url; }))
                    newest_1.push(link);
            };
            for (var _m = 0, _o = __spreadArray([], ((_c = links.get(id)) !== null && _c !== void 0 ? _c : []), true).reverse(); _m < _o.length; _m++) {
                var link = _o[_m];
                _loop_1(link);
            }
            tasks[id] = { title: one.title, colour: colour, status: one.status, links: newest_1 };
        }
        // Each task's, in the order they came, the newest dozen
        var sent = Object.fromEntries(__spreadArray([], said, true).map(function (_a) {
            var id = _a[0], list = _a[1];
            return [id, __spreadArray([], list, true).sort(function (a, b) { return a.row - b.row; }).slice(-16)];
        }));
        return { tasks: tasks, replies: replies, texts: texts, rows: rows, said: sent, more: more };
    };
    return Builder;
}());
exports.Builder = Builder;
/** A reply's stretches between lines of dashes, those in a row that pass on the same result joined again: a result that holds a
 * line of dashes itself stays one, and a stretch that passes on none is the chat's own words, drawn outside every box (4 Dec: the
 * chat's line about another task stood in a result's box, under that task's name). */
var joinBits = function (bits) {
    return bits.reduce(function (all, bit) {
        var before = all.at(-1);
        return (before === null || before === void 0 ? void 0 : before.id) && before.id === bit.id && before.isPart === bit.isPart ? __spreadArray(__spreadArray([], all.slice(0, -1), true), [__assign(__assign({}, before), { text: "".concat(before.text, "\n\n---\n\n").concat(bit.text) })], false) : __spreadArray(__spreadArray([], all, true), [bit], false);
    }, []);
};
exports.joinBits = joinBits;
