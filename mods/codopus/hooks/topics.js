"use strict";
// The memory's topics kept up by Codopus, the part that needs no engine: the Latest block at the top of a topic's page, a history
// grown too long split, the person's own words kept apart, the topic list tidied, what changed since a chat last saw the lists, and
// how recall matches and ranks lines. src/codopus reads and writes the files, under their locks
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
exports.PAGE_FRESH = exports.PAGE_SYSTEM = exports.startTold = exports.topicsFor = exports.pageBehind = exports.liveFacts = exports.gainedSince = exports.factCalls = exports.SINCE_MOST = exports.releasesOf = exports.RELEASES_ONLY = exports.MAIN_LOG = exports.holdsStems = exports.recallStems = exports.stemOf = exports.listChanges = exports.listKeys = exports.topicsShown = exports.DONE_QUIET = exports.tidyTopics = exports.pageTitle = exports.saidEntry = exports.splitHistory = exports.HISTORY_MOST = exports.withLatest = exports.latestIn = exports.withoutLatest = exports.latestBlock = exports.LATEST_ENTRIES = exports.LATEST_END = exports.LATEST_START = void 0;
var slug = function (name) { return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
var oneLine = function (text) { return text.replace(/\s+/g, ' ').replaceAll(' | ', ' / ').trim(); };
var cut = function (text, most) {
    var end = text.lastIndexOf(' ', most);
    return text.length <= most ? text : "".concat(text.slice(0, end > most / 2 ? end : most), " \u2026");
};
// ---- The Latest block: at the top of a topic's page, below its title, made from its areas' newest entries and next steps each
// time a result is indexed, and put in place of the one before, so the page's state is current however old its prose is ----
exports.LATEST_START = '<!-- Latest: kept by Codopus from each result; the rest of the page is the tasks\' -->';
exports.LATEST_END = '<!-- End of Latest -->';
exports.LATEST_ENTRIES = 5;
var LATEST = new RegExp("".concat(exports.LATEST_START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), "[\\s\\S]*?").concat(exports.LATEST_END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), "\\n*"));
var latestBlock = function (areas, reportsDir, now) {
    return __spreadArray(__spreadArray([
        exports.LATEST_START,
        "## Latest (".concat(new Date(now).toISOString().slice(0, 10), ")")
    ], areas.flatMap(function (_a) {
        var area = _a.area, entries = _a.entries;
        return __spreadArray([
            "- ".concat(area.name).concat(area.aim ? ": ".concat(area.aim) : '')
        ], entries
            .slice(0, exports.LATEST_ENTRIES)
            .map(function (e) { return "  - ".concat(e.at.slice(0, 10), " ").concat(e.title).concat(e.outcome ? ": ".concat(e.outcome) : '').concat(e.kind === 'aside' ? " (set aside".concat(e.reason ? ": ".concat(e.reason) : '', ")") : '').concat(e.report ? " \u00B7 ".concat(reportsDir, "/").concat(e.report, "/report.md") : ''); }), true);
    }), true), [
        exports.LATEST_END,
    ], false).join('\n');
};
exports.latestBlock = latestBlock;
// The page without its block, and with the block given in its place: after the page's title when it starts with one, else at its top
var withoutLatest = function (page) { return page.replace(LATEST, ''); };
exports.withoutLatest = withoutLatest;
var latestIn = function (page) { var _a, _b, _c; return (_c = (_b = (_a = LATEST.exec(page)) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.trimEnd()) !== null && _c !== void 0 ? _c : ''; };
exports.latestIn = latestIn;
var withLatest = function (page, block) {
    var _a, _b;
    var rest = (0, exports.withoutLatest)(page);
    var title = (_b = (_a = /^# [^\n]*\n+/.exec(rest)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : '';
    return "".concat(title).concat(block, "\n\n").concat(rest.slice(title.length)).replace(/\n*$/, '\n');
};
exports.withLatest = withLatest;
// ---- A history past HISTORY_MOST: its older half, at an entry's start, goes to a file of its own, once, and a line at the top of
// the history points to it (and to each one before it) ----
exports.HISTORY_MOST = 200000;
var POINTER = 'Older entries: ';
var splitHistory = function (text, older, most) {
    var _a, _b, _c, _d;
    if (most === void 0) { most = exports.HISTORY_MOST; }
    if (text.length <= most)
        return undefined;
    var head = ((_b = (_a = /^(?:Older entries: [^\n]*\n)+\n*/.exec(text)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : '');
    var starts = __spreadArray([], text.slice(head.length).matchAll(/(?:^|\n)(?=## \d{4}-\d\d-\d\d)/g), true).map(function (m) { var _a; return head.length + ((_a = m.index) !== null && _a !== void 0 ? _a : 0) + (m[0].length ? 1 : 0); });
    var half = head.length + (text.length - head.length) / 2;
    var at = starts.filter(function (n) { return n > head.length; }).sort(function (a, b) { return Math.abs(a - half) - Math.abs(b - half); })[0];
    if (!at)
        return undefined;
    var moved = text.slice(head.length, at);
    var last = (_d = (_c = __spreadArray([], moved.matchAll(/^## (\d{4}-\d\d-\d\d)/gm), true).at(-1)) === null || _c === void 0 ? void 0 : _c[1]) !== null && _d !== void 0 ? _d : '';
    return { moved: moved, kept: "".concat(head.replace(/\n*$/, '\n')).concat(POINTER).concat(older).concat(last ? " (up to ".concat(last, ")") : '', "\n\n").concat(text.slice(at)).replace(/^\n+/, '') };
};
exports.splitHistory = splitHistory;
// ---- The person's own words, kept apart from Claude's replies: a chat's (words/<chat>.said.md) and an area's (progress/areas/<id>.said.md) ----
// A message as it is kept: dated, a long paste as its first lines and the path of the whole of it
var saidEntry = function (at, how, text, paste) {
    if (paste === void 0) { paste = ''; }
    return "## ".concat(new Date(at).toISOString()).concat(how, "\n").concat(paste ? "".concat(text.slice(0, 600).trimEnd(), "\n[the whole paste: ").concat(paste, "]") : text.trim(), "\n\n");
};
exports.saidEntry = saidEntry;
// ---- The topic list tidied once a day: a topic named by its slug takes its page's title, an empty summary its page's first line ----
var pageTitle = function (page) { var _a, _b; return oneLine((_b = (_a = /^# (.+)$/m.exec((0, exports.withoutLatest)(page))) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : '').replace(/[*_`]/g, ''); };
exports.pageTitle = pageTitle;
var pageLine = function (page) {
    var _a;
    return oneLine((_a = (0, exports.withoutLatest)(page)
        .split('\n')
        .map(function (line) { return line.replace(/^[-*>\s]+/, '').replace(/[*_`]/g, '').trim(); })
        .find(function (line) { return line && !line.startsWith('#') && !line.startsWith('<!--') && !/^[\w ]{1,20}:$/.test(line); })) !== null && _a !== void 0 ? _a : '');
};
var tidyTopics = function (list, pages) {
    var renames = [];
    var taken = new Set(list.map(function (one) { return slug(one.name); }));
    var tidied = list.map(function (one) {
        var _a;
        var page = (_a = pages.get(one.name)) !== null && _a !== void 0 ? _a : '';
        var next = one;
        var title = cut((0, exports.pageTitle)(page), 60);
        if (one.name === slug(one.name) && title && slug(title) !== one.name && !taken.has(slug(title))) {
            taken.add(slug(title));
            renames.push({ from: one.name, to: title });
            next = __assign(__assign({}, next), { name: title });
        }
        if (!one.summary.trim() && pageLine(page))
            next = __assign(__assign({}, next), { summary: cut(pageLine(page), 120) });
        return next;
    });
    return { list: tidied, renames: renames, isChanged: tidied.some(function (one, n) { return one !== list[n]; }) };
};
exports.tidyTopics = tidyTopics;
// The topics a chat is given: one done for DONE_QUIET with no change to its page or history is only named on one line
exports.DONE_QUIET = 14 * 86400000;
var topicsShown = function (list, changedAt, now) {
    var isDone = function (one) { var _a; return /^done\b/i.test(one.state.trim()) && now - ((_a = changedAt.get(one.name)) !== null && _a !== void 0 ? _a : 0) >= exports.DONE_QUIET; };
    return { shown: list.filter(function (one) { return !isDone(one); }), done: list.filter(isDone).map(function (one) { return one.name; }) };
};
exports.topicsShown = topicsShown;
// ---- What changed in the topic list and the areas since a chat last saw them: each as a key of its name and state, so the keys
// not seen then are what is new or changed ----
var listKeys = function (topics, areas) { return __spreadArray(__spreadArray([], topics.map(function (one) { return "t:".concat(slug(one.name), "|").concat(one.state); }), true), areas.map(function (one) { return "a:".concat(one.id, "|").concat(one.updated); }), true); };
exports.listKeys = listKeys;
var listChanges = function (topics, areas, seen) {
    var was = new Set(seen);
    var known = new Set(seen.map(function (key) { return key.split('|')[0]; }));
    var name = function (key, label) { return "".concat(label).concat(known.has(key) ? '' : ' (new)'); };
    var changedTopics = topics.filter(function (one) { return !was.has("t:".concat(slug(one.name), "|").concat(one.state)); }).map(function (one) { return name("t:".concat(slug(one.name)), "".concat(one.name).concat(one.state ? " (".concat(cut(one.state, 40), ")") : '')); });
    var changedAreas = areas.filter(function (one) { return !was.has("a:".concat(one.id, "|").concat(one.updated)); }).map(function (one) { return name("a:".concat(one.id), one.name); });
    if (!changedTopics.length && !changedAreas.length)
        return '';
    return cut([changedTopics.length ? "topics ".concat(changedTopics.join(', ')) : '', changedAreas.length ? "areas ".concat(changedAreas.join(', ')) : ''].filter(Boolean).join('; '), 500);
};
exports.listChanges = listChanges;
// ---- recall: a phrase found whole, or else each of its words, in any order on one line, by a simple stem (a plural's s, -ing,
// -ed), with no regard to case ----
var stemOf = function (word) {
    var w = word.toLowerCase();
    var bare = w.length > 5 && w.endsWith('ing') ? w.slice(0, -3)
        : w.length > 4 && w.endsWith('ied') ? w.slice(0, -3)
            : w.length > 4 && w.endsWith('ies') ? w.slice(0, -3)
                : w.length > 4 && w.endsWith('ed') ? w.slice(0, -2)
                    : w.length > 4 && /(?:s|x|z|ch|sh)es$/.test(w) ? w.slice(0, -2)
                        : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1)
                            : w;
    if (bare.length < 3)
        return w;
    // (running and stopped come to run and stop)
    return bare.length > 3 && /([b-df-hj-np-tv-z])\1$/.test(bare) && bare !== w ? bare.slice(0, -1) : bare;
};
exports.stemOf = stemOf;
var recallStems = function (query) { return __spreadArray([], new Set(query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(function (one) { return one.length > 1; }).map(exports.stemOf)), true); };
exports.recallStems = recallStems;
var holdsStems = function (line, stems) {
    var low = line.toLowerCase();
    return stems.every(function (stem) { return low.includes(stem); });
};
exports.holdsStems = holdsStems;
// ---- What a task is told of its topic as it starts, with no word of it from the chat: which topic its instructions are about,
// that topic's page whole, and what is true of its repo now, read from git at that moment. A page says what was true when a task
// last wrote it (28 Nov: a page named 0.2.321 as the newest of 331 releases, and a post went out with a count from an older
// source), so a version, a count and a date are read, never remembered ----
// The repo's main, here and online, whichever names it has; and only its release commits, "<name> 1.2.3: what changed"
exports.MAIN_LOG = ['log', '--format=%cs%x09%<(70,trunc)%s%x09%an', '--glob=refs/heads/mai[n]', '--glob=refs/heads/maste[r]', '--glob=refs/remotes/origin/mai[n]', '--glob=refs/remotes/origin/maste[r]'];
exports.RELEASES_ONLY = ['-E', '--grep=^([A-Za-z][A-Za-z0-9 ._-]* )?v?[0-9]+\\.[0-9]+\\.[0-9]+[:,]'];
var RELEASE = /^(?:([A-Za-z][\w .-]*?) )?v?(\d+)\.(\d+)\.(\d+)[:,]/;
var releasesIn = function (log) {
    return log.split('\n').flatMap(function (line) {
        var _a;
        var _b = line.split('\t'), _c = _b[0], at = _c === void 0 ? '' : _c, _d = _b[1], subject = _d === void 0 ? '' : _d;
        var m = RELEASE.exec(subject);
        return m ? [{ at: at, name: (_a = m[1]) !== null && _a !== void 0 ? _a : '', parts: [Number(m[2]), Number(m[3]), Number(m[4])] }] : [];
    });
};
// The newest version of a repo and how many it has had: each version once, however many commits carry its number
var releasesOf = function (log) {
    var _a, _b, _c;
    var all = releasesIn(log);
    var versions = new Map();
    for (var _i = 0, _d = all.filter(function (one) { var _a; return one.name === ((_a = all[0]) === null || _a === void 0 ? void 0 : _a.name); }); _i < _d.length; _i++) {
        var one = _d[_i];
        if (!versions.has(one.parts.join('.')))
            versions.set(one.parts.join('.'), one);
    }
    var list = __spreadArray([], versions.values(), true).sort(function (a, b) { return b.parts[0] - a.parts[0] || b.parts[1] - a.parts[1] || b.parts[2] - a.parts[2]; });
    var top = list[0];
    if (!top)
        return undefined;
    return { name: (_b = (_a = all[0]) === null || _a === void 0 ? void 0 : _a.name) !== null && _b !== void 0 ? _b : '', version: top.parts.join('.'), at: top.at, count: list.length, since: (_c = list.map(function (one) { return one.at; }).sort()[0]) !== null && _c !== void 0 ? _c : top.at, thatDay: list.filter(function (one) { return one.at === top.at; }).length };
};
exports.releasesOf = releasesOf;
// The git calls that read a repo as a task starts. First what is online is fetched, so what a teammate pushed counts though nobody
// here pulled it; then main's releases, its newest commit, and the commits since the topic's notes were last touched (`since`, 0 for
// no notes), which the notes know nothing of unless a task here made them
exports.SINCE_MOST = 200;
var factCalls = function (repo, since) {
    var log = function () {
        var more = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            more[_i] = arguments[_i];
        }
        return __spreadArray(__spreadArray(['git', '-C', repo], exports.MAIN_LOG, true), more, true);
    };
    return { fetch: ['git', '-C', repo, 'fetch', '--quiet', '--no-tags', 'origin'], releases: log.apply(void 0, exports.RELEASES_ONLY), newest: log('-1'), since: since > 0 ? log('--no-merges', '-n', String(exports.SINCE_MOST), "--since=".concat(new Date(since).toISOString())) : [] };
};
exports.factCalls = factCalls;
// What main gained since a topic's notes were last touched: how many commits, by whom, and each one's newest that is no release
var gainedSince = function (log, since) {
    var _a;
    var rows = log.split('\n').flatMap(function (line) {
        var _a = line.split('\t'), _b = _a[0], at = _b === void 0 ? '' : _b, _c = _a[1], subject = _c === void 0 ? '' : _c, _d = _a[2], by = _d === void 0 ? '' : _d;
        return at && subject ? [{ subject: subject.trim(), by: by.trim() || 'someone' }] : [];
    });
    if (!rows.length || since <= 0)
        return '';
    var by = new Map();
    for (var _i = 0, rows_1 = rows; _i < rows_1.length; _i++) {
        var one = rows_1[_i];
        by.set(one.by, ((_a = by.get(one.by)) !== null && _a !== void 0 ? _a : 0) + 1);
    }
    var top = __spreadArray([], by, true).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
    var people = top.map(function (_a) {
        var name = _a[0], n = _a[1];
        return "".concat(name, " ").concat(n);
    }).join(', ');
    // (each person's newest that is no release, so the work of the one who made least is still named)
    var shown = top.map(function (_a) {
        var _b, _c;
        var name = _a[0];
        return "".concat(name, " \"").concat((_c = ((_b = rows.find(function (one) { return one.by === name && !RELEASE.test(one.subject); })) !== null && _b !== void 0 ? _b : rows.find(function (one) { return one.by === name; }))) === null || _c === void 0 ? void 0 : _c.subject, "\"");
    }).join(', ');
    return "Since this topic's notes were last touched, on ".concat(new Date(since).toISOString().slice(0, 10), ", main gained ").concat(rows.length >= exports.SINCE_MOST ? "over ".concat(exports.SINCE_MOST) : rows.length, " ").concat(rows.length === 1 ? 'commit' : 'commits', " (").concat(people, "), the newest of each: ").concat(shown, ". The notes hold only what tasks here recorded, so they know nothing of what someone else changed: look at what bears on your work with `git log` and `git diff` before you rely on them, and say in `add` what it changes.");
};
exports.gainedSince = gainedSince;
// What is true of a repo now, on one line, and under it what its main gained since the notes; nothing for a folder git says nothing of
var liveFacts = function (repo, releases, newest, gained) {
    var _a, _b;
    if (gained === void 0) { gained = ''; }
    var r = (0, exports.releasesOf)(releases);
    var _c = ((_a = newest.split('\n')[0]) !== null && _a !== void 0 ? _a : '').split('\t'), _d = _c[0], at = _d === void 0 ? '' : _d, _e = _c[1], subject = _e === void 0 ? '' : _e;
    var parts = [
        r ? "".concat(r.name ? "".concat(r.name, " ") : '').concat(r.version, " is the newest release on main, of ").concat(r.at, "; ").concat(r.count === 1 ? '1 release' : "".concat(r.count, " releases"), " since ").concat(r.since, ", ").concat(r.thatDay, " of them on ").concat(r.at) : '',
        // (said only when it is not that release itself)
        at && subject && !(r && ((_b = RELEASE.exec(subject)) === null || _b === void 0 ? void 0 : _b.slice(2).map(Number).join('.')) === r.version) ? "the newest commit on main is of ".concat(at, ": \"").concat(subject.trim(), "\"") : '',
    ].filter(Boolean);
    return parts.length ? "- ".concat(repo, ": ").concat(parts.join('; '), ".").concat(gained ? "\n  ".concat(gained) : '') : '';
};
exports.liveFacts = liveFacts;
// How far behind a page is: the newest version it names in the repo's own numbering, when that is older than the newest release
var pageBehind = function (page, releases) {
    var _a;
    var r = (0, exports.releasesOf)(releases);
    var _b = ((_a = r === null || r === void 0 ? void 0 : r.version) !== null && _a !== void 0 ? _a : '').split('.'), major = _b[0], minor = _b[1], patch = _b[2];
    if (!r || patch === undefined)
        return '';
    var named = __spreadArray([], (0, exports.withoutLatest)(page).matchAll(new RegExp("(?<![\\d.])".concat(major, "\\.").concat(minor, "\\.(\\d+)(?![\\d])"), 'g')), true).map(function (m) { return Number(m[1]); });
    var last = Math.max.apply(Math, __spreadArray([-1], named.filter(function (n) { return n <= Number(patch); }), false));
    var behind = Number(patch) - last;
    return last >= 0 && behind > 0 ? "Its page was last written at ".concat(major, ".").concat(minor, ".").concat(last, ", ").concat(behind === 1 ? '1 release' : "".concat(behind, " releases"), " ago") : '';
};
exports.pageBehind = pageBehind;
// The topics a task's title and instructions are about: those they name, by page or by name; else, at most three they share two
// words or more with (a topic's name counting twice and its folder's name three times), the likeliest first
var topicWords = function (text, left) { return new Set(slug(text).split('-').filter(function (word) { return word.length >= 4 && !left.has(word) && !['with', 'from', 'that', 'this', 'into', 'your', 'what', 'when', 'work', 'task', 'tasks', 'make', 'done'].includes(word); })); };
var topicsFor = function (title, prompt, list, person) {
    if (person === void 0) { person = ''; }
    var text = "".concat(title, "\n").concat(prompt.slice(0, 6000)).toLowerCase();
    var isWhole = function (name) {
        var _a, _b;
        var at = text.indexOf(name.toLowerCase());
        return name.length >= 4 && at >= 0 && !/[\p{L}\p{N}]/u.test((_a = text[at - 1]) !== null && _a !== void 0 ? _a : ' ') && !/[\p{L}\p{N}]/u.test((_b = text[at + name.length]) !== null && _b !== void 0 ? _b : ' ');
    };
    var byPage = list.filter(function (one) { return text.includes("streams/".concat(slug(one.name), ".md")); });
    var named = __spreadArray(__spreadArray([], byPage, true), list.filter(function (one) { return !byPage.includes(one) && isWhole(one.name); }), true).slice(0, 3);
    if (named.length)
        return { named: named, guessed: [] };
    var left = new Set(slug(person).split('-'));
    var words = topicWords(text, left);
    var guessed = list
        .map(function (one) {
        var _a;
        var folder = topicWords((_a = one.repo.split('/').at(-1)) !== null && _a !== void 0 ? _a : '', left);
        var strong = __spreadArray([], topicWords(one.name, left), true).filter(function (word) { return !folder.has(word); });
        var weak = __spreadArray([], topicWords(one.summary, left), true).filter(function (word) { return !folder.has(word) && !strong.includes(word); });
        var count = function (list) { return __spreadArray([], list, true).filter(function (word) { return words.has(word); }).length; };
        var shared = (count(folder) || (one.repo.length > 3 && text.includes(one.repo.toLowerCase())) ? 3 : 0) + count(strong) * 2 + count(weak);
        return { one: one, shared: shared };
    })
        .filter(function (_a) {
        var shared = _a.shared;
        return shared >= 2;
    })
        .sort(function (a, b) { return b.shared - a.shared; })
        .slice(0, 3)
        .map(function (_a) {
        var one = _a.one;
        return one;
    });
    return { named: [], guessed: guessed };
};
exports.topicsFor = topicsFor;
// The most of a page a task is handed whole
var PAGE_GIVEN = 12000;
var topicLine = function (one, dir) { return [one.name, one.repo || 'no folder', one.state || 'no state yet', "".concat(dir, "/streams/").concat(slug(one.name), ".md")].join(' | '); };
var startTold = function (named, guessed, facts, behind, page, dir) {
    var own = named[0];
    var now = facts.filter(Boolean);
    if (!own && !guessed.length && !now.length)
        return '';
    return __spreadArray(__spreadArray([
        'What Codopus read for you as this task started, without the chat:',
        own ? "- Your topic: ".concat(topicLine(own, dir), ". Record it under that name with `update` at the end.") : ''
    ], named.slice(1).map(function (one) { return "- Also named: ".concat(topicLine(one, dir)); }), true), [
        guessed.length ? "- Your instructions name no topic. They seem to be about ".concat(guessed.length === 1 ? 'this one' : 'one of these, the likeliest first', ": read its page before you start, and record it under that name with `update` at the end.\n").concat(guessed.map(function (one) { return "  - ".concat(topicLine(one, dir)); }).join('\n')) : '',
        now.length ? "- True now, read from git as you started:\n".concat(now.map(function (line) { return "  ".concat(line); }).join('\n')) : '',
        behind ? "- ".concat(behind, ": where it differs from these lines or from its own Latest block, they are right, and say in `add` at the end what in it no longer holds, and Codopus puts the page right.") : '',
        now.length ? '- A version, a count or a date in a topic\'s page, its history, a file of notes or an earlier result was true when it was written: these lines win over it. Any other figure that changes, read from its source as you use it, and say in your report where it came from.' : '',
        own && page.trim() ? "The page of \"".concat(own.name, "\", whole").concat(page.length > PAGE_GIVEN ? ' but for its end' : '', ", so do not read it again:\n\"\"\"\n").concat(page.slice(0, PAGE_GIVEN).trim(), "\n\"\"\"") : '',
    ], false).filter(Boolean).join('\n');
};
exports.startTold = startTold;
// ---- The texts a model is asked with to keep a topic's page: made short once it has grown, and brought up to date after each record ----
exports.PAGE_SYSTEM = "You keep the notes page of one topic of a person's work, which a fresh AI agent reads before it starts work on that topic. The page has grown too long; the whole of it is kept in the topic's history file, which agents search when they need the past. Write the new short page from it: plain markdown, at most 6000 characters, in this order:\n1. \"# <topic name>\" and one line on what the topic is for.\n2. Where things are: repos, branches that matter now, key folders and files, by full path or name.\n3. Now: the current state of each line of work, newest facts winning over older ones.\n4. Decided: standing decisions and the person's preferences an agent must not undo, with short quotes of their own words where they set a rule.\n5. Open: what is waiting, on whom, and the next step for each.\n6. Last line: \"History: everything before <date> is in <history file>; search it with recall or grep.\"\nKeep only what a fresh agent needs to start correctly. Never invent anything; where the page contradicts itself, the newest entry wins. Reply with the page and nothing else.";
// What brings a page up to date with what a task has just recorded
exports.PAGE_FRESH = "You keep the notes page of one topic of a person's work, which a fresh AI agent reads before it starts work on that topic. A task has just finished and recorded what it found, decided, built and left open. Bring the page up to date with that record: plain markdown, at most 6000 characters, in the page's own order (\"# <topic name>\" and one line on what the topic is for; Where things are; Now; Decided; Open; the History line).\nChange only what the record changes: put in what is new, and correct or take out what it made untrue or finished (an open point now done, a state that moved on, a branch merged or removed, a path that changed). Keep everything else word for word, above all Decided and the person's own words. Where the record and the page disagree, the record wins.\nName no version, count or other figure as the newest or the current one: the agent is given those, read live, as it starts, so take such a line out or say where the figure is read. A version may still name a dated event.\nWith no page yet, write one from the record, ending with \"History: streams/<file given>; search it with recall or grep.\" Never invent anything. Reply with the page and nothing else.";
