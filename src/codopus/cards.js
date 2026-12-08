// The cards: one per piece of background work, its states from start to finish, the panel's open or closed choice, and
// finished work kept and recovered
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
// ---- The to-dos: one per piece of background work, as the panel lists them ----
var started = function (id, parentId, title, words, at, isFork) {
    if (isFork === void 0) { isFork = false; }
    return ({
        id: id,
        parentId: parentId,
        isFork: isFork,
        tokens: 0,
        title: oneLine(title),
        words: words.trim(),
        items: [],
        entries: [],
        answer: '',
        startedAt: at,
        endedAt: 0,
        status: 'working',
    });
};
// Work that ends keeps its ask: what it needs of the person's hands outlives it, and goes only on their answer
// What it kept of its own background work goes with it, but a server a finished task left for the person: its row stays under the
// green card, with its Stop, until it is stopped
// A reply its ask was held with has been acted on once the run it started ends: the ask waits on the person again, every answer back
var ended = function (one, status, at) {
    var _a;
    var servers = status === 'done' ? ((_a = one.bg) !== null && _a !== void 0 ? _a : []).filter(function (b) { return isServerRun(b.cmd, b.what); }) : [];
    return resultAsk(__assign(__assign({}, mapAsks(one, function (ask) { var _a; return (((_a = ask.replied) === null || _a === void 0 ? void 0 : _a.isWaking) ? __assign(__assign({}, ask), { replied: { text: ask.replied.text, at: ask.replied.at } }) : ask); })), { status: status, endedAt: at, up: true, why: undefined, stoppedUnasked: undefined, bg: servers.length ? servers : undefined }), at);
};
// What a result still asks of the person is their question on its card, the same as any: amber at the top with what waits, its
// buttons and Answer in words, and Delivered only once nothing is left to answer (20 Nov, the person: "'Delivered' should only mean
// after it's already been deployed or the task has actually completed"; "The answer is 'yes, release,' 'no, don't release,' or
// answer in my own words. Just like all the other release cards"). An answer starts the task again with it, as on any ended card.
// Its buttons are the ones the task gave; a single question that reads as yes or no has Yes and No; else only Answer in words.
// A card that still has a question of its own keeps its result's lines as they were
// A result's question on a card at work again: answered by the message that started it (a card resumed by 0.2.243 kept it, yellow)
var isStaleResultAsk = function (one) { var _a, _b; return one.status === 'working' && Boolean((_a = one.ask) === null || _a === void 0 ? void 0 : _a.isResult) && !((_b = one.ask) === null || _b === void 0 ? void 0 : _b.replied); };
var resultAsk = function (one, at) {
    var _a, _b, _c;
    var asked = (_a = one.questions) !== null && _a !== void 0 ? _a : [];
    if (one.parentId || one.chat || one.status !== 'done' || !one.up || one.closedAt || !asked.length || one.ask)
        return one;
    var _d = asked[0], first = _d === void 0 ? '' : _d;
    var choices = resultChoices(asked, (_b = one.questionChoices) !== null && _b !== void 0 ? _b : []);
    var text = asked.length === 1 ? cut(first, ASK_TEXT) : "It asks ".concat(asked.length, " things");
    // (what they are about, as the task gave it with them, under the question)
    var details = [asked.length === 1 ? (text === first ? '' : first) : asked.map(function (line, n) { return "".concat(n + 1, ". ").concat(line); }).join('\n'), (_c = one.questionDetails) !== null && _c !== void 0 ? _c : ''].filter(Boolean).join('\n\n');
    var from = saidLast(one.id);
    return __assign(__assign({}, one), { questions: undefined, questionChoices: undefined, questionDetails: undefined, ask: __assign(__assign(__assign(__assign({ text: text }, (details ? { details: details } : {})), (from ? { asked: from } : {})), (choices.length ? { choices: choices } : {})), { from: one.id, at: at, isResult: true }) });
};
// Work that is sent a message goes on under its id: its card is back as it was, and the time it lay ended is not counted as work.
// What its result still asked goes: the message is the person's answer to it, and the card works, never yellow (isStaleResultAsk)
var resumed = function (one, at) { var _a; return (__assign(__assign({}, withAsks(one, asksOf(one).filter(function (ask) { var _a; return ((_a = ask.replied) === null || _a === void 0 ? void 0 : _a.isWaking) || !ask.isResult; }).map(function (ask) { var _a; return (((_a = ask.replied) === null || _a === void 0 ? void 0 : _a.isWaking) ? __assign(__assign({}, ask), { replied: { text: ask.replied.text, at: ask.replied.at } }) : ask); }))), { byYou: undefined, stoppedUnasked: undefined, begunAt: (_a = one.begunAt) !== null && _a !== void 0 ? _a : one.startedAt, status: 'working', startedAt: one.endedAt ? at - (one.endedAt - one.startedAt) : one.startedAt || at, endedAt: 0, why: undefined, reportAt: undefined, stuckAt: undefined, stuckTold: undefined, closedAt: undefined, place: undefined, questions: undefined, questionDetails: undefined, newAt: at })); };
// How work that is stopped ends: done when its result was already received, stopped otherwise
var stoppedAs = function (one) { return (hasReport(one) ? 'done' : 'stopped'); };
// Work that called SubagentHandback in the turn now ending: what it ends that turn with is its report
var handedBack = new Map();
// The tasks whose long report, or long part (`<id>:part`), was asked for again with its short result first: once each (rules.tsx, shortOf)
var longAsked = new Set();
// and those asked once for the parts of a result that changed code
var partsAsked = new Set();
// A hand-back whose sites were checked (siteWrong), once a result
var siteChecked = new Set();
// The sites a short result names that its project knows by another domain of the same name (7 Dec: clipify.so for clipify.app),
// from the project's files in its task's worktree, else its topic's folder, and its topic's page
var siteWrong = function ($, one, head) { return __awaiter(_this, void 0, void 0, function () {
    var named, topic, folder, page, _a, names, found, _b;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                named = sitesIn(head);
                if (!named.length)
                    return [2 /*return*/, []];
                return [4 /*yield*/, readIndex($)];
            case 1:
                topic = (_d.sent()).find(function (s) { return one.subject && slug(s.name) === slug(one.subject); });
                folder = (_c = [one.worktree, topic === null || topic === void 0 ? void 0 : topic.repo, cwd].find(function (repo) { return repo && isAbsPath(repo); })) !== null && _c !== void 0 ? _c : '';
                if (!topic) return [3 /*break*/, 3];
                return [4 /*yield*/, readOr($, "".concat(dir, "/streams/").concat(slug(topic.name), ".md"))];
            case 2:
                _a = _d.sent();
                return [3 /*break*/, 4];
            case 3:
                _a = '';
                _d.label = 4;
            case 4:
                page = _a;
                names = __spreadArray([], new Set(named.map(function (site) { return site.name; })), true);
                if (!folder) return [3 /*break*/, 6];
                return [4 /*yield*/, runOn($, ['git', '-C', folder, 'grep', '-h', '-o', '-I', '-i', '-E', "([a-z0-9-]+\\.)*(".concat(names.join('|'), ")\\.[a-z]{2,}")]).then(function (r) { var _a; return (_a = r.stdout) !== null && _a !== void 0 ? _a : ''; }).catch(function () { return ''; })];
            case 5:
                _b = _d.sent();
                return [3 /*break*/, 7];
            case 6:
                _b = '';
                _d.label = 7;
            case 7:
                found = _b;
                return [2 /*return*/, siteUnknown(named, "".concat(page, "\n").concat(found))];
        }
    });
}); };
// and those told once to do a website's steps on a screen of their own, not send the person there (tools.tsx, sendsToSite)
var siteAsked = new Set();
// Work stopped by the chat or the panel
var stoppedHere = new Set();
// When each task was last asked to say on its card what it does now (NOTE_STALE), for this load
var noteAsked = new Map();
// Held stopped by the person: stopped with their own press, and no message of theirs has come since
var isHeld = function (one) { return Boolean((one === null || one === void 0 ? void 0 : one.byYou) && !one.byYou.isLifted); };
// The words a task is named by, to know the same work started afresh under another title
var taskWords = function (text) { var _a; return new Set(((_a = text.toLowerCase().match(/[a-z0-9]+/g)) !== null && _a !== void 0 ? _a : []).filter(function (word) { return word.length > 2 && !['the', 'and', 'for', 'with', 'from', 'that', 'this'].includes(word); })); };
var isSameTask = function (held, title, prompt) {
    var a = taskWords(held.title);
    var b = taskWords(title);
    var shared = __spreadArray([], a, true).filter(function (word) { return b.has(word); }).length;
    // Only the same few words count: titles that share most words can still be other work
    var isNamed = a.size > 0 && shared === a.size && shared === b.size;
    // A brief that carries the message the stopped work was started for is that work again
    var words = held.words.trim();
    var isQuoted = words.length >= 12 && prompt.replace(/\s+/g, ' ').includes(words.replace(/\s+/g, ' ').slice(0, 200));
    return isNamed || isQuoted || prompt.includes(held.id);
};
// A start or a message that would set work the person stopped going again: the stopped work it would wake, or undefined
// `resume` is the agent it resumes or messages; `parent` the work that starts it, '' for the chat
var heldFor = function (list, parent, resume, title, prompt) {
    return resume
        ? // By its id, the start of its id, or its title, as SendMessage takes any of them
            list.find(function (one) { return isHeld(one) && (one.id === resume || (resume.length >= 6 && one.id.startsWith(resume)) || oneLine(one.title).toLowerCase() === oneLine(resume).toLowerCase()); })
        : list.find(function (one) { return isHeld(one) && (one.parentId || '') === parent && isSameTask(one, title, prompt); });
};
// What a task still has to do: its to-dos neither done nor dropped
var openItems = function (one) { var _a; return ((_a = one === null || one === void 0 ? void 0 : one.items) !== null && _a !== void 0 ? _a : []).filter(function (item) { return item.state === 'open' || item.state === 'doing'; }); };
// Work that has ended, the oldest first, then work under way: what `capped` forgets first comes first
var byEnd = function (list) { return __spreadArray([], list, true).sort(function (a, b) { return (a.status === 'working' ? Infinity : a.endedAt) - (b.status === 'working' ? Infinity : b.endedAt) || 0; }); };
// The list is kept short, at KEPT tasks, by forgetting work that has ended, the oldest first; work under way, and work still
// asking, is never forgotten, and an ended card still up, which the person never dismissed, is forgotten only after every other
// Helpers are not counted: each is kept as long as the work it runs under, and goes with it
var staysUp = function (one) { return Boolean(one.up) && !one.parentId && !one.chat && one.status !== 'working' && !one.closedAt; };
var capped = function (list) {
    var over = list.filter(function (one) { return !one.parentId; }).length - KEPT;
    var spare = over > 0 ? list.filter(function (one) { return !one.parentId && one.status !== 'working' && !one.ask; }) : [];
    var gone = new Set(__spreadArray(__spreadArray([], spare.filter(function (one) { return !staysUp(one); }), true), spare.filter(staysUp), true).slice(0, Math.max(0, over)));
    var kept = gone.size ? list.filter(function (one) { return !gone.has(one); }) : list;
    var tops = new Set(kept.filter(function (one) { return !one.parentId; }).map(function (one) { return one.id; }));
    var held = kept.some(function (one) { return one.parentId && one.status !== 'working' && !tops.has(topOf(kept, one.id)); }) ? kept.filter(function (one) { return !one.parentId || one.status === 'working' || tops.has(topOf(kept, one.id)); }) : kept;
    // Long work that keeps starting helpers keeps only its newest ended ones; one that still has a helper at work under it stays
    var spent = held.filter(function (one) { return one.parentId && one.status !== 'working' && !held.some(function (kid) { return kid.parentId === one.id && kid.status === 'working'; }); }).sort(function (a, b) { return b.endedAt - a.endedAt; }).slice(HELPERS_KEPT);
    return spent.length ? held.filter(function (one) { return !spent.includes(one); }) : held;
};
var HELPERS_KEPT = 100;
// Stands for the work that started a helper when the engine does not say which it was
var HELPER = 'helper';
// The to-do a piece of work belongs to: its own, or the one of the work that started it
var topOf = function (list, id) {
    var at = id;
    for (var hops = 0; hops < 10; hops += 1) {
        var one = list.find(function (todo) { return todo.id === at; });
        if (!(one === null || one === void 0 ? void 0 : one.parentId))
            return at;
        at = one.parentId;
    }
    return at;
};
// ---- The helpers a piece of work started, and theirs, as a tree under it ----
// What one piece of work started itself, the oldest first
var kidsOf = function (list, id) { return list.filter(function (one) { return one.parentId === id; }).sort(function (a, b) { return a.startedAt - b.startedAt; }); };
// Every helper under a piece of work, however deep
var underOf = function (list, id, depth) {
    if (depth === void 0) { depth = 1; }
    return (depth > TREE_DEEP ? [] : kidsOf(list, id).flatMap(function (one) { return __spreadArray([one], underOf(list, one.id, depth + 1), true); }));
};
var TREE_DEEP = 8;
// The helpers under a piece of work that `keep` picks, each with its own; one that is not picked stays while one under it is
var branchesOf = function (list, id, keep, depth) {
    if (depth === void 0) { depth = 1; }
    return depth > TREE_DEEP ? [] : kidsOf(list, id).map(function (one) { return ({ one: one, kids: branchesOf(list, one.id, keep, depth + 1) }); }).filter(function (b) { return keep(b.one) || b.kids.length > 0; });
};
// The rows in the order they are drawn; `isMore` says a closing row follows the top level's last
var twigsOf = function (branches, isMore, depth, rails) {
    if (isMore === void 0) { isMore = false; }
    if (depth === void 0) { depth = 1; }
    if (rails === void 0) { rails = []; }
    return branches.flatMap(function (b, i) {
        var isLast = i === branches.length - 1 && !isMore;
        return __spreadArray([__assign(__assign(__assign(__assign({ one: b.one }, (b.job ? { job: b.job } : {})), (b.run ? { run: b.run } : {})), (b.ended ? { ended: b.ended } : {})), { depth: depth, rails: rails, isLast: isLast, hasKids: b.kids.length > 0 })], twigsOf(b.kids, false, depth + 1, __spreadArray(__spreadArray([], rails, true), [!isLast], false)), true);
    });
};
// The lines that join a row to the tree, as text. Each level is two letters wide; a row's own helpers hang from the second
// and as text carried down past a row, as wide as its lines and mark, for each line of its own under it
var railText = function (t) { return "".concat(t.rails.map(function (isOn) { return (isOn ? '│ ' : '  '); }).join('')).concat(t.isLast ? '  ' : '│ ').concat(t.hasKids ? '│ ' : '  ', " "); };
var twigText = function (t) { return "".concat(t.rails.map(function (isOn) { return (isOn ? '│ ' : '  '); }).join('')).concat(t.isLast ? '└─' : '├─').concat(t.hasKids ? '┬─' : '──'); };
// The same lines drawn thin, for a surface that draws, as tall as one line of text: the last row under a parent turns to it in a
// curve, the line ends in a dot in the colour of how the row stands (a ring for the row of those that ended), and a row's own
// helpers hang from that dot. A row at work has a soft ring that grows out of its dot and fades, slowly, again and again.
// `part`: the whole picture; its lines alone, with its mark only where the mark does not move; or the moving mark alone, in the
// same box, which then depends on nothing but how deep the row is, its colour and its shape, so it is drawn the same as rows come
// and go around it
var TWIG_STEP = 18;
var TWIG_ENDED = '#4EBA65';
var TWIG_FAILED = '#E5484D';
var twigWidth = function (t) { return t.rails.length * TWIG_STEP + 36; };
var twigSvg = function (t, line, dot, isMoving, shape, part) {
    if (isMoving === void 0) { isMoving = false; }
    if (shape === void 0) { shape = 'circle'; }
    if (part === void 0) { part = 'whole'; }
    var mid = line / 2;
    var x = function (level) { return level * TWIG_STEP + 9; };
    var own = x(t.rails.length);
    var at = own + TWIG_STEP;
    var paths = __spreadArray(__spreadArray(__spreadArray([], t.rails.flatMap(function (isOn, level) { return (isOn ? ["M".concat(x(level), " 0V").concat(line)] : []); }), true), [
        t.isLast ? "M".concat(own, " 0V").concat(mid - 5, "Q").concat(own, " ").concat(mid, " ").concat(own + 5, " ").concat(mid, "H").concat(at - 5) : "M".concat(own, " 0V").concat(line, "M").concat(own, " ").concat(mid, "H").concat(at - 5)
    ], false), (t.hasKids ? ["M".concat(at, " ").concat(mid + 5, "V").concat(line)] : []), true);
    var ring = "<circle cx=\"".concat(at, "\" cy=\"").concat(mid, "\" r=\"3.5\" fill=\"").concat(dot, "\" opacity=\"0\"><animate attributeName=\"r\" values=\"3.5;8\" dur=\"2.4s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"0.7;0\" dur=\"2.4s\" repeatCount=\"indefinite\"/></circle>");
    // A job's mark is its own shape, so only a helper has a round dot
    var shaped = {
        circle: "<circle cx=\"".concat(at, "\" cy=\"").concat(mid, "\" r=\"3.5\" fill=\"").concat(dot, "\"/>"),
        square: "<rect x=\"".concat(at - 3.5, "\" y=\"").concat(mid - 3.5, "\" width=\"7\" height=\"7\" rx=\"1\" fill=\"").concat(dot, "\"/>"),
        diamond: "<path d=\"M".concat(at, " ").concat(mid - 4.5, "L").concat(at + 4.5, " ").concat(mid, "L").concat(at, " ").concat(mid + 4.5, "L").concat(at - 4.5, " ").concat(mid, "Z\" fill=\"").concat(dot, "\"/>"),
        down: "<path d=\"M".concat(at - 4.5, " ").concat(mid - 3.5, "H").concat(at + 4.5, "L").concat(at, " ").concat(mid + 4, "Z\" fill=\"").concat(dot, "\"/>"),
        hollow: "<rect x=\"".concat(at - 3.25, "\" y=\"").concat(mid - 3.25, "\" width=\"6.5\" height=\"6.5\" rx=\"1\" fill=\"none\" stroke=\"").concat(dot, "\" stroke-width=\"1.5\"/>"),
        up: "<path d=\"M".concat(at - 4.5, " ").concat(mid + 3.5, "H").concat(at + 4.5, "L").concat(at, " ").concat(mid - 4, "Z\" fill=\"").concat(dot, "\"/>"),
        open: "<path d=\"M".concat(at, " ").concat(mid - 4, "L").concat(at + 4, " ").concat(mid, "L").concat(at, " ").concat(mid + 4, "L").concat(at - 4, " ").concat(mid, "Z\" fill=\"none\" stroke=\"").concat(dot, "\" stroke-width=\"1.5\"/>"),
    }[shape];
    var mark = dot
        ? "".concat(isMoving ? ring : '').concat(shaped)
        : "<circle cx=\"".concat(at, "\" cy=\"").concat(mid, "\" r=\"3\" fill=\"none\" stroke=\"#808080\" stroke-width=\"1.5\"/>");
    var lines = part === 'mark' ? '' : "<path d=\"".concat(paths.join(''), "\" fill=\"none\" stroke=\"#808080\" stroke-opacity=\"0.7\" stroke-width=\"1.5\"/>");
    return "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"".concat(twigWidth(t), "\" height=\"").concat(line, "\" viewBox=\"0 0 ").concat(twigWidth(t), " ").concat(line, "\">").concat(lines).concat(part === 'lines' && isMoving ? '' : mark, "</svg>");
};
// The same tree's lines carried down past a row, for each line of its own under it: the levels above that go on, its own line when
// rows under the same parent follow, and the line from its dot down to its own rows when it has them (17 Nov that one stopped at
// a helper's second line, so its commands hung from nothing)
var railSvg = function (t, line) {
    var x = function (level) { return level * TWIG_STEP + 9; };
    var paths = __spreadArray(__spreadArray(__spreadArray([], t.rails.flatMap(function (isOn, level) { return (isOn ? ["M".concat(x(level), " 0V").concat(line)] : []); }), true), (t.isLast ? [] : ["M".concat(x(t.rails.length), " 0V").concat(line)]), true), (t.hasKids ? ["M".concat(x(t.rails.length + 1), " 0V").concat(line)] : []), true);
    return "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"".concat(twigWidth(t), "\" height=\"").concat(line, "\" viewBox=\"0 0 ").concat(twigWidth(t), " ").concat(line, "\"><path d=\"").concat(paths.join('') || 'M0 0', "\" fill=\"none\" stroke=\"#808080\" stroke-opacity=\"0.7\" stroke-width=\"1.5\"/></svg>");
};
// Work the chat's own record was already looked through for
var helpersChecked = new Set();
// The engine's own list is the truth: work it runs is listed, and work that failed or was stopped ends no turn
var sync = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var listed, live, now, known, _a, isUnseen, rows, _b, ownCalls, _i, live_1, one;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, $.agent.list().catch(function () { return undefined; })];
            case 1:
                listed = _c.sent();
                live = listed !== null && listed !== void 0 ? listed : [];
                return [4 /*yield*/, nowOf($)
                    // Work the mod never saw start (it was running when the mod was installed or renamed) that no loop is said to have started:
                    // the chat's own Agent calls tell a piece of work from a helper whose start the engine did not record
                    // A card taken for a helper that way is looked at again
                ];
            case 2:
                now = _c.sent();
                _a = Map.bind;
                return [4 /*yield*/, read($, todos)];
            case 3:
                known = new (_a.apply(Map, [void 0, (_c.sent()).map(function (one) { return [one.id, one.parentId]; })]))();
                isUnseen = live.some(function (one) { return (!known.has(one.id) || known.get(one.id) === HELPER) && !helpersChecked.has(one.id) && (one.status === 'running' || one.status === 'pending') && !one.parentId && one.type !== 'fork'; });
                if (isUnseen)
                    during('read the chat for its tasks');
                if (!isUnseen) return [3 /*break*/, 5];
                return [4 /*yield*/, $.session.messages().catch(function () { return []; })];
            case 4:
                _b = _c.sent();
                return [3 /*break*/, 6];
            case 5:
                _b = [];
                _c.label = 6;
            case 6:
                rows = _b;
                ownCalls = new Set((Array.isArray(rows) ? rows : []).flatMap(function (row) { var _a; return ((_a = row.toolUses) !== null && _a !== void 0 ? _a : []).filter(function (use) { return use.tool === 'Agent'; }).map(function (use) { var _a, _b; return String((_b = (_a = use.input) === null || _a === void 0 ? void 0 : _a.description) !== null && _b !== void 0 ? _b : ''); }); }).filter(Boolean));
                // The chat is read once for each such work, not at every look
                if (isUnseen)
                    for (_i = 0, live_1 = live; _i < live_1.length; _i++) {
                        one = live_1[_i];
                        if (!one.parentId)
                            helpersChecked.add(one.id);
                    }
                return [4 /*yield*/, changeTodos($, function (list) {
                        var _a;
                        var cards = new Map(list.map(function (one) { return [one.id, one]; }));
                        var isChanged = false;
                        for (var _i = 0, live_2 = live; _i < live_2.length; _i++) {
                            var one = live_2[_i];
                            var card = cards.get(one.id);
                            var next = !card
                                ? one.status === 'running' || one.status === 'pending'
                                    ? // Work the mod never saw start: a copy of the chat was started for a message of the person's, anything else is some work's helper
                                        started(one.id, (_a = one.parentId) !== null && _a !== void 0 ? _a : (one.type === 'fork' || ownCalls.has(one.description) ? '' : HELPER), one.description, '', now, one.type === 'fork')
                                    : undefined
                                : // Stopped from outside Codopus, as by the app's own stop
                                    card.status === 'working' && one.status === 'killed'
                                        ? ended(card, stoppedAs(card), now)
                                        : card.parentId === HELPER && !one.parentId && ownCalls.has(one.description)
                                            ? __assign(__assign({}, card), { parentId: '', title: card.title || oneLine(one.description) }) : !card.title && one.description
                                            ? __assign(__assign({}, card), { title: oneLine(one.description) }) : undefined;
                            if (next)
                                cards.set(one.id, next);
                            isChanged || (isChanged = Boolean(next));
                        }
                        return isChanged ? capped(__spreadArray([], cards.values(), true)) : list;
                    })
                    // A run Claude Code lists as over, or no longer lists, whose card is still at work
                ];
            case 7:
                _c.sent();
                if (!listed) return [3 /*break*/, 9];
                return [4 /*yield*/, lookOver($, live, now).catch(function (err) { return log($, "runs that are over not looked at: ".concat(String(err))); })
                    // A command run on the person's press that a reload left running is followed again by this load
                ];
            case 8:
                _c.sent();
                _c.label = 9;
            case 9: 
            // A command run on the person's press that a reload left running is followed again by this load
            return [4 /*yield*/, followRuns($).catch(function (err) { return log($, "commands run on a press not followed: ".concat(String(err))); })];
            case 10:
                // A command run on the person's press that a reload left running is followed again by this load
                _c.sent();
                return [4 /*yield*/, followRetries($).catch(function (err) { return log($, "tries again not followed: ".concat(String(err))); })];
            case 11:
                _c.sent();
                return [4 /*yield*/, lookEnds($)];
            case 12:
                _c.sent();
                return [4 /*yield*/, saveKeep($).catch(function (err) { return log($, "work at work not kept: ".concat(String(err))); })];
            case 13:
                _c.sent();
                return [2 /*return*/];
        }
    });
}); };
// The folder the engine keeps a chat's records in, under its projects folder: named after the chat's folder with every character but
// a letter or a digit as - (C:\Users\sam\repo and C:/Users/sam/repo alike are C--Users-sam-repo), and a name over 200 characters cut
// there with a hash of the engine's own after it, so such a one is found by the chat's records in it
var PROJECT_NAME_MOST = 200;
var projectFound = new Map();
var projectDirOf = function ($, folder, chat) { return __awaiter(_this, void 0, void 0, function () {
    var root, _a, name, key, known, _i, _b, entry, one, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _a = "".concat;
                return [4 /*yield*/, configDir($)];
            case 1:
                root = _a.apply("", [_d.sent(), "/projects"]);
                name = folder.replace(/[^a-zA-Z0-9]/g, '-');
                if (name.length <= PROJECT_NAME_MOST || !chat)
                    return [2 /*return*/, "".concat(root, "/").concat(name)];
                key = "".concat(root, "/").concat(chat);
                known = projectFound.get(key);
                if (known)
                    return [2 /*return*/, known];
                _i = 0;
                return [4 /*yield*/, $.fs.list(root).catch(function () { return []; })];
            case 2:
                _b = _d.sent();
                _d.label = 3;
            case 3:
                if (!(_i < _b.length)) return [3 /*break*/, 8];
                entry = _b[_i];
                if (entry.kind !== 'dir' || !entry.name.startsWith("".concat(name.slice(0, PROJECT_NAME_MOST), "-")))
                    return [3 /*break*/, 7];
                one = "".concat(root, "/").concat(entry.name);
                return [4 /*yield*/, $.fs.exists("".concat(one, "/").concat(chat, ".jsonl")).catch(function () { return false; })];
            case 4:
                _c = (_d.sent());
                if (_c) return [3 /*break*/, 6];
                return [4 /*yield*/, $.fs.exists("".concat(one, "/").concat(chat)).catch(function () { return false; })];
            case 5:
                _c = (_d.sent());
                _d.label = 6;
            case 6:
                if (_c) {
                    if (projectFound.size > 50)
                        projectFound.clear();
                    projectFound.set(key, one);
                    return [2 /*return*/, one];
                }
                _d.label = 7;
            case 7:
                _i++;
                return [3 /*break*/, 3];
            case 8: return [2 /*return*/, "".concat(root, "/").concat(name.slice(0, PROJECT_NAME_MOST))];
        }
    });
}); };
// The folder the engine keeps this chat's agents' records in
var agentsFolder = function ($, chat) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
    switch (_b.label) {
        case 0:
            _a = "".concat;
            return [4 /*yield*/, projectDirOf($, cwd, chat)];
        case 1: return [2 /*return*/, _a.apply("", [_b.sent(), "/"]).concat(chat, "/subagents")
            // An agent's last words from the end of its record: what it handed in, or the text of its last reply, whether Claude Code pressed
            // it for a report after them, and when the record was last written
        ];
    }
}); }); };
// An agent's last words from the end of its record: what it handed in, or the text of its last reply, whether Claude Code pressed
// it for a report after them, and when the record was last written
var lastWordsOf = function ($, folder, agent, now) { return __awaiter(_this, void 0, void 0, function () {
    var path, stat, at, size, tail, _a, answer, isHandback, isPressed, _i, _b, row, o, blocks;
    var _c, _d, _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                path = "".concat(folder, "/agent-").concat(agent, ".jsonl");
                return [4 /*yield*/, $.fs.stat(path).catch(function () { return undefined; })];
            case 1:
                stat = _g.sent();
                at = (stat === null || stat === void 0 ? void 0 : stat.mtimeMs) || now;
                size = (_c = stat === null || stat === void 0 ? void 0 : stat.size) !== null && _c !== void 0 ? _c : 0;
                if (!(size > 0 && size < 2000000)) return [3 /*break*/, 3];
                return [4 /*yield*/, readOr($, path)];
            case 2:
                _a = _g.sent();
                return [3 /*break*/, 5];
            case 3: return [4 /*yield*/, runOn($, ['tail', '-c', '400000', path]).catch(function () { return undefined; })];
            case 4:
                _a = ((_e = (_d = (_g.sent())) === null || _d === void 0 ? void 0 : _d.stdout) !== null && _e !== void 0 ? _e : '');
                _g.label = 5;
            case 5:
                tail = (_a).split('\n');
                answer = '';
                isHandback = false;
                isPressed = isPressedAtEnd(tail.map(function (row) { return parsedOr(row, {}); }));
                for (_i = 0, _b = tail.reverse(); _i < _b.length; _i++) {
                    row = _b[_i];
                    o = parsedOr(row, {});
                    if (o.type !== 'assistant' || !Array.isArray((_f = o.message) === null || _f === void 0 ? void 0 : _f.content))
                        continue;
                    blocks = o.message.content;
                    isHandback = blocks.some(function (b) { return b.type === 'tool_use' && b.name === 'SubagentHandback'; });
                    answer = blocks.map(function (b) { var _a, _b; return (b.type === 'tool_use' && b.name === 'SubagentHandback' && typeof ((_a = b.input) === null || _a === void 0 ? void 0 : _a.message) === 'string' ? b.input.message : b.type === 'text' ? ((_b = b.text) !== null && _b !== void 0 ? _b : '') : ''); }).join('').trim();
                    // (the line Claude Code's press was answered with is no words of its own)
                    if (answer === PRESS_ANSWER)
                        answer = '';
                    if (answer)
                        break;
                }
                return [2 /*return*/, { at: at, answer: answer.slice(0, ANSWER_CHARS), isHandback: isHandback, isPressed: isPressed }];
        }
    });
}); };
// ---- A run that is over while its card is still at work ----
// A task pauses by ending its step, and Claude Code starts its next step when a command or a helper of its own ends, or when the
// person's answer or words reach it: its card stays at work meanwhile. A run is over for good only when nothing of its own runs
// and nothing on its card waits for the person, nor a command the person allowed (holdsCard), nor a try again after a passing
// network error (retryLater). Then its card ends: done when its result was received (handed in while Codopus
// was away, or its last words where Claude Code never pressed it for a hand-back, so took them as its result), and failed
// otherwise, saying it ended without its result. A helper's card ends done either way: its words went to its task
// A run only the list shows as over is given OVER_GRACE first, as Claude Code may be about to start its next step (a helper's
// result on its way to it); one not listed at all must have been quiet for UNHEARD_QUIET, its record saying it finished
var OVER_GRACE = 30000;
var UNHEARD_QUIET = 60000;
var overSince = new Map();
var lookOver = function ($_1, live_3, now_1) {
    var args_1 = [];
    for (var _i = 3; _i < arguments.length; _i++) {
        args_1[_i - 3] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, live_3, now_1], args_1, true), void 0, function ($, live, now, heard) {
        var chat, list, statusOf, isOver, isGone, gone, _a, gone_1, id, _loop_1, _b, _c, id, folder, _d, depth, endedNow, _loop_2, _e, _f, one, _g, endedNow_1, id;
        var _h, _j;
        if (heard === void 0) { heard = ''; }
        return __generator(this, function (_k) {
            switch (_k.label) {
                case 0: return [4 /*yield*/, read($, me)];
                case 1:
                    chat = (_k.sent()).id;
                    if (!dir || isOff)
                        return [2 /*return*/];
                    return [4 /*yield*/, read($, todos)];
                case 2:
                    list = _k.sent();
                    statusOf = function (one) { var _a; return (_a = live.find(function (agent) { return agent.id === one.id; })) === null || _a === void 0 ? void 0 : _a.status; };
                    isOver = function (one) { var _a; return one.status === 'working' && !one.chat && (one.id === heard || !turnEnding.has(one.id)) && !WORKING.includes(String(statusOf(one))) && statusOf(one) !== 'killed' && !ownsWork(list, one) && !needsPerson(one) && !waiting.some(function (p) { return p.agent === one.id; }) && !holdsCard(one.id) && !((_a = one.retry) === null || _a === void 0 ? void 0 : _a.at); };
                    isGone = function (one) {
                        var _a, _b;
                        return one.status === 'working' && !one.chat && !one.parentId && statusOf(one) === undefined && !runningKids(list, one.id).length && !((_a = one.bg) === null || _a === void 0 ? void 0 : _a.length) && !holdsCard(one.id) && !((_b = one.retry) === null || _b === void 0 ? void 0 : _b.at) && !waiting.some(function (p) { return p.agent === one.id; }) &&
                            now - movedAt(list, one) >= STUCK_AFTER && (Boolean(one.chatWas) || one.entries.some(function (entry) { return entry.kind === 'steer' && entry.isUnread && now - entry.at >= STUCK_AFTER; }));
                    };
                    gone = new Set(list.filter(isGone).map(function (one) { return one.id; }));
                    _a = 0, gone_1 = gone;
                    _k.label = 3;
                case 3:
                    if (!(_a < gone_1.length)) return [3 /*break*/, 6];
                    id = gone_1[_a];
                    return [4 /*yield*/, cutUnreachable($, id)];
                case 4:
                    _k.sent();
                    _k.label = 5;
                case 5:
                    _a++;
                    return [3 /*break*/, 3];
                case 6:
                    _loop_1 = function (id) {
                        if (!list.some(function (one) { return one.id === id && isOver(one); }))
                            overSince.delete(id);
                    };
                    for (_b = 0, _c = __spreadArray([], overSince.keys(), true); _b < _c.length; _b++) {
                        id = _c[_b];
                        _loop_1(id);
                    }
                    if (!chat) return [3 /*break*/, 8];
                    return [4 /*yield*/, agentsFolder($, chat)];
                case 7:
                    _d = _k.sent();
                    return [3 /*break*/, 9];
                case 8:
                    _d = '';
                    _k.label = 9;
                case 9:
                    folder = _d;
                    depth = function (one) { return (one.parentId ? 1 : 0); };
                    endedNow = [];
                    _loop_2 = function (one) {
                        var isListed, since, isHeard, _l, _m, _o, words, _p, isFailed, answer, isReceived, card;
                        var _q;
                        return __generator(this, function (_r) {
                            switch (_r.label) {
                                case 0:
                                    isListed = statusOf(one) !== undefined;
                                    if (one.id !== heard) {
                                        since = (_h = overSince.get(one.id)) !== null && _h !== void 0 ? _h : now;
                                        overSince.set(one.id, since);
                                        if (isListed ? now - since < OVER_GRACE : now - Math.max(one.startedAt, (_j = one.newAt) !== null && _j !== void 0 ? _j : 0) < UNHEARD_QUIET)
                                            return [2 /*return*/, "continue"];
                                    }
                                    isHeard = one.id === heard;
                                    _l = !isListed && !isHeard;
                                    if (!_l) return [3 /*break*/, 4];
                                    _m = parsedOr;
                                    if (!folder) return [3 /*break*/, 2];
                                    return [4 /*yield*/, readOr($, "".concat(folder, "/agent-").concat(one.id, ".meta.json"))];
                                case 1:
                                    _o = _r.sent();
                                    return [3 /*break*/, 3];
                                case 2:
                                    _o = '';
                                    _r.label = 3;
                                case 3:
                                    _l = _m.apply(void 0, [_o, {}]).finished !== true;
                                    _r.label = 4;
                                case 4:
                                    if (_l)
                                        return [2 /*return*/, "continue"];
                                    if (!(isListed || isHeard)) return [3 /*break*/, 6];
                                    _q = { answer: '', isHandback: false };
                                    return [4 /*yield*/, isUnpressed($, one.id)];
                                case 5:
                                    _p = (_q.isPressed = !(_r.sent()), _q.at = now, _q);
                                    return [3 /*break*/, 8];
                                case 6: return [4 /*yield*/, lastWordsOf($, folder, one.id, now)];
                                case 7:
                                    _p = _r.sent();
                                    _r.label = 8;
                                case 8:
                                    words = _p;
                                    isFailed = statusOf(one) === 'failed';
                                    answer = words.answer || one.answer;
                                    isReceived = !isFailed && (words.isHandback || (!words.isPressed && Boolean(answer.trim())));
                                    return [4 /*yield*/, changeTodos($, function (all) {
                                            return all.map(function (card) {
                                                if (card.id !== one.id || card.status !== 'working' || ownsWork(all, card) || needsPerson(card))
                                                    return card;
                                                endedNow.push(card.id);
                                                if (card.parentId)
                                                    return __assign(__assign(__assign({}, ended(card, isFailed ? 'failed' : 'done', Math.min(words.at, now))), { answer: answer }), (isFailed ? { why: WHY_ERROR } : {}));
                                                return isReceived ? __assign(__assign({}, ended(card, 'done', now)), { answer: answer, reportAt: now }) : __assign(__assign({}, ended(card, 'failed', now)), { answer: answer, why: isFailed ? WHY_ERROR : WHY_NO_RESULT });
                                            });
                                        })];
                                case 9:
                                    _r.sent();
                                    overSince.delete(one.id);
                                    return [4 /*yield*/, read($, todos)];
                                case 10:
                                    card = (_r.sent()).find(function (c) { return c.id === one.id; });
                                    if (card && !card.parentId && card.status === 'done' && card.answer.trim())
                                        $.clock.after(5, function () { return void saveReport($, card, card.answer).catch(function (err) { return log($, "report of ".concat(card.id, " not kept: ").concat(String(err))); }); });
                                    return [2 /*return*/];
                            }
                        });
                    };
                    _e = 0, _f = list.filter(function (one) { return isOver(one) && !gone.has(one.id); }).sort(function (a, b) { return depth(b) - depth(a); });
                    _k.label = 10;
                case 10:
                    if (!(_e < _f.length)) return [3 /*break*/, 13];
                    one = _f[_e];
                    return [5 /*yield**/, _loop_2(one)];
                case 11:
                    _k.sent();
                    _k.label = 12;
                case 12:
                    _e++;
                    return [3 /*break*/, 10];
                case 13:
                    if (!endedNow.length)
                        return [2 /*return*/];
                    _g = 0, endedNow_1 = endedNow;
                    _k.label = 14;
                case 14:
                    if (!(_g < endedNow_1.length)) return [3 /*break*/, 17];
                    id = endedNow_1[_g];
                    if (!(id !== heard)) return [3 /*break*/, 16];
                    return [4 /*yield*/, replyUnread($, id).catch(function (err) { return log($, "reply not passed on: ".concat(String(err))); })];
                case 15:
                    _k.sent();
                    _k.label = 16;
                case 16:
                    _g++;
                    return [3 /*break*/, 14];
                case 17: return [4 /*yield*/, log($, "runs that were over ended on their cards: ".concat(endedNow.join(', ')))];
                case 18:
                    _k.sent();
                    return [4 /*yield*/, lookEnds($)];
                case 19:
                    _k.sent();
                    redraw($);
                    return [2 /*return*/];
            }
        });
    });
};
// ---- A step stopped by a passing network error ----
var RETRY_MOST = 3;
var RETRY_SPAN = 30 * 60000;
var RETRY_AFTER = [20000, 60000, 180000];
// The error a step stopped on, in a few words, when it is one that passes: from the turn's own last words, else the last line of
// the task's record, where Claude Code writes the error as an answer of its own
var passingError = function ($, id, said) { return __awaiter(_this, void 0, void 0, function () {
    var isPassing, short, chat, rows, _a, _b, _c, last, text;
    var _d, _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                isPassing = function (text) { return /^API Error\b/.test(text.trim()) && PASSING_ERROR.test(text) && !NOT_PASSING.test(text); };
                short = function (text) { return cut(oneLine(text.trim().replace(/^API Error:?\s*/, '')), 100); };
                if (isPassing(said))
                    return [2 /*return*/, short(said)];
                return [4 /*yield*/, read($, me)];
            case 1:
                chat = (_g.sent()).id;
                if (!chat || !dir)
                    return [2 /*return*/, ''];
                _a = fileEnd;
                _b = [$];
                _c = "".concat;
                return [4 /*yield*/, agentsFolder($, chat)];
            case 2: return [4 /*yield*/, _a.apply(void 0, _b.concat([_c.apply("", [_g.sent(), "/agent-"]).concat(id, ".jsonl"), 64000])).catch(function () { return ''; })];
            case 3:
                rows = (_g.sent()).trim().split('\n');
                last = parsedOr((_d = rows.at(-1)) !== null && _d !== void 0 ? _d : '', {});
                if (last.type !== 'assistant' || !last.isApiErrorMessage)
                    return [2 /*return*/, ''];
                text = (Array.isArray((_e = last.message) === null || _e === void 0 ? void 0 : _e.content) ? last.message.content : []).map(function (b) { var _a; return (b.type === 'text' ? ((_a = b.text) !== null && _a !== void 0 ? _a : '') : ''); }).join(' ');
                return [2 /*return*/, isPassing("".concat(text, " ").concat((_f = last.apiError) !== null && _f !== void 0 ? _f : '')) ? short(text) : ''];
        }
    });
}); };
// Due again: true when a try is set for it, its card kept at work meanwhile
var retryLater = function ($, id, why) { return __awaiter(_this, void 0, void 0, function () {
    var now, isDue;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, nowOf($)];
            case 1:
                now = _a.sent();
                isDue = false;
                return [4 /*yield*/, changeTodos($, function (list) {
                        return ((isDue = false), list).map(function (one) {
                            var _a, _b, _c;
                            if (one.id !== id || one.status !== 'working' || isHeld(one))
                                return one;
                            var tries = ((_b = (_a = one.retry) === null || _a === void 0 ? void 0 : _a.tries) !== null && _b !== void 0 ? _b : []).filter(function (at) { return now - at < RETRY_SPAN; });
                            if (tries.length >= RETRY_MOST)
                                return one;
                            isDue = true;
                            return __assign(__assign({}, one), { retry: { tries: __spreadArray(__spreadArray([], tries, true), [now], false), at: now + ((_c = RETRY_AFTER[tries.length]) !== null && _c !== void 0 ? _c : 180000), why: why } });
                        });
                    })];
            case 2:
                _a.sent();
                if (!isDue)
                    return [2 /*return*/, false];
                return [4 /*yield*/, log($, "work ".concat(id, " stopped on a passing network error (").concat(why, "): tried again by itself"))];
            case 3:
                _a.sent();
                return [4 /*yield*/, followRetry($, id)];
            case 4:
                _a.sent();
                return [2 /*return*/, true];
        }
    });
}); };
// Each try due is set once by this load; a reload's load sets those it finds again (followRetries)
var retrySet = new Set();
var followRetry = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var due, _a, _b, _c, _d, _e, _f;
    var _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0: return [4 /*yield*/, read($, todos)];
            case 1:
                due = (_h = (_g = (_j.sent()).find(function (one) { return one.id === id; })) === null || _g === void 0 ? void 0 : _g.retry) === null || _h === void 0 ? void 0 : _h.at;
                if (due === undefined || retrySet.has("".concat(id, ":").concat(due)))
                    return [2 /*return*/];
                retrySet.add("".concat(id, ":").concat(due));
                _b = (_a = $.clock).after;
                _d = (_c = Math).max;
                _e = [0];
                _f = due;
                return [4 /*yield*/, nowOf($)];
            case 2:
                _b.apply(_a, [_d.apply(_c, _e.concat([_f - (_j.sent())])), function () { return void sendRetry($, id, due).catch(function (err) { return log($, "work ".concat(id, " not tried again: ").concat(String(err))); }); }]);
                return [2 /*return*/];
        }
    });
}); };
var followRetries = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _i, _a, one;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                _i = 0;
                return [4 /*yield*/, read($, todos)];
            case 1:
                _a = _c.sent();
                _c.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 5];
                one = _a[_i];
                if (!(((_b = one.retry) === null || _b === void 0 ? void 0 : _b.at) !== undefined && one.status === 'working')) return [3 /*break*/, 4];
                return [4 /*yield*/, followRetry($, one.id)];
            case 3:
                _c.sent();
                _c.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5: return [2 /*return*/];
        }
    });
}); };
var sendRetry = function ($, id, due) { return __awaiter(_this, void 0, void 0, function () {
    var isStill, why, r, now;
    var _this = this;
    var _a, _b, _c, _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                isStill = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, read($, todos)];
                        case 1: return [2 /*return*/, (_a.sent()).some(function (one) { var _a; return one.id === id && one.status === 'working' && ((_a = one.retry) === null || _a === void 0 ? void 0 : _a.at) === due; })];
                    }
                }); }); };
                return [4 /*yield*/, read($, todos)];
            case 1:
                why = (_c = (_b = (_a = (_e.sent()).find(function (one) { return one.id === id; })) === null || _a === void 0 ? void 0 : _a.retry) === null || _b === void 0 ? void 0 : _b.why) !== null && _c !== void 0 ? _c : 'a passing error';
                return [4 /*yield*/, isStill()];
            case 2:
                if (!(_e.sent()))
                    return [2 /*return*/];
                return [4 /*yield*/, sendOwn($, { to: { agentId: id }, text: RETRY_TEXT(why) }, isStill).catch(function (err) { return ({ isDelivered: false, reason: String(err) }); })];
            case 3:
                r = _e.sent();
                return [4 /*yield*/, nowOf($)];
            case 4:
                now = _e.sent();
                return [4 /*yield*/, changeTodos($, function (list) {
                        return list.map(function (one) {
                            var _a;
                            if (one.id !== id || ((_a = one.retry) === null || _a === void 0 ? void 0 : _a.at) !== due)
                                return one;
                            var kept = __assign(__assign({}, one), { retry: { tries: one.retry.tries } });
                            // (one that could not be started again ends as the error left it)
                            return r.isDelivered || one.status !== 'working' ? kept : __assign(__assign({}, ended(kept, 'failed', now)), { why: WHY_ERROR });
                        });
                    })];
            case 5:
                _e.sent();
                return [4 /*yield*/, log($, r.isDelivered ? "work ".concat(id, " started again after a passing network error") : "work ".concat(id, " not started again after a passing network error: ").concat((_d = r.reason) !== null && _d !== void 0 ? _d : 'not sent'))];
            case 6:
                _e.sent();
                if (!!r.isDelivered) return [3 /*break*/, 8];
                return [4 /*yield*/, lookEnds($)];
            case 7:
                _e.sent();
                _e.label = 8;
            case 8:
                redraw($);
                return [2 /*return*/];
        }
    });
}); };
// Changes the to-do a piece of work belongs to; work the mod never saw start is looked up first, and a helper of unknown work changes nothing
// (`isOwn`: a helper's own card where it has one, as for its to-dos, which are never the task's above it)
var change = function ($_1, agentId_1, fn_1) {
    var args_1 = [];
    for (var _i = 3; _i < arguments.length; _i++) {
        args_1[_i - 3] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, agentId_1, fn_1], args_1, true), void 0, function ($, agentId, fn, isOwn) {
        var now;
        if (isOwn === void 0) { isOwn = false; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, nowOf($)];
                case 1:
                    now = _a.sent();
                    return [4 /*yield*/, read($, todos)];
                case 2:
                    if (!!(_a.sent()).some(function (one) { return one.id === agentId; })) return [3 /*break*/, 4];
                    return [4 /*yield*/, sync($)];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4: return [4 /*yield*/, changeTodos($, function (list) {
                        var id = isOwn && list.some(function (one) { return one.id === agentId; }) ? agentId : topOf(list, agentId);
                        return list.map(function (one) { return (one.id === id ? fn(one, now) : one); });
                    })
                    // Work that was running before the panel had ever opened brings it up with its first line
                ];
                case 5:
                    _a.sent();
                    // Work that was running before the panel had ever opened brings it up with its first line
                    return [4 /*yield*/, openList($)];
                case 6:
                    // Work that was running before the panel had ever opened brings it up with its first line
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
};
// The person dismisses the card of a task that has ended, whatever it still asks (18 Nov: "Either way, I should have the ability to
// just close it"): it goes under Done and stays there, kept on the card so a reload keeps it too, and comes back up only when
// the task works again (resumed). Its result stays in Results, where its open questions are still answered
var isDismissed = function (one) { return one.status !== 'working' && Boolean(one.closedAt); };
// The cards pressed Dismiss on whose write has not landed: drawn dismissed from the press itself (asPressed), so a drawing the app
// asks for between the press and the write, which the panel then keeps while the person uses it, never shows it at the top (18 Nov,
// the person: "when I click this, the message should go below the finished")
var dismissedNow = new Map();
var dismiss = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var at, card, _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, nowOf($)
                // (a second press on a card already marked, as a double click or a press on a drawing from before, changes nothing)
                // (from the list in memory: the press marks the card before any trip to the engine)
            ];
            case 1:
                at = _b.sent();
                if (!(cardsKept !== null && cardsKept !== void 0)) return [3 /*break*/, 2];
                _a = cardsKept;
                return [3 /*break*/, 4];
            case 2: return [4 /*yield*/, read($, todos)];
            case 3:
                _a = (_b.sent());
                _b.label = 4;
            case 4:
                card = (_a).find(function (one) { return one.id === id; });
                if (!card || card.status === 'working' || card.closedAt || dismissedNow.has(id))
                    return [2 /*return*/];
                dismissedNow.set(id, at);
                doneMoments.set(id, { pressedAt: at, shownAt: 0 });
                redraw($);
                // Its moment never drawn, as in a panel closed meanwhile, it is drawn again under Done
                $.clock.after(DONE_UNSEEN + 20, function () { return void (drawAgain($), update($, tick, function (n) { return n + 1; })); });
                // (dismissed, it is done with: a question of its own on the card goes with it, and it is drawn at once, before it is kept)
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (one.id === id && one.status !== 'working' && !one.closedAt ? __assign(__assign({}, one), { closedAt: at, ask: undefined }) : one); }); }).finally(function () { return dismissedNow.delete(id); })];
            case 5:
                // (dismissed, it is done with: a question of its own on the card goes with it, and it is drawn at once, before it is kept)
                _b.sent();
                redraw($);
                // What its task built is never lost with it: where its branch is, looked at in the background, pushed when only here (keep.tsx)
                void placeWork($, id).catch(function (err) { return log($, "where the work of ".concat(id, " is not looked at: ").concat(String(err))); });
                return [4 /*yield*/, saveFinished($).catch(function (err) { return log($, "finished work not kept: ".concat(String(err))); })];
            case 6:
                _b.sent();
                return [2 /*return*/];
        }
    });
}); };
// The panel's first drawing made that shows a card marked done begins its moment: its two seconds, the happy octopus and the sound
// start together, as the person sees it, and it is drawn again under Done once they are over
var beginDoneMoment = function ($, one, at) {
    var moment = doneMoments.get(one.id);
    if (!moment || moment.shownAt || !isDoneMoment(one, at))
        return;
    moment.shownAt = at;
    $.clock.after(LINGER + 20, function () { return void (drawAgain($), update($, tick, function (n) { return n + 1; })); });
    void playDone($);
    // (how long the person waited for it, so a slow panel shows in the log)
    void log($, "marked done: drawn green ".concat(at - moment.pressedAt, " ms after the press"));
};
// Writes a line into a piece of work's own chat, which it reads at its next step
var tell = function ($, id, text) {
    return $.session.append({ message: { type: 'user', content: [{ type: 'text', text: text }] }, agentId: id }).catch(function (err) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, log($, "work ".concat(id, " not told: ").concat(String(err)))];
            case 1: return [2 /*return*/, void (_a.sent())];
        }
    }); }); });
};
// The cards whose Stop was pressed and whose stop has not landed: their Stop says Stopping from the press itself, in the press's own
// drawing. The stop waited on Claude Code's own stop of the task, its helpers and its commands, one after another, before the
// card moved at all, so a press on Stop showed nothing for seconds under load (6 Dec)
var stoppingCards = new Set();
var stopPressed = function ($, id) {
    if (stoppingCards.has(id))
        return;
    stoppingCards.add(id);
    presses += 1;
    drawAgain($);
    void stop($, id)
        .catch(function (err) { return log($, "task ".concat(id, " not stopped: ").concat(String(err))); })
        .finally(function () { return (stoppingCards.delete(id), drawAgain($)); });
};
var stop = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var r, before, card, isYours, under, _i, _a, b, _loop_3, at, now;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0: return [4 /*yield*/, read($, todos)];
            case 1:
                if ((_b.sent()).some(function (one) { return one.id === id && one.status === 'working'; }))
                    pressed.add(id);
                return [4 /*yield*/, $.tool.call({ tool: 'TaskStop', task_id: id }).catch(function (err) { return ({ deny: String(err) }); })];
            case 2:
                r = _b.sent();
                if (r.deny)
                    return [2 /*return*/, (pressed.delete(id), log($, "work ".concat(id, " not stopped: ").concat(r.deny)))];
                stoppedHere.add(id);
                return [4 /*yield*/, read($, todos)];
            case 3:
                before = _b.sent();
                card = before.find(function (one) { return one.id === id; });
                isYours = Boolean(card && card.status === 'working');
                under = __spreadArray([card], underOf(before, id), true).filter(function (one) { return Boolean(one); });
                return [4 /*yield*/, stopHelpers($, id)];
            case 4:
                _b.sent();
                if (!isYours) return [3 /*break*/, 8];
                _i = 0, _a = under.flatMap(function (one) { var _a; return (_a = one.bg) !== null && _a !== void 0 ? _a : []; });
                _b.label = 5;
            case 5:
                if (!(_i < _a.length)) return [3 /*break*/, 8];
                b = _a[_i];
                return [4 /*yield*/, $.tool.call({ tool: 'TaskStop', task_id: b.id }).catch(function () { return undefined; })
                    // Answers that were on their way to it before the stop are dropped: none wakes it
                ];
            case 6:
                _b.sent();
                _b.label = 7;
            case 7:
                _i++;
                return [3 /*break*/, 5];
            case 8:
                // Answers that were on their way to it before the stop are dropped: none wakes it
                if (isYours) {
                    _loop_3 = function (at) {
                        if (under.some(function (one) { var _a; return one.id === ((_a = wakes[at]) === null || _a === void 0 ? void 0 : _a.target); }))
                            wakes.splice(at, 1);
                    };
                    for (at = wakes.length - 1; at >= 0; at -= 1) {
                        _loop_3(at);
                    }
                }
                return [4 /*yield*/, nowOf($)];
            case 9:
                now = _b.sent();
                return [4 /*yield*/, changeTodos($, function (list) {
                        return list.map(function (one) {
                            return one.id === id && one.status === 'working'
                                ? __assign(__assign({}, ended(one, stoppedAs(one), now)), (isYours ? { byYou: { at: now }, ask: undefined } : {})) : isYours && one.id !== id && under.some(function (kid) { return kid.id === one.id; }) && one.status !== 'done'
                                ? // Its helpers, stopped with it, are held with it
                                 __assign(__assign({}, (one.status === 'working' ? ended(one, 'stopped', now) : one)), { byYou: { at: now } }) : one;
                        });
                    })
                    // A helper stopped so: the work above it is told in its own chat; the chat is told as the engine's notice of the stop comes
                ];
            case 10:
                _b.sent();
                if (!(isYours && (card === null || card === void 0 ? void 0 : card.parentId) && card.parentId !== HELPER)) return [3 /*break*/, 12];
                return [4 /*yield*/, tell($, card.parentId, named(STOPPED_BY_YOU(titleOf(card), id)))];
            case 11:
                _b.sent();
                _b.label = 12;
            case 12: return [4 /*yield*/, lookEnds($)];
            case 13:
                _b.sent();
                return [4 /*yield*/, saveKeep($).catch(function (err) { return log($, "work at work not kept: ".concat(String(err))); })];
            case 14:
                _b.sent();
                return [2 /*return*/];
        }
    });
}); };
// Start again on a stopped or failed card lifts the hold and messages the task (a helper's: the task above it), nothing in the chat
var startAgain = function ($, id) {
    var run = startAgainNow($, id);
    answersOnWay.add(run);
    void run.finally(function () { return answersOnWay.delete(run); }).catch(function () { return undefined; });
    return run;
};
var startAgainNow = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var list, _a, one, above, why, to, text;
    var _this = this;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                if (!(cardsKept !== null && cardsKept !== void 0)) return [3 /*break*/, 1];
                _a = cardsKept;
                return [3 /*break*/, 3];
            case 1: return [4 /*yield*/, read($, todos)];
            case 2:
                _a = (_c.sent());
                _c.label = 3;
            case 3:
                list = _a;
                one = list.find(function (todo) { return todo.id === id; });
                if (!one || !((one.status === 'stopped' && one.byYou) || one.status === 'failed'))
                    return [2 /*return*/];
                pressedLine($, id, 'Start again');
                above = one.parentId && one.parentId !== HELPER ? list.find(function (todo) { return todo.id === one.parentId; }) : undefined;
                why = againWhy(one.status === 'failed', one.why);
                return [4 /*yield*/, changeTodos($, function (all) { return all.map(function (todo) { return ((todo.id === id || todo.id === (above === null || above === void 0 ? void 0 : above.id)) && todo.byYou ? __assign(__assign({}, todo), { byYou: __assign(__assign({}, todo.byYou), { isLifted: true }) }) : todo); }); })];
            case 4:
                _c.sent();
                to = (_b = above === null || above === void 0 ? void 0 : above.id) !== null && _b !== void 0 ? _b : id;
                stoppedHere.delete(to);
                text = named(START_AGAIN_TOLD(why, above ? { title: titleOf(one), id: id } : undefined));
                return [4 /*yield*/, read($, todos)];
            case 5:
                if (!(_c.sent()).some(function (todo) { return todo.id === to && todo.status === 'working'; })) return [3 /*break*/, 7];
                return [4 /*yield*/, tell($, to, text)];
            case 6: return [2 /*return*/, void (_c.sent())
                // (where Claude Code can't start its run again, a fresh task carries it on from what it left, as Carry on does: never the chat)
            ];
            case 7:
                // (where Claude Code can't start its run again, a fresh task carries it on from what it left, as Carry on does: never the chat)
                wakes.push({ target: to, text: text, answers: [], orElse: function () { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0:
                                _a = carryFresh;
                                _b = [$, above !== null && above !== void 0 ? above : one, ''];
                                return [4 /*yield*/, read($, me)];
                            case 1: return [2 /*return*/, _a.apply(void 0, _b.concat([(_c.sent()).id]))];
                        }
                    }); }); } });
                return [4 /*yield*/, isInHook($)];
            case 8:
                if (!_c.sent()) return [3 /*break*/, 10];
                return [4 /*yield*/, sendWakes($)];
            case 9:
                _c.sent();
                _c.label = 10;
            case 10: return [2 /*return*/];
        }
    });
}); };
// Moves running work to another model: its card names it at once, each step it sends from now on goes to it, and the work is
// told in its own chat, where the panel shows the change as a line of its own
var choose = function ($, id, model) { return __awaiter(_this, void 0, void 0, function () {
    var one, _a, _b, _c, _d;
    var _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0: return [4 /*yield*/, update($, view, function (v) { return (__assign(__assign({}, v), { picking: '' })); })];
            case 1:
                _g.sent();
                return [4 /*yield*/, read($, todos)];
            case 2:
                one = (_g.sent()).find(function (todo) { return todo.id === id; });
                if (!one || one.status !== 'working' || modelName((_f = (_e = one.chosen) !== null && _e !== void 0 ? _e : one.model) !== null && _f !== void 0 ? _f : '') === modelName(model))
                    return [2 /*return*/];
                return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (todo) { return (todo.id === id ? __assign(__assign({}, todo), { model: model, chosen: model }) : todo); }); })];
            case 3:
                _g.sent();
                _a = tell;
                _b = [$, id];
                _c = movedTo;
                _d = [modelName(model)];
                return [4 /*yield*/, nowOf($)];
            case 4: return [4 /*yield*/, _a.apply(void 0, _b.concat([_c.apply(void 0, _d.concat([_g.sent()]))]))];
            case 5:
                _g.sent();
                return [2 /*return*/];
        }
    });
}); };
var PANEL_EVERY = 2000;
// The choice this chat last followed, as its time and whether it was open; a new load follows it afresh
var panelSeen = '';
var seenOf = function (one) { return "".concat(one.at, ":").concat(one.isOpen); };
var readPanel = function ($) {
    return readOr($, "".concat(dir, "/panel.json"))
        .then(function (text) { return (text ? JSON.parse(text) : undefined); })
        .then(function (one) { return (typeof (one === null || one === void 0 ? void 0 : one.isOpen) === 'boolean' && typeof one.at === 'number' ? one : undefined); })
        .catch(function () { return undefined; });
};
var choosePanel = function ($, isOpen) { return __awaiter(_this, void 0, void 0, function () {
    var at, _a, _b, _c, chat;
    var _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                _b = (_a = Math).max;
                return [4 /*yield*/, $.clock.now()];
            case 1:
                _c = [_f.sent()];
                return [4 /*yield*/, readPanel($)];
            case 2:
                at = _b.apply(_a, _c.concat([((_e = (_d = (_f.sent())) === null || _d === void 0 ? void 0 : _d.at) !== null && _e !== void 0 ? _e : 0) + 1]));
                panelSeen = seenOf({ isOpen: isOpen, at: at });
                return [4 /*yield*/, read($, me)];
            case 3:
                chat = (_f.sent()).id;
                return [4 /*yield*/, $.fs.write("".concat(dir, "/panel.json"), JSON.stringify(__assign({ isOpen: isOpen, at: at }, (chat && { chat: chat })))).catch(function (err) { return log($, "panel choice not kept: ".concat(String(err))); })];
            case 4:
                _f.sent();
                return [2 /*return*/];
        }
    });
}); };
// Brings this chat's panel in line with the last choice, once per choice. A pane opened where nothing draws it yet stays open and
// is drawn once a screen that can attaches; an open the engine refused is tried again at the next look
var followPanel = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, choice, isOpen, opened_1, here, where;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                ranFrom = runFrom();
                _a.label = 1;
            case 1:
                _a.trys.push([1, , 12, 13]);
                if (!dir)
                    return [2 /*return*/, undefined];
                return [4 /*yield*/, readPanel($)];
            case 2:
                choice = _a.sent();
                if (!choice || seenOf(choice) === panelSeen)
                    return [2 /*return*/, choice];
                return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
            case 3:
                isOpen = (_a.sent()).some(function (pane) { return pane.id === LIST; });
                if (!(choice.isOpen && !isOpen)) return [3 /*break*/, 7];
                return [4 /*yield*/, $.ui.open({ id: LIST, title: LIST_TITLE, rows: PANEL_ROWS }).catch(function (err) { return (log($, "panel not opened with the others: ".concat(String(err))), undefined); })];
            case 4:
                opened_1 = _a.sent();
                if (!opened_1)
                    return [2 /*return*/, choice];
                return [4 /*yield*/, update($, me, function (one) { return (__assign(__assign({}, one), { isListOpened: true })); })];
            case 5:
                _a.sent();
                return [4 /*yield*/, update($, paneShown, function () { return true; })
                    // The bar above the prompt offers Close panel now
                ];
            case 6:
                _a.sent();
                // The bar above the prompt offers Close panel now
                drawAgain($);
                _a.label = 7;
            case 7:
                if (!(!choice.isOpen && isOpen)) return [3 /*break*/, 11];
                return [4 /*yield*/, read($, me)];
            case 8:
                here = (_a.sent()).id;
                where = choice.chat === here ? 'in this chat' : choice.chat ? "in chat ".concat(choice.chat) : 'in another chat';
                return [4 /*yield*/, log($, "panel closed in chat ".concat(here || 'unknown', " to follow its close ").concat(where, " at ").concat(new Date(choice.at).toISOString()))];
            case 9:
                _a.sent();
                return [4 /*yield*/, $.ui.close({ id: LIST }).catch(function () { return undefined; })];
            case 10:
                _a.sent();
                drawAgain($);
                _a.label = 11;
            case 11:
                panelSeen = seenOf(choice);
                return [2 /*return*/, choice];
            case 12:
                runTo('followPanel', ranFrom);
                return [7 /*endfinally*/];
            case 13: return [2 /*return*/];
        }
    });
}); };
// The panel asked for by the person, with /codopus or Open panel above the prompt: where it can be drawn, it is open in every chat from now on
// (opened first, and what it keeps written beside it: two trips to Claude's engine came before the panel opened)
var showPanel = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var opened;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, Promise.all([$.ui.open({ id: LIST, title: LIST_TITLE, rows: PANEL_ROWS }), update($, me, function (one) { return (__assign(__assign({}, one), { isListOpened: true })); }), update($, paneShown, function () { return true; })])];
            case 1:
                opened = (_a.sent())[0];
                if (!opened.isPlaced) return [3 /*break*/, 3];
                return [4 /*yield*/, choosePanel($, true)
                    // so the bar above the prompt offers Close panel
                ];
            case 2:
                _a.sent();
                _a.label = 3;
            case 3:
                // so the bar above the prompt offers Close panel
                drawAgain($);
                return [2 /*return*/, opened];
        }
    });
}); };
// Closed by the person's Close panel above the prompt: as their own close, in every chat until asked for again
var hidePanel = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _a, _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0: return [4 /*yield*/, choosePanel($, false)];
            case 1:
                _d.sent();
                _a = log;
                _b = [$];
                _c = "panel closed in chat ".concat;
                return [4 /*yield*/, read($, me)];
            case 2: return [4 /*yield*/, _a.apply(void 0, _b.concat([_c.apply("panel closed in chat ", [(_d.sent()).id || 'unknown', " by the person's Close panel above the prompt (every chat follows it)"])]))];
            case 3:
                _d.sent();
                return [4 /*yield*/, $.ui.close({ id: LIST })];
            case 4:
                _d.sent();
                drawAgain($);
                return [2 /*return*/];
        }
    });
}); };
// The panel opens by itself with a chat's first piece of work; closed, it stays closed until asked for
var openList = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var choice;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, read($, me)];
            case 1:
                if ((_a.sent()).isListOpened)
                    return [2 /*return*/];
                return [4 /*yield*/, readPanel($)];
            case 2:
                choice = _a.sent();
                if (choice && !choice.isOpen)
                    return [2 /*return*/];
                if (!!choice) return [3 /*break*/, 4];
                return [4 /*yield*/, choosePanel($, true)];
            case 3:
                _a.sent();
                _a.label = 4;
            case 4: return [4 /*yield*/, update($, me, function (one) { return (__assign(__assign({}, one), { isListOpened: true })); })];
            case 5:
                _a.sent();
                return [4 /*yield*/, update($, paneShown, function () { return true; })];
            case 6:
                _a.sent();
                return [4 /*yield*/, $.ui.open({ id: LIST, title: LIST_TITLE, rows: PANEL_ROWS }).catch(function (err) { return log($, "panel not opened: ".concat(String(err))); })];
            case 7:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
