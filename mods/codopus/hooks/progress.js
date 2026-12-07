"use strict";
// Progress, the part that needs no engine: the shapes of the files in the memory folder's progress/, how each is read back whole
// whatever was written, what the indexer asks the model and how its answer is applied. src/codopus/progress.tsx reads and writes
// the files, keeps the queue and runs the indexer; the Progress tab draws from them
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
exports.asideLines = exports.withStar = exports.starOf = exports.starPrompt = exports.STAR_SYSTEM = exports.starsDue = exports.STAR_V = exports.STAR_MONTHS = exports.monthKey = exports.pictureOf = exports.picturePrompt = exports.chatEventOf = exports.wordsIn = exports.applyProgress = exports.progressPrompt = exports.answerJson = exports.topicState = exports.ENTRIES_MOST = exports.EVENT_CHARS = exports.PICTURE_SYSTEM = exports.PROGRESS_SYSTEM = exports.progressLine = exports.pickUpTask = exports.pickUpText = exports.PICK_UP_AGAIN = exports.progressThumb = exports.entriesFrom = exports.areasFrom = exports.pictureFrom = exports.isAreaId = void 0;
var isText = function (value) { return typeof value === 'string'; };
var textOr = function (value, or) {
    if (or === void 0) { or = ''; }
    return (isText(value) ? value : or);
};
var slug = function (name) { return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
var oneLine = function (text) { return text.replace(/\s+/g, ' ').trim(); };
var cut = function (text, most) {
    var end = text.lastIndexOf(' ', most);
    return text.length <= most ? text : "".concat(text.slice(0, end > most / 2 ? end : most), " \u2026");
};
var byNewest = function (a, b) { return (a.at < b.at ? 1 : a.at > b.at ? -1 : 0); };
var parsedOr = function (text) {
    try {
        return text.trim() ? JSON.parse(text) : undefined;
    }
    catch (_a) {
        return undefined;
    }
};
// ---- The files read back: whatever is in them, only what has the right shape ----
// An area's ids are made by Codopus, of letters, digits and dashes: anything else names no file of it
var isAreaId = function (id) { return /^[a-z0-9][a-z0-9-]{0,63}$/.test(id); };
exports.isAreaId = isAreaId;
var nextOf = function (value) {
    var one = value;
    if (!one || !isText(one.id) || !isText(one.text) || !one.text.trim())
        return undefined;
    return { id: one.id, text: one.text, state: one.state === 'done' || one.state === 'aside' ? one.state : 'open', at: textOr(one.at) };
};
var areaOf = function (value) {
    var one = value;
    if (!one || !isText(one.id) || !(0, exports.isAreaId)(one.id) || !isText(one.name) || !one.name.trim())
        return undefined;
    var next = (Array.isArray(one.next) ? one.next : []).map(nextOf).filter(function (n) { return Boolean(n); });
    var topics = (Array.isArray(one.topics) ? one.topics : []).filter(isText);
    return __assign({ id: one.id, name: one.name, goal: textOr(one.goal), aim: textOr(one.aim), next: next, updated: textOr(one.updated) }, (topics.length ? { topics: topics } : {}));
};
var entryOf = function (value) {
    var one = value;
    if (!one || !isText(one.title) || !one.title.trim())
        return undefined;
    return {
        task: textOr(one.task),
        title: one.title,
        at: textOr(one.at),
        kind: one.kind === 'milestone' || one.kind === 'aside' ? one.kind : 'task',
        outcome: textOr(one.outcome),
        report: textOr(one.report),
        pictures: (Array.isArray(one.pictures) ? one.pictures : []).filter(isText),
        live: textOr(one.live),
        reason: textOr(one.reason),
    };
};
// picture.json, areas.json and areas/<id>.json as their text reads; an empty picture, no areas, no entries when there is none
var pictureFrom = function (text) {
    var raw = parsedOr(text);
    var star = (raw === null || raw === void 0 ? void 0 : raw.star) && typeof raw.star === 'object' ? { text: textOr(raw.star.text), said: textOr(raw.star.said) } : { text: '', said: '' };
    var goals = (Array.isArray(raw === null || raw === void 0 ? void 0 : raw.goals) ? raw.goals : [])
        .filter(function (goal) { return goal && isText(goal.id) && goal.id && isText(goal.name) && goal.name.trim(); })
        .map(function (goal) { return ({ id: goal.id, name: goal.name, words: textOr(goal.words), said: textOr(goal.said) }); });
    var stars = (Array.isArray(raw === null || raw === void 0 ? void 0 : raw.stars) ? raw.stars : [])
        .filter(function (one) { return one && isText(one.month) && /^\d{4}-\d\d$/.test(one.month); })
        .map(function (one) { return ({ month: one.month, text: textOr(one.text), own: one.own === true, picked: textOr(one.picked), v: typeof one.v === 'number' ? one.v : 1 }); })
        .sort(function (a, b) { return (a.month < b.month ? 1 : -1); });
    return { star: star, stars: stars, goals: goals, updated: textOr(raw === null || raw === void 0 ? void 0 : raw.updated) };
};
exports.pictureFrom = pictureFrom;
var areasFrom = function (text) {
    var raw = parsedOr(text);
    return (Array.isArray(raw === null || raw === void 0 ? void 0 : raw.areas) ? raw.areas : []).map(areaOf).filter(function (a) { return Boolean(a); });
};
exports.areasFrom = areasFrom;
var entriesFrom = function (text) {
    var raw = parsedOr(text);
    return (Array.isArray(raw === null || raw === void 0 ? void 0 : raw.entries) ? raw.entries : []).map(entryOf).filter(function (e) { return Boolean(e); }).sort(byNewest);
};
exports.entriesFrom = entriesFrom;
// An entry's picture is a copy in its result's folder; its small copy is the one the Results tab draws
var progressThumb = function (reportsDir, path) {
    var inside = path.startsWith("".concat(reportsDir, "/")) ? path.slice(reportsDir.length + 1) : '';
    var _a = inside.split('/'), _b = _a[0], id = _b === void 0 ? '' : _b, file = _a.slice(1);
    return id && file.length ? "".concat(reportsDir, "/").concat(id, "/thumbs/").concat(file.join('/').replaceAll('/', '--'), ".jpg") : '';
};
exports.progressThumb = progressThumb;
// ---- Set aside: the person's own choice to drop a task and keep it as a data point, which questions offered as a button until 28 Nov
// (the star keeps a task now); what was set aside then stays. Nothing else ever sets work aside ----
exports.PICK_UP_AGAIN = 'Pick up again';
// What the chat is sent for Pick up again on a set-aside entry, as the person's own message naming its result, where the panel can't
// start its task itself
var pickUpText = function (entry, reportsDir) { return "".concat(exports.PICK_UP_AGAIN, ": ").concat(entry.title).concat(entry.report ? " (".concat(reportsDir, "/").concat(entry.report, "/report.md)") : ''); };
exports.pickUpText = pickUpText;
// The task Pick up again starts itself, with nothing said in the chat
var pickUpTask = function (entry, reportsDir, who) { return ({
    fork: false,
    background: true,
    subagentType: 'codopus:task',
    description: entry.title.length > 60 ? "".concat(entry.title.slice(0, 59), "\u2026") : entry.title,
    prompt: "".concat(who, " pressed Pick up again in Progress on work that was set aside earlier: ").concat(entry.title, ".").concat(entry.report ? " Its last result is ".concat(reportsDir, "/").concat(entry.report, "/report.md: read it first.") : '', " Take it up again from where it was left."),
}); };
exports.pickUpTask = pickUpTask;
// What the chat is told of progress/ with its role, so a question of how some work stands is answered from it
var progressLine = function (name, dir) {
    return "Progress of ".concat(name, "'s work, kept by Codopus: ").concat(dir, "/progress/areas.json (each area and what it is for) and ").concat(dir, "/progress/areas/<area id>.json (what each task in it came to, newest first, with its date and result).");
};
exports.progressLine = progressLine;
// ---- What the indexer asks: one answer of the model's for each event, given the picture, the areas and their newest entries ----
exports.PROGRESS_SYSTEM = "You keep a map of one person's work for a page that shows, at a glance, what was done in each area of it. You are given the person's north star and goals, the areas so far, the newest entries of each, and one event: a task starting, a task's result, a chat from before Codopus came in, a message the person wrote, an answer the person gave to a task's question, or the person pressing Set aside on a question. Reply with one JSON object and nothing else:\n{\"areas\": [\"<area id>\", ...], \"newArea\": {\"name\": \"...\", \"goal\": \"<goal id or empty>\", \"aim\": \"...\"}, \"state\": \"...\", \"star\": \"...\", \"entry\": {\"title\": \"...\", \"kind\": \"milestone\" | \"task\", \"outcome\": \"...\", \"live\": \"<web address where it went live, or empty>\", \"pictures\": [\"<path>\", ...]}, \"aside\": {\"task\": \"<task id>\", \"reason\": \"...\"}, \"rename\": [{\"id\": \"<area id>\", \"name\": \"...\", \"aim\": \"...\"}], \"merge\": [{\"from\": \"<area id>\", \"into\": \"<area id>\"}]}\nLeave out every key that does not apply.\nRules:\n- \"areas\": the smallest existing area that covers the whole of the work; several only when it truly spans them. Make a \"newArea\" only for a new direction that no area covers; its name is 1 to 3 plain words, its aim one plain line, its goal the id of the goal it serves or empty.\n- \"entry\", for a task's start or result, or a chat from before Codopus: \"title\" at most 8 plain words of what came out of it (such as \"Lawyer brief and evidence pack ready\"), never the task's own title or instructions repeated; \"outcome\" at most 14 plain words of what came of it. No code, file names, paths, versions, ids or model names. \"kind\" is \"milestone\" only when something shipped, went live or a clear finding came out; otherwise \"task\". \"pictures\": only paths from the result's own pictures, the one or two that show it best.\n- \"state\", for a result: at most 6 plain words of where this line of work stands now, starting with \"done\" once it shipped or went live.\n- \"star\", for a message the person wrote: only when it names outright their north star, the one thing all their work is for; it, in their words, at most 16 words.\n- \"aside\" (a task set aside): only when the person's own words or press set that task aside; the reason in their words, short.\n- \"rename\" and \"merge\": only when the person's words ask for it.\n- Never write that anything waits on the person or is theirs to do. Plain everyday words throughout.";
exports.PICTURE_SYSTEM = "You keep the goals of one person's work (2 to 6), with the date each rests on. Take each from what they said they want, in their own words where they said it. Where they never said a goal outright, work it out from what their messages keep aiming at and asking for, in plain words close to theirs, dated by the newest message it rests on. You are given the goals so far and the person's own messages. Change them only where their words changed them: a goal they named, dropped or reworded, or work that now plainly aims somewhere new. Keep each unchanged goal's id. Reply with one JSON object and nothing else:\n{\"goals\": [{\"id\": \"<short id of lowercase letters and dashes>\", \"name\": \"<1 to 4 words>\", \"words\": \"<their words, or what their messages show, at most 30 words>\", \"said\": \"<YYYY-MM-DD>\"}]}\nNo code, file names or ids in the words. Nothing their messages do not bear out: with nothing to go on, give the goals back as they were.";
// How much of each event the model reads
exports.EVENT_CHARS = { start: 4000, result: 8000, said: 3000, answer: 2000, aside: 2000, chat: 6000 };
// The most each area keeps
exports.ENTRIES_MOST = 3000;
var dayOf = function (at) { return new Date(at).toISOString().slice(0, 10); };
// A line of the model's in plain words: no code, paths, file names or versions, at most so many words and characters
var plainLine = function (value, words, chars) {
    return isText(value)
        ? cut(oneLine(value.replace(/`/g, ''))
            .split(' ')
            .filter(function (word) { return !/[/\\]|\.(?:tsx?|jsx?|json|md|py|sh|html?|css)\b|^v?\d+\.\d+(?:\.\d+)?$/.test(word); })
            .slice(0, words)
            .join(' '), chars)
        : '';
};
var idsIn = function (value) { return (Array.isArray(value) ? value.filter(isText) : []); };
// A step whose words mostly match an open step's says the same: three quarters of the shorter one's words, a plural's s aside
var topicState = function (answer) { return plainLine(answer.state, 6, 60); };
exports.topicState = topicState;
// The model's answer as JSON, whatever is around it; nothing for any other answer
var answerJson = function (text) {
    var from = text.indexOf('{');
    var to = text.lastIndexOf('}');
    if (from < 0 || to < from)
        return undefined;
    var parsed = parsedOr(text.slice(from, to + 1));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : undefined;
};
exports.answerJson = answerJson;
var progressPrompt = function (event, picture, areas, entries, now) {
    var _a;
    var goals = picture.goals.map(function (goal) { return "- ".concat(goal.id, ": ").concat(goal.name, " (").concat(goal.words, ")"); }).join('\n');
    var shown = areas
        .map(function (area) {
        var _a;
        var newest = ((_a = entries.get(area.id)) !== null && _a !== void 0 ? _a : [])
            .slice(0, 3)
            .map(function (e) { return "    - ".concat(e.at.slice(0, 10), " ").concat(e.kind).concat(e.task ? " (task ".concat(e.task, ")") : '', ": ").concat(e.title).concat(e.outcome ? " \u00B7 ".concat(e.outcome) : '').concat(e.reason ? " \u00B7 set aside: ".concat(e.reason) : ''); })
            .join('\n');
        return "- ".concat(area.id, ": ").concat(area.name).concat(area.goal ? " (goal ".concat(area.goal, ")") : '', " \u00B7 ").concat(area.aim, "\n  Newest entries:\n").concat(newest || '    (none)');
    })
        .join('\n');
    var placed = event.task ? __spreadArray([], entries, true).filter(function (_a) {
        var list = _a[1];
        return list.some(function (e) { return e.task === event.task; });
    }).map(function (_a) {
        var id = _a[0];
        return id;
    }) : [];
    var titled = event.title ? ", titled \"".concat(event.title, "\"") : '';
    var what = event.kind === 'start' ? "A task starts (task ".concat(event.task, "). Its title and instructions:")
        : event.kind === 'result' ? "A task's result".concat(event.task ? " (task ".concat(event.task, ")") : '').concat(titled).concat(((_a = event.files) === null || _a === void 0 ? void 0 : _a.length) ? ". Its pictures: ".concat(event.files.join(', ')) : '', ". The result:")
            : event.kind === 'chat' ? "A chat from before Codopus came in".concat(titled, ": the person's messages, then the last reply. The chat:")
                : event.kind === 'said' ? 'The person wrote in a chat:'
                    : event.kind === 'answer' ? "The person answered a question of a task (task ".concat(event.task, ")").concat(titled, ":")
                        : "The person pressed Set aside on a question of a task (task ".concat(event.task, ")").concat(titled, ":");
    return [
        "Today: ".concat(dayOf(now), ". The event happened ").concat(dayOf(event.at), "."),
        "North star: ".concat(picture.star.text || '(not known yet)'),
        "Goals:\n".concat(goals || '(none yet)'),
        "Areas:\n".concat(shown || '(none yet)'),
        placed.length ? "This task is already in: ".concat(placed.join(', ')) : '',
        "".concat(what, "\n\"\"\"\n").concat(event.text, "\n\"\"\""),
    ]
        .filter(Boolean)
        .join('\n\n');
};
exports.progressPrompt = progressPrompt;
// The model's answer applied to the areas and every area's entries (changed in place, by area). What only the person's own words
// or press may do (set work aside, rename, merge) is taken only from their message, answer or press. `reportsDir`: where
// results are; `Name`: the person, for the reason of a press
var applyProgress = function (event, answer, picture, given, entries, now, reportsDir, Name) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    var at = new Date(now).toISOString();
    var happened = new Date(event.at).toISOString();
    var isPersons = event.kind === 'said' || event.kind === 'answer' || event.kind === 'aside';
    var areas = given.map(function (area) { return (__assign(__assign({}, area), { next: __spreadArray([], area.next, true) })); });
    var touched = new Set();
    var changedEntries = new Set();
    var mark = function (id) { return (touched.add(id), changedEntries.add(id)); };
    var goalIds = new Set(picture.goals.map(function (goal) { return goal.id; }));
    // Renames and merges first, so the rest names the areas as they now stand
    if (isPersons) {
        var _loop_1 = function (one) {
            var r = one;
            var name_1 = plainLine(r.name, 4, 40);
            areas = areas.map(function (area) { return (area.id === r.id && name_1 ? (touched.add(area.id), __assign(__assign({}, area), { name: name_1, aim: plainLine(r.aim, 24, 160) || area.aim })) : area); });
        };
        for (var _i = 0, _m = Array.isArray(answer.rename) ? answer.rename : []; _i < _m.length; _i++) {
            var one = _m[_i];
            _loop_1(one);
        }
        var _loop_2 = function (one) {
            var m = one;
            var from = areas.find(function (area) { return area.id === m.from; });
            var into = areas.find(function (area) { return area.id === m.into; });
            if (!from || !into || from === into)
                return "continue";
            areas = areas.filter(function (area) { return area !== from; }).map(function (area) { return (area === into ? __assign(__assign({}, area), { next: __spreadArray(__spreadArray([], area.next, true), from.next, true) }) : area); });
            var kept = (_a = entries.get(into.id)) !== null && _a !== void 0 ? _a : [];
            entries.set(into.id, __spreadArray(__spreadArray([], kept, true), ((_b = entries.get(from.id)) !== null && _b !== void 0 ? _b : []).filter(function (e) { return !kept.some(function (o) { return o.task && o.task === e.task; }); }), true).sort(byNewest));
            entries.set(from.id, []);
            mark(into.id);
            changedEntries.add(from.id);
        };
        for (var _o = 0, _p = Array.isArray(answer.merge) ? answer.merge : []; _o < _p.length; _o++) {
            var one = _p[_o];
            _loop_2(one);
        }
    }
    var known = new Set(areas.map(function (area) { return area.id; }));
    var picked = __spreadArray([], new Set(idsIn(answer.areas).filter(function (id) { return known.has(id); })), true);
    // A new area, unless one of that name is there already (answers made at once may name the same new direction)
    var made = answer.newArea;
    var madeName = plainLine(made === null || made === void 0 ? void 0 : made.name, 4, 40);
    if (madeName) {
        var base_1 = slug(madeName).slice(0, 40) || 'area';
        var same = areas.find(function (area) { return slug(area.name) === slug(madeName) || area.id === base_1; });
        if (same) {
            if (!picked.includes(same.id))
                picked.push(same.id);
        }
        else {
            var id = base_1;
            for (var n = 2; known.has(id); n += 1)
                id = "".concat(base_1.slice(0, 36), "-").concat(n);
            known.add(id);
            areas.push({ id: id, name: madeName, goal: isText(made === null || made === void 0 ? void 0 : made.goal) && goalIds.has(made.goal) ? made.goal : '', aim: plainLine(made === null || made === void 0 ? void 0 : made.aim, 24, 160), next: [], updated: at });
            picked.push(id);
            touched.add(id);
        }
    }
    // The entry of a task's start, result or set-aside press, in each area it belongs to
    // Every result is an entry of its own: it takes the place of its task's start and of itself sorted before, never of the task's
    // other results, so a task that reports many times counts each time
    var isOfTask = function (e) { return Boolean(event.task) && e.task === event.task; };
    var isOfEvent = function (e) { return (event.kind === 'result' && event.report ? e.report === event.report || (isOfTask(e) && !e.report) : event.task ? isOfTask(e) : Boolean(event.report) && e.report === event.report); };
    var before = __spreadArray([], entries, true).flatMap(function (_a) {
        var id = _a[0], list = _a[1];
        return list.filter(isOfEvent).map(function (e) { return ({ id: id, e: e }); });
    });
    var ofTask = __spreadArray([], entries, true).flatMap(function (_a) {
        var id = _a[0], list = _a[1];
        return list.filter(function (e) { return isOfTask(e) || isOfEvent(e); }).map(function (e) { return ({ id: id, e: e }); });
    });
    var wasAside = (_c = ofTask.find(function (one) { return one.e.kind === 'aside'; })) === null || _c === void 0 ? void 0 : _c.e;
    var answered = ((_d = answer.entry) !== null && _d !== void 0 ? _d : {});
    var places = picked.length ? picked : __spreadArray([], new Set(ofTask.map(function (one) { return one.id; })), true).filter(function (id) { return known.has(id); });
    var title = plainLine(answered.title, 8, 60) || plainLine(event.title, 8, 60) || 'A task';
    var put = function (id, entry) {
        var _a;
        entries.set(id, __spreadArray([entry], ((_a = entries.get(id)) !== null && _a !== void 0 ? _a : []).filter(function (e) { return !isOfEvent(e); }), true).sort(byNewest));
        mark(id);
    };
    if (event.kind === 'start' && event.task)
        for (var _q = 0, places_1 = places; _q < places_1.length; _q++) {
            var id = places_1[_q];
            if (!((_e = entries.get(id)) !== null && _e !== void 0 ? _e : []).some(isOfEvent))
                put(id, { task: event.task, title: title, at: happened, kind: 'task', outcome: '', report: '', pictures: [], live: '', reason: '' });
        }
    if (event.kind === 'result' || event.kind === 'chat') {
        var files_1 = new Set(((_f = event.files) !== null && _f !== void 0 ? _f : []).map(function (file) { return "".concat(reportsDir, "/").concat(event.report, "/").concat(file); }));
        // (a path from a drive, C:\x or C:/x, with forward slashes, as the mod keeps paths)
        var pictures = idsIn(answered.pictures)
            .map(function (path) { return (/^[A-Za-z]:[\\/]/.test(path) ? path.replace(/\\/g, '/') : path); })
            .map(function (path) { return (path.startsWith('/') || /^[A-Za-z]:\//.test(path) ? path : "".concat(reportsDir, "/").concat(event.report, "/").concat(path)); })
            .filter(function (path) { return files_1.has(path); })
            .slice(0, 4);
        var live = isText(answered.live) && /^https?:\/\/\S+$/.test(answered.live.trim()) ? answered.live.trim() : '';
        var kind = wasAside ? 'aside' : answered.kind === 'milestone' ? 'milestone' : 'task';
        var entry = { task: (_g = event.task) !== null && _g !== void 0 ? _g : '', title: title, at: happened, kind: kind, outcome: plainLine(answered.outcome, 14, 110), report: (_h = event.report) !== null && _h !== void 0 ? _h : '', pictures: pictures, live: live, reason: (_j = wasAside === null || wasAside === void 0 ? void 0 : wasAside.reason) !== null && _j !== void 0 ? _j : '' };
        // (it takes the place of the task's start and earlier result in each area; a start's guess the result does not bear out goes)
        for (var _r = 0, places_2 = places; _r < places_2.length; _r++) {
            var id = places_2[_r];
            put(id, entry);
        }
        var _loop_3 = function (id, e) {
            if (!places.includes(id) && !e.report)
                (entries.set(id, ((_k = entries.get(id)) !== null && _k !== void 0 ? _k : []).filter(function (o) { return o !== e; })), mark(id));
        };
        for (var _s = 0, before_1 = before; _s < before_1.length; _s++) {
            var _t = before_1[_s], id = _t.id, e = _t.e;
            _loop_3(id, e);
        }
    }
    // Set aside: by the person's press, or their words naming a task
    var named = answer.aside;
    var asideTask = event.kind === 'aside' ? ((_l = event.task) !== null && _l !== void 0 ? _l : '') : isPersons && isText(named === null || named === void 0 ? void 0 : named.task) ? named.task : '';
    if (asideTask) {
        var reason_1 = plainLine(named === null || named === void 0 ? void 0 : named.reason, 20, 140) || "".concat(Name, " set it aside");
        var isMarked_1 = false;
        for (var _u = 0, entries_1 = entries; _u < entries_1.length; _u++) {
            var _v = entries_1[_u], id = _v[0], list = _v[1];
            if (!list.some(function (e) { return e.task === asideTask; }))
                continue;
            entries.set(id, list.map(function (e) { return (e.task === asideTask ? ((isMarked_1 = true), __assign(__assign({}, e), { kind: 'aside', reason: e.kind === 'aside' && e.reason && !(named === null || named === void 0 ? void 0 : named.reason) ? e.reason : reason_1 })) : e); }));
            mark(id);
        }
        if (!isMarked_1 && event.kind === 'aside')
            for (var _w = 0, places_3 = places; _w < places_3.length; _w++) {
                var id = places_3[_w];
                put(id, { task: asideTask, title: title, at: happened, kind: 'aside', outcome: '', report: '', pictures: [], live: '', reason: reason_1 });
            }
    }
    if (event.kind === 'result' && event.topic && !event.isEntryOnly) {
        var topic_1 = event.topic;
        areas = areas.map(function (area) { var _a, _b; return (places.includes(area.id) && ((_a = area.topics) === null || _a === void 0 ? void 0 : _a[0]) !== topic_1 ? (touched.add(area.id), __assign(__assign({}, area), { topics: __spreadArray([topic_1], ((_b = area.topics) !== null && _b !== void 0 ? _b : []).filter(function (one) { return one !== topic_1; }), true).slice(0, 5) })) : area); });
    }
    areas = areas.map(function (area) { return (touched.has(area.id) ? __assign(__assign({}, area), { updated: at }) : area); });
    return { areas: areas, changedEntries: changedEntries, touched: touched, places: places, isChanged: touched.size > 0 || changedEntries.size > 0 };
};
exports.applyProgress = applyProgress;
// ---- The bigger picture, from the person's own messages ----
// The person's own messages in a chat's saved words since a time: each headed "## <time>", with only the marks of their own words
// after it (a program's, a schedule's or a channel's message is no one's words), Claude's answers headed "### Claude" left out
var wordsIn = function (text, since) {
    var _a;
    var found = [];
    for (var _i = 0, _b = text.split(/\n(?=#{2,3} )/); _i < _b.length; _i++) {
        var part = _b[_i];
        var m = /^## (\d{4}-\d\d-\d\dT[\d:.]+Z)((?: \((?:sent while Claude was working|from the phone|pressed or replied in the panel)\))*)\n([\s\S]*)$/.exec(part.trim());
        if ((m === null || m === void 0 ? void 0 : m[1]) && ((_a = m[3]) === null || _a === void 0 ? void 0 : _a.trim()) && Date.parse(m[1]) >= since)
            found.push({ at: m[1], text: m[3].trim() });
    }
    return found;
};
exports.wordsIn = wordsIn;
// A chat from before Codopus came in (`before`), as the event that puts it into its area: from its saved words, the person's
// messages and the last reply, dated by its first message; nothing for a chat with no message of theirs, or one begun since
var chatEventOf = function (id, text, before) {
    var _a;
    var mine = (0, exports.wordsIn)(text, 0);
    var first = mine[0];
    if (!first || !(Date.parse(first.at) < before))
        return undefined;
    var replies = __spreadArray([], text.matchAll(/(?:^|\n)### Claude [^\n]*\n([\s\S]*?)(?=\n#{2,3} |$)/g), true).map(function (m) { var _a; return ((_a = m[1]) !== null && _a !== void 0 ? _a : '').trim(); }).filter(Boolean);
    var said = mine.map(function (one) { return "- ".concat(oneLine(one.text).slice(0, 300)); }).join('\n').slice(0, 2200);
    var reply = oneLine((_a = replies.at(-1)) !== null && _a !== void 0 ? _a : '').slice(0, 700);
    return { kind: 'chat', at: Date.parse(first.at), chat: id, task: "chat-".concat(id), title: oneLine(first.text).slice(0, 80), text: "".concat(said).concat(reply ? "\n\nLast reply: ".concat(reply) : ''), isBackfill: true };
};
exports.chatEventOf = chatEventOf;
// What the model is asked for the goals, and its answer as the picture with them, its north stars as they were; nothing for an
// answer that is not one
var picturePrompt = function (was, words, now, most) {
    return "Today: ".concat(dayOf(now), "\n\nThe goals so far:\n").concat(JSON.stringify({ goals: was.goals }), "\n\nThe person's messages, oldest first:\n\"\"\"\n").concat(words
        .map(function (one) { return "[".concat(one.at.slice(0, 10), "] ").concat(oneLine(one.text).slice(0, 1500)); })
        .join('\n')
        .slice(-most), "\n\"\"\"");
};
exports.picturePrompt = picturePrompt;
var pictureOf = function (answer, now, was) {
    if (!answer || !Array.isArray(answer.goals))
        return undefined;
    var goals = answer.goals
        .map(function (one) { return one; })
        .map(function (goal) { return ({ id: slug(textOr(goal.id) || textOr(goal.name)).slice(0, 40), name: plainLine(goal.name, 4, 40), words: oneLine(textOr(goal.words)).slice(0, 240), said: textOr(goal.said).slice(0, 10) }); })
        .filter(function (goal, n, all) { return goal.id && goal.name && all.findIndex(function (other) { return other.id === goal.id; }) === n; })
        .slice(0, 6);
    return __assign(__assign({}, was), { goals: goals, updated: new Date(now).toISOString() });
};
exports.pictureOf = pictureOf;
// ---- Each month's north star, picked from all that month's work: the person's messages, what each area's tasks came to, the
// results and the topics they were recorded under. Picked once for a month with none (this one from at least its last two
// weeks), and once more from the whole month after it ends; the person's own words for it are kept as they are ----
// A month by its local time, 'YYYY-MM'
var monthKey = function (at) {
    var d = new Date(at);
    return "".concat(d.getFullYear(), "-").concat(String(d.getMonth() + 1).padStart(2, '0'));
};
exports.monthKey = monthKey;
// How many months back a north star is picked
exports.STAR_MONTHS = 6;
// The way of picking: a north star picked an older way is picked again, unless it is the person's own words (2: the bigger vision,
// 28 Nov, after the first way gave one month's task, cut off at 16 words)
exports.STAR_V = 2;
// The months to pick now, this one first, each with the time its work is read from and to
var starsDue = function (picture, now) {
    var today = new Date(now);
    var due = [];
    var _loop_4 = function (back) {
        var first = new Date(today.getFullYear(), today.getMonth() - back, 1).getTime();
        var next = new Date(today.getFullYear(), today.getMonth() - back + 1, 1).getTime();
        var had = picture.stars.find(function (one) { return one.month === (0, exports.monthKey)(first); });
        if (!had || (!had.own && had.v !== exports.STAR_V) || (back > 0 && !had.own && !(Date.parse(had.picked) >= next)))
            due.push({ month: (0, exports.monthKey)(first), from: back ? first : Math.min(first, now - 14 * 86400000), to: back ? next : now + 1, isNow: !back });
    };
    for (var back = 0; back < exports.STAR_MONTHS; back += 1) {
        _loop_4(back);
    }
    return due;
};
exports.starsDue = starsDue;
exports.STAR_SYSTEM = "You name one person's north star for one month: the bigger vision all their work that month serves, what they are building toward over years, never the month's tasks. Read everything they did (what their tasks worked on and came to, in which areas and topics, and what their messages kept asking for) and step back from it: past the fixes, tools, models, files and steps, to what it is all for and who it is for. Weigh each line of work by how much of the month went into it: a month spent mostly on one thing has that thing's vision, and a month spent on something new has a new one. Where the work is spread evenly, name what ties it together. Say it in at most 10 plain words, as an aim someone could keep for years, such as \"Every garden can grow its own food\" for work on a seed shop's checkout, its scanner and its books. Never name a tool, product, model, company or step, and never write a plan (\"then ...\"). Where their messages that month name their north star outright, use their words and set \"own\" to true. Reply with one JSON object and nothing else:\n{\"text\": \"<at most 10 words>\", \"own\": true | false}\nNo code, file names, ids, dates or the month in the words. With nothing to go on, give \"text\" as an empty string.";
// What the model is asked for one month, from what happened from `from` to `to`; '' when nothing did
var starPrompt = function (picture, due, words, areas, entries, results, topics) {
    var _a;
    var inside = function (at) { return at >= due.from && at < due.to; };
    var all = words.filter(function (one) { return inside(Date.parse(one.at)); }).map(function (one) { return "[".concat(one.at.slice(0, 10), "] ").concat(cut(oneLine(one.text), 500)); });
    // (spread over the whole month where they are too many to read: every second, third, ... message)
    var every = Math.ceil(all.join('\n').length / 40000) || 1;
    var said = all.filter(function (_, i) { return i % every === 0; });
    var work = areas.flatMap(function (area) {
        var _a;
        var done = ((_a = entries.get(area.id)) !== null && _a !== void 0 ? _a : []).filter(function (e) { return inside(Date.parse(e.at)); });
        return done.length ? ["- ".concat(area.name).concat(area.aim ? " (".concat(area.aim, ")") : '', ": ").concat(done.length, " \u00B7 ").concat(done.slice(0, 12).map(function (e) { return e.title; }).join('; '))] : [];
    });
    var byTopic = new Map();
    for (var _i = 0, results_1 = results; _i < results_1.length; _i++) {
        var r = results_1[_i];
        if (inside(r.at))
            byTopic.set(r.subject, __spreadArray(__spreadArray([], ((_a = byTopic.get(r.subject)) !== null && _a !== void 0 ? _a : []), true), [oneLine(r.title)], false));
    }
    var recorded = __spreadArray([], byTopic, true).sort(function (a, b) { return b[1].length - a[1].length; })
        .slice(0, 40)
        .map(function (_a) {
        var name = _a[0], titles = _a[1];
        var topic = topics.find(function (one) { return slug(one.name) === slug(name); });
        return "- ".concat(name || 'No topic').concat((topic === null || topic === void 0 ? void 0 : topic.summary) ? " (".concat(cut(oneLine(topic.summary), 160), ")") : '', ": ").concat(titles.length, " \u00B7 ").concat(titles.slice(0, 8).join('; '));
    });
    if (!said.length && !work.length && !recorded.length)
        return '';
    var before = picture.stars.find(function (one) { return one.month < due.month && one.text; });
    var _b = due.month.split('-'), _c = _b[0], y = _c === void 0 ? '' : _c, _d = _b[1], m = _d === void 0 ? '' : _d;
    return [
        "The month: ".concat(new Date(Number(y), Number(m) - 1, 1).toLocaleString('en', { month: 'long', year: 'numeric' })),
        before ? "The month before's north star (the same words only where this month's work was mostly for the same): ".concat(before.text) : '',
        "What their tasks came to, by area of their work (how many, then the newest):\n".concat(work.join('\n') || '(none)'),
        "Their results, by the topic each was recorded under:\n".concat(recorded.join('\n') || '(none)'),
        "Their own messages, oldest first:\n\"\"\"\n".concat(said.join('\n').slice(-40000) || '(none)', "\n\"\"\""),
    ]
        .filter(Boolean)
        .join('\n\n');
};
exports.starPrompt = starPrompt;
// The model's answer, or the person's own words, as a month's north star; nothing for an answer that is not one
// (asked for 10 words, it is cut only past 24, so a longer one stays a whole sentence)
var starOf = function (answer) { return (answer && isText(answer.text) ? { text: plainLine(answer.text, 24, 200), own: answer.own === true } : undefined); };
exports.starOf = starOf;
// The picture with a month's north star put in, and its north star the newest month's
var withStar = function (picture, month, star, now) {
    var stars = __spreadArray([__assign(__assign({ month: month }, star), { picked: new Date(now).toISOString(), v: exports.STAR_V })], picture.stars.filter(function (one) { return one.month !== month; }), true).sort(function (a, b) { return (a.month < b.month ? 1 : -1); });
    var newest = stars.find(function (one) { return one.text; });
    return __assign(__assign({}, picture), { stars: stars, star: newest ? { text: newest.text, said: newest.picked.slice(0, 10) } : picture.star });
};
exports.withStar = withStar;
// ---- What a task starting is told: what was set aside before in the areas its words are about, with why, so that data point is
// used. Found by the words its title and instructions share with each area's name, aim and newest titles ----
var aboutWords = function (text) { return new Set(slug(text).split('-').filter(function (word) { return word.length >= 4 && !['with', 'from', 'that', 'this', 'into', 'your', 'what', 'when', 'work'].includes(word); })); };
var asideLines = function (title, prompt, areas, entries) {
    var _a;
    var words = aboutWords("".concat(title, " ").concat(prompt.slice(0, 3000)));
    var lines = [];
    var _loop_5 = function (area) {
        var list = (_a = entries.get(area.id)) !== null && _a !== void 0 ? _a : [];
        var asides = list.filter(function (e) { return e.kind === 'aside'; });
        if (!asides.length)
            return "continue";
        var shared = __spreadArray([], aboutWords("".concat(area.name, " ").concat(area.aim, " ").concat(list.slice(0, 20).map(function (e) { return e.title; }).join(' '))), true).filter(function (word) { return words.has(word); });
        if (shared.length < 2)
            return "continue";
        lines.push.apply(lines, asides.slice(0, 4).map(function (e) { return "- In ".concat(area.name, ": \"").concat(e.title, "\" (").concat(e.at.slice(0, 10), "), set aside: ").concat(e.reason || 'no reason given'); }));
    };
    for (var _i = 0, areas_1 = areas; _i < areas_1.length; _i++) {
        var area = areas_1[_i];
        _loop_5(area);
    }
    return lines.slice(0, 8);
};
exports.asideLines = asideLines;