// Keeps the list true while work runs: the engine's list, and the minutes
// Work that has ended, kept on disk for good, one file per chat (finished/<chat id>.json): the Done list survives a
// reload and a restart of the app. Its chat is the engine's own record of the work, read again when it is opened
var finishedPath = function (chatId) { return "".concat(dir, "/finished/").concat(chatId, ".json"); };
var finishedSaved = '';
var saveFinished = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var id, all, ended, sign, old, _a, _b, kept;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, read($, me)
                // Its helpers are kept with it, so its Details still lists them after a reload
            ];
            case 1:
                id = (_c.sent()).id;
                return [4 /*yield*/, read($, todos)];
            case 2:
                all = _c.sent();
                ended = all.filter(function (one) { return one.status !== 'working' && (!one.parentId || all.some(function (top) { return top.id === topOf(all, one.id) && !top.parentId && top.status !== 'working'; })); });
                sign = ended.map(function (one) { var _a, _b, _c; return [one.id, one.status, one.endedAt, one.items.length, one.entries.length, one.answer.length, one.tokens, one.title, one.byYou ? "".concat(one.byYou.at).concat(one.byYou.isLifted ? 'l' : '') : '', (_a = one.closedAt) !== null && _a !== void 0 ? _a : '', (_c = (_b = one.place) === null || _b === void 0 ? void 0 : _b.at) !== null && _c !== void 0 ? _c : ''].join(':'); }).join(',');
                if (!id || !dir || !ended.length || sign === finishedSaved)
                    return [2 /*return*/];
                _b = (_a = JSON).parse;
                return [4 /*yield*/, readOr($, finishedPath(id))];
            case 3:
                old = _b.apply(_a, [(_c.sent()) || '[]']);
                kept = capped(__spreadArray(__spreadArray([], old.filter(function (one) { return !ended.some(function (card) { return card.id === one.id; }); }), true), ended, true).sort(function (a, b) { return a.endedAt - b.endedAt; }));
                return [4 /*yield*/, $.fs.write("".concat(dir, "/finished/").concat(id, ".json"), JSON.stringify(kept))];
            case 4:
                _c.sent();
                finishedSaved = sign;
                return [2 /*return*/];
        }
    });
}); };
// Work that ended before the mod kept it (before a rename, or before this list was kept) is read back from the app's own record
// of this chat's agents: its times, model, size, its to-dos and its last line about itself, from its saved transcript. Only work
// the chat's own thread started; what the person's words were for it is not recovered
var isBare = function (card) { return card.status !== 'working' && card.endedAt === card.startedAt && !card.model; };
var recoverEnded = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var id, list, live, metas, _loop_4, _i, _a, chatWas, fresh, found, _loop_5, _b, fresh_1, _c, agentId, meta, folder, chatWas;
    var _this = this;
    var _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v;
    return __generator(this, function (_w) {
        switch (_w.label) {
            case 0: return [4 /*yield*/, read($, me)];
            case 1:
                id = (_w.sent()).id;
                return [4 /*yield*/, read($, todos)];
            case 2:
                list = _w.sent();
                if (!id)
                    return [2 /*return*/];
                return [4 /*yield*/, $.agent.list().catch(function () { return []; })];
            case 3:
                live = _w.sent();
                metas = [];
                _loop_4 = function (chatWas) {
                    var folder, ids, _x, _y, _z;
                    return __generator(this, function (_0) {
                        switch (_0.label) {
                            case 0: return [4 /*yield*/, agentsFolder($, chatWas || id)];
                            case 1:
                                folder = _0.sent();
                                return [4 /*yield*/, $.fs.list(folder).catch(function () { return []; })];
                            case 2:
                                ids = (_0.sent()).map(function (entry) { var _a, _b; return (_b = (_a = /^agent-(\w+)\.meta\.json$/.exec(entry.name)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : ''; }).filter(function (one) { return one && !metas.some(function (m) { return m.one === one; }); });
                                _y = (_x = metas.push).apply;
                                _z = [metas];
                                return [4 /*yield*/, Promise.all(ids.map(function (one) { return __awaiter(_this, void 0, void 0, function () {
                                        var _a, _b;
                                        var _c;
                                        var _d, _e;
                                        return __generator(this, function (_f) {
                                            switch (_f.label) {
                                                case 0:
                                                    _c = {
                                                        one: one,
                                                        folder: folder,
                                                        chatWas: chatWas
                                                    };
                                                    _b = (_a = JSON).parse;
                                                    return [4 /*yield*/, readOr($, "".concat(folder, "/agent-").concat(one, ".meta.json"))];
                                                case 1:
                                                    _c.meta = _b.apply(_a, [(_f.sent()) || '{}']);
                                                    return [4 /*yield*/, $.fs.stat("".concat(folder, "/agent-").concat(one, ".jsonl")).catch(function () { return undefined; })];
                                                case 2: return [2 /*return*/, (_c.at = (_e = (_d = (_f.sent())) === null || _d === void 0 ? void 0 : _d.mtimeMs) !== null && _e !== void 0 ? _e : 0,
                                                        _c)];
                                            }
                                        });
                                    }); }))];
                            case 3:
                                _y.apply(_x, _z.concat([(_0.sent())]));
                                return [2 /*return*/];
                        }
                    });
                };
                _i = 0, _a = chatFrom ? ['', chatFrom] : [''];
                _w.label = 4;
            case 4:
                if (!(_i < _a.length)) return [3 /*break*/, 7];
                chatWas = _a[_i];
                return [5 /*yield**/, _loop_4(chatWas)];
            case 5:
                _w.sent();
                _w.label = 6;
            case 6:
                _i++;
                return [3 /*break*/, 4];
            case 7:
                fresh = metas
                    .filter(function (_a) {
                    var meta = _a.meta;
                    return meta.spawnDepth === 1;
                })
                    .sort(function (a, b) { return b.at - a.at; })
                    .slice(0, KEPT)
                    .filter(function (_a) {
                    var one = _a.one;
                    return !list.some(function (card) { return card.id === one && !isBare(card); }) && !live.some(function (agent) { return agent.id === one && WORKING.includes(agent.status); });
                });
                if (!fresh.length)
                    return [2 /*return*/];
                during('read back ended work');
                found = [];
                _loop_5 = function (agentId, meta, folder, chatWas) {
                    var mtime, path, text, _1, _2, engine, one, first, last, model, tokens, items, entries, _loop_6, _3, _4, row, status_1, err_1;
                    return __generator(this, function (_5) {
                        switch (_5.label) {
                            case 0:
                                _5.trys.push([0, 10, , 12]);
                                return [4 /*yield*/, $.fs.stat("".concat(folder, "/agent-").concat(agentId, ".jsonl")).catch(function () { return undefined; })];
                            case 1:
                                mtime = (_e = (_d = (_5.sent())) === null || _d === void 0 ? void 0 : _d.mtimeMs) !== null && _e !== void 0 ? _e : 0;
                                path = "".concat(folder, "/agent-").concat(agentId, ".jsonl");
                                return [4 /*yield*/, readOr($, path)];
                            case 2:
                                _1 = (_5.sent());
                                if (_1) return [3 /*break*/, 5];
                                return [4 /*yield*/, runOn($, ['head', '-n', '1', path]).catch(function () { return undefined; })];
                            case 3:
                                _2 = [
                                    (_g = (_f = (_5.sent())) === null || _f === void 0 ? void 0 : _f.stdout) !== null && _g !== void 0 ? _g : ''
                                ];
                                return [4 /*yield*/, runOn($, ['tail', '-c', '3000000', path]).catch(function () { return undefined; })];
                            case 4:
                                _1 = _2.concat([
                                    ((_j = (_h = (_5.sent())) === null || _h === void 0 ? void 0 : _h.stdout) !== null && _j !== void 0 ? _j : '').split('\n').slice(1).join('\n')
                                ]).join('\n');
                                _5.label = 5;
                            case 5:
                                text = _1;
                                engine = live.find(function (agent) { return agent.id === agentId; });
                                one = { id: agentId, description: (_k = meta.description) !== null && _k !== void 0 ? _k : '', type: (_l = meta.agentType) !== null && _l !== void 0 ? _l : '', status: (_m = engine === null || engine === void 0 ? void 0 : engine.status) !== null && _m !== void 0 ? _m : (meta.finished ? 'completed' : 'killed') };
                                first = 0;
                                last = 0;
                                model = '';
                                tokens = 0;
                                items = [];
                                entries = [];
                                _loop_6 = function (row) {
                                    var o, at, u, _loop_7, _6, _7, block;
                                    return __generator(this, function (_8) {
                                        switch (_8.label) {
                                            case 0: return [4 /*yield*/, breathe($)];
                                            case 1:
                                                _8.sent();
                                                o = (function () {
                                                    try {
                                                        return JSON.parse(row);
                                                    }
                                                    catch (_a) {
                                                        return undefined;
                                                    }
                                                })();
                                                at = (o === null || o === void 0 ? void 0 : o.timestamp) ? Date.parse(o.timestamp) : 0;
                                                if (!o || !at)
                                                    return [2 /*return*/, "continue"];
                                                first || (first = at);
                                                last = at;
                                                if (o.type !== 'assistant')
                                                    return [2 /*return*/, "continue"];
                                                model = ((_o = o.message) === null || _o === void 0 ? void 0 : _o.model) || model;
                                                u = (_p = o.message) === null || _p === void 0 ? void 0 : _p.usage;
                                                if (u)
                                                    tokens = ((_q = u.input_tokens) !== null && _q !== void 0 ? _q : 0) + ((_r = u.cache_read_input_tokens) !== null && _r !== void 0 ? _r : 0) + ((_s = u.cache_creation_input_tokens) !== null && _s !== void 0 ? _s : 0) + ((_t = u.output_tokens) !== null && _t !== void 0 ? _t : 0);
                                                _loop_7 = function (block) {
                                                    if (block.type !== 'tool_use' || !block.name)
                                                        return "continue";
                                                    var input = (_v = block.input) !== null && _v !== void 0 ? _v : {};
                                                    if (isTool(block.name, 'note') && typeof input.text === 'string')
                                                        entries.push({ at: at, kind: 'note', text: oneLine(input.text).slice(0, NOTE_CHARS) });
                                                    if (isTool(block.name, 'todo') && typeof input.item === 'string') {
                                                        var text_1 = oneLine(input.item).slice(0, 200);
                                                        var state_1 = ['open', 'doing', 'done', 'dropped'].find(function (s) { return s === input.state; });
                                                        var old_1 = slug(typeof input.was === 'string' && input.was.trim() ? input.was : text_1);
                                                        items = items.some(function (item) { return slug(item.text) === old_1; }) ? items.map(function (item) { return (slug(item.text) === old_1 ? { text: text_1, state: state_1 !== null && state_1 !== void 0 ? state_1 : item.state } : item); }) : __spreadArray(__spreadArray([], items, true), [{ text: text_1, state: state_1 !== null && state_1 !== void 0 ? state_1 : 'open' }], false);
                                                    }
                                                };
                                                for (_6 = 0, _7 = Array.isArray((_u = o.message) === null || _u === void 0 ? void 0 : _u.content) ? o.message.content : []; _6 < _7.length; _6++) {
                                                    block = _7[_6];
                                                    _loop_7(block);
                                                }
                                                return [2 /*return*/];
                                        }
                                    });
                                };
                                _3 = 0, _4 = text.split('\n');
                                _5.label = 6;
                            case 6:
                                if (!(_3 < _4.length)) return [3 /*break*/, 9];
                                row = _4[_3];
                                return [5 /*yield**/, _loop_6(row)];
                            case 7:
                                _5.sent();
                                _5.label = 8;
                            case 8:
                                _3++;
                                return [3 /*break*/, 6];
                            case 9:
                                status_1 = one.status === 'failed' ? 'failed' : one.status === 'killed' ? 'stopped' : 'done';
                                found.push(__assign(__assign(__assign({}, started(one.id, '', one.description, '', first || mtime, one.type === 'fork')), { status: status_1, endedAt: last || mtime, model: model, tokens: tokens, items: items, entries: entries.slice(-ENTRIES_KEPT) }), (chatWas ? { chatWas: chatWas } : {})));
                                return [3 /*break*/, 12];
                            case 10:
                                err_1 = _5.sent();
                                return [4 /*yield*/, log($, "ended work ".concat(agentId, " not read back: ").concat(String(err_1)))];
                            case 11:
                                _5.sent();
                                return [3 /*break*/, 12];
                            case 12: return [2 /*return*/];
                        }
                    });
                };
                _b = 0, fresh_1 = fresh;
                _w.label = 8;
            case 8:
                if (!(_b < fresh_1.length)) return [3 /*break*/, 11];
                _c = fresh_1[_b], agentId = _c.one, meta = _c.meta, folder = _c.folder, chatWas = _c.chatWas;
                return [5 /*yield**/, _loop_5(agentId, meta, folder, chatWas)];
            case 9:
                _w.sent();
                _w.label = 10;
            case 10:
                _b++;
                return [3 /*break*/, 8];
            case 11:
                if (!found.length) return [3 /*break*/, 13];
                return [4 /*yield*/, changeTodos($, function (now) { return capped(byEnd(__spreadArray(__spreadArray([], found.filter(function (one) { return !now.some(function (card) { return card.id === one.id && !isBare(card); }); }), true), now.filter(function (card) { return !(isBare(card) && found.some(function (one) { return one.id === card.id; })); }), true))); })];
            case 12:
                _w.sent();
                _w.label = 13;
            case 13: return [2 /*return*/];
        }
    });
}); };
// What was kept comes back into the list when the chat loads, below anything the list already holds
var loadFinished = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var id, kept, _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, read($, me)];
            case 1:
                id = (_c.sent()).id;
                if (!id)
                    return [2 /*return*/];
                _b = (_a = JSON).parse;
                return [4 /*yield*/, readOr($, finishedPath(id))];
            case 2:
                kept = _b.apply(_a, [(_c.sent()) || '[]']);
                if (!Array.isArray(kept) || !kept.length)
                    return [2 /*return*/];
                return [4 /*yield*/, changeTodos($, function (list) {
                        // A command lasts while the app is open: what a finished card had running did not outlive the load
                        var fresh = kept.filter(function (one) { return one.id && one.status !== 'working' && !list.some(function (card) { return card.id === one.id; }); }).map(function (one) { return (__assign(__assign({}, one), { stuckAt: undefined, bg: undefined })); });
                        return fresh.length ? capped(byEnd(__spreadArray(__spreadArray([], fresh, true), list, true))) : list;
                    })];
            case 3:
                _c.sent();
                return [2 /*return*/];
        }
    });
}); };
var follow = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var ranFrom, isShown_1, _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                ranFrom = runFrom();
                _b.label = 1;
            case 1:
                _b.trys.push([1, , 11, 12]);
                return [4 /*yield*/, sync($)];
            case 2:
                _b.sent();
                return [4 /*yield*/, lookJobs($).catch(function (err) { return log($, "jobs not read: ".concat(String(err))); })];
            case 3:
                _b.sent();
                return [4 /*yield*/, lookStuck($).catch(function (err) { return log($, "stuck work not looked for: ".concat(String(err))); })];
            case 4:
                _b.sent();
                return [4 /*yield*/, saveFinished($).catch(function (err) { return log($, "finished work not kept: ".concat(String(err))); })];
            case 5:
                _b.sent();
                return [4 /*yield*/, $.ui.panes().catch(function () { return []; })];
            case 6:
                isShown_1 = (_b.sent()).some(function (pane) { return pane.id === LIST; });
                _a = isShown_1;
                return [4 /*yield*/, read($, paneShown)];
            case 7:
                if (!(_a !== (_b.sent()))) return [3 /*break*/, 9];
                return [4 /*yield*/, update($, paneShown, function () { return isShown_1; })
                    // Reports another chat kept since are listed here too
                ];
            case 8:
                _b.sent();
                _b.label = 9;
            case 9: 
            // Reports another chat kept since are listed here too
            return [4 /*yield*/, loadReports($).catch(function () { return undefined; })];
            case 10:
                // Reports another chat kept since are listed here too
                _b.sent();
                return [3 /*break*/, 12];
            case 11:
                runTo('follow', ranFrom);
                return [7 /*endfinally*/];
            case 12: return [2 /*return*/];
        }
    });
}); };
// A message as the panel quotes it: whole when short, else its first sentences
var quoted = function (text, most) {
    // The app wraps a pasted message in a tag of its own, which is no part of what the person said
    var flat = oneLine(text.replace(/<\/?pasted_content[^>]*>/g, ' '));
    if (flat.length <= most)
        return flat;
    var head = flat.slice(0, most);
    var end = Math.max(head.lastIndexOf('. '), head.lastIndexOf('? '), head.lastIndexOf('! '));
    return end > most / 3 ? "".concat(head.slice(0, end + 1), " \u2026") : "".concat(head.slice(0, head.lastIndexOf(' ')), " \u2026");
};
// A line cut to what a small card has room for, at the end of a word
var cut = function (text, most) {
    var end = text.lastIndexOf(' ', most);
    return text.length <= most ? text : "".concat(text.slice(0, end > most / 2 ? end : most), " \u2026");
};
// Each web address in a text as a link to press, the rest as it stands: only an address whole in `whole` is linked, so one a
// small card cut short is never a link to half an address
var URL_IN = /https?:\/\/[^\s<>()"'`…]*[^\s<>()"'`….,;:!?]/g;
var withLinks = function (Link, text, key, whole) {
    var _a, _b, _c;
    if (whole === void 0) { whole = text; }
    var full = new Set((_a = whole.match(URL_IN)) !== null && _a !== void 0 ? _a : []);
    var parts = [];
    var at = 0;
    for (var _i = 0, _d = text.matchAll(URL_IN); _i < _d.length; _i++) {
        var m = _d[_i];
        var end = ((_b = m.index) !== null && _b !== void 0 ? _b : 0) + m[0].length;
        if (!full.has(m[0]) || /[^\s<>()"'`.,;:!?]/.test((_c = text[end]) !== null && _c !== void 0 ? _c : ' '))
            continue;
        parts.push(text.slice(at, m.index), <Link key={"".concat(key, "-").concat(parts.length)} href={m[0]}/>);
        at = end;
    }
    parts.push(text.slice(at));
    return parts.filter(function (part) { return part !== ''; });
};
// The values in a text a person pastes somewhere else, each once, in the order written: what is in backticks, web and email
// addresses, file paths, ids mixing letters and digits (at least three digits and two letters, so no word or version is one, an
// ARN, a hash, a ticket), keys' names, account and case numbers. The app lets nobody select a pane's text, so each gets a button
// that copies it (pasteRow). The first kind to find a stretch keeps it, so a number in an address is not offered again. Each text
// is looked at once and remembered (27 Nov: the person could not copy an account number, a case number or an email from a question)
var PASTE_IN = [/`([^`\n]{2,300})`/g, URL_IN, /(?<![\w.%+-])[\w.%+-]+@[\w-]+(?:\.[\w-]+)*\.[A-Za-z]{2,}/g, /(?<![\w/:.~-])[~.]{0,2}\/[\w.@%+~-]+(?:\/[\w.@%+~-]*)+|(?<!\w)[A-Za-z]:\\[^\s`'"<>|*]+/g, /(?<![\w./:@~-])[A-Za-z0-9][\w.:/-]{6,}[A-Za-z0-9](?![\w/@-])/g, /(?<![\w-])[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+(?![\w-])/g, /(?<![\w.:/-])\d{6,}(?!\w|[.,]\d|[:/-])/g];
var pasteMemo = new Map();
var pasteValues = function (text) {
    var known = pasteMemo.get(text);
    if (known)
        return known;
    var kept = [];
    PASTE_IN.forEach(function (find, kind) {
        var _a, _b;
        var _loop_8 = function (m) {
            var from = (_a = m.index) !== null && _a !== void 0 ? _a : 0;
            var to = from + m[0].length;
            var value = ((_b = m[1]) !== null && _b !== void 0 ? _b : m[0]).replace(/[.,;:!?)\]]+$/, '');
            if (kind === 4 && !(/(\D*\d){3}/.test(value) && /([^a-z]*[a-z]){2}/i.test(value)))
                return "continue";
            if (!kept.some(function (one) { return from < one[1] && to > one[0]; }))
                kept.push([from, to, value]);
        };
        for (var _i = 0, _c = text.matchAll(find); _i < _c.length; _i++) {
            var m = _c[_i];
            _loop_8(m);
        }
    });
    var values = __spreadArray([], new Set(kept.sort(function (a, b) { return a[0] - b[0]; }).map(function (one) { return one[2]; })), true);
    if (pasteMemo.size > 400)
        pasteMemo.clear();
    pasteMemo.set(text, values);
    return values;
};
// A row of buttons, one for each value of a text to paste elsewhere (at most `most`), each saying it, shortened in the middle to
// what `room` holds; a press puts it on the clipboard and the button says so for two seconds. `known`: values with a Copy already
var pasteRow = function ($, ui, key, text, known, room, most) {
    if (known === void 0) { known = ''; }
    if (room === void 0) { room = 80; }
    if (most === void 0) { most = 6; }
    var values = pasteValues(text).filter(function (value) { return value !== known; }).slice(0, most);
    var half = Math.max(8, Math.min(24, (room >> 1) - 4));
    return values.length ? (<ui.Box key={"".concat(key, "-paste")} flexDirection="row" flexWrap="wrap" gap={1}>
      {values.map(function (value, n) { return (<ui.Button key={"paste-".concat(key, "-").concat(n, "-").concat(presses)} label={copiedKey === "".concat(key, ":").concat(value) ? '✓ Copied' : "\u29C9 ".concat(value.length > half * 2 ? "".concat(value.slice(0, half), "\u2026").concat(value.slice(-half)) : value)} plain dimColor onPress={function (press) { return copyAsk($, "".concat(key, ":").concat(value), value, press.surface); }}/>); })}
    </ui.Box>) : null;
};
