// Results: what each finished piece of work reported, kept for good with copies of the pictures it named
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
// ---- Reports: what each finished piece of work reported, kept for good with copies of the pictures it named ----
// One folder each under ~/.claude/codopus/reports: report.md, the text as the work wrote it and never rewritten; meta.json; the
// copies. A later look at the same subject is a new report beside the older one
// How many subjects the panel lists before "more", and at most after it; how many reports the chat is told of with each message
var REPORTS_TOLD = 8;
// What a report may name that is copied in beside it: pictures and pages, never data
var PICTURE = /\.(png|jpe?g|gif|webp|svg|pdf|html?)$/i;
// A folder a report names is copied, its pictures alone, only from where files are temporary: on Windows the engine's own (/tmp
// taken on the drive, C:/tmp/claude-0/...) and the person's own temporary folder (%TEMP%, C:/Users/x/AppData/Local/Temp)
var TEMP = /^\/(private\/)?(tmp|var\/folders)\/|^[A-Za-z]:\/(?:tmp|Users\/[^/]+\/AppData\/Local\/Temp)\//i;
// The most copies one report keeps, and how much of its text one drawing shows
var COPIES_KEPT = 40;
var REPORT_CHARS = 40000;
// A shorter answer with no picture is a confirmation, not a report worth coming back to
var REPORT_LEAST = 500;
// How much of the person's message a result keeps with it
var ASKED_KEPT = 4000;
// The panel draws a picture as a small copy inside an Svg, one at a time: one drawing holds 100,000 characters
var THUMB_BYTES = 36000;
var THUMB_SIZES = ['640', '480', '360'];
var RASTER = /\.(png|jpe?g|gif|webp)$/i;
var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var reports = atom({ plugin: 'codopus', key: 'reports' }, [], { shape: 'reports-1' });
// The text of each report open in a pane, as read when it opened: a report is never rewritten. The newest TEXTS_HELD are kept
var reportText = new Map();
// The folder this session started in
var cwd = '';
// A report the person's last message named: the work it starts was started from that report
var fromReport = '';
// What the mod itself sent the chat for the person, from a press on a report: it goes on as the person's own message
var sentForPerson = new Set();
var reportsDir = function () { return "".concat(dir, "/reports"); };
var reportPath = function (r) { return "".concat(reportsDir(), "/").concat(r.id); };
var two = function (n) { return String(n).padStart(2, '0'); };
// When a report was written, as a person writes it: "11 Nov, 14:20", with the year when it is not this one
var dated = function (at, now) {
    var d = new Date(at);
    var year = d.getFullYear() === new Date(now).getFullYear() ? '' : " ".concat(d.getFullYear());
    return "".concat(d.getDate(), " ").concat(MONTHS[d.getMonth()]).concat(year, ", ").concat(two(d.getHours()), ":").concat(two(d.getMinutes()));
};
// How old it is, in the largest unit that fits
var ago = function (at, now) {
    var minutes = Math.floor(Math.max(0, now - at) / 60000);
    var _a = [Math.floor(minutes / 60), Math.floor(minutes / 1440)], hours = _a[0], days = _a[1];
    return minutes < 1 ? 'just now' : minutes < 60 ? "".concat(minutes, "m ago") : hours < 24 ? "".concat(hours, "h ago") : days < 60 ? "".concat(days, "d ago") : "".concat(Math.floor(days / 30), " months ago");
};
// The questions a result kept from before still lists: a task asks before it finishes now, so they are shown with the result as
// plain text, with nothing to press
var waitsOf = function (r) { var _a; return (_a = r.waiting) !== null && _a !== void 0 ? _a : (r.question ? [{ text: r.question }] : []); };
// What each open result found, read from its text as it is drawn (tabs.tsx): the list keeps the finding its meta.json holds
var gists = new Map();
// Puts `key` in a Map as its newest and drops its oldest past `most`: what was dropped is read again when next needed
var heldIn = function (map, key, value, most) {
    map.delete(key);
    map.set(key, value);
    for (var _i = 0, _a = map.keys(); _i < _a.length; _i++) {
        var old = _a[_i];
        if (map.size <= most)
            break;
        map.delete(old);
    }
    return value;
};
var TEXTS_HELD = 5;
// A file a report names is a path inside its own folder: never absolute, never one that climbs out with .., whoever wrote it (a
// report another Mac handed over included)
var isInside = function (file) {
    return typeof file === 'string' &&
        Boolean(file) &&
        !isAbsPath(file) &&
        !file.startsWith('~') &&
        !file.includes('\0') &&
        // (on Windows a backslash parts a path too, and a drive's letter begins one of its own)
        !(isWindows && (file.includes('\\') || /^[A-Za-z]:/.test(file))) &&
        file.split('/').every(function (part) { return part !== '..' && part !== ''; });
};
// Each result as last read, with its folder's time then: a look every 20 seconds read every meta.json again, 1744 of them on 27 Nov.
// Now a look that finds the time of reports/ and of reports/_changed.json where they were ends there: only the two are asked.
// When either moved, only a new folder, one whose time moved, or one a chat on this Mac changed (each change is named in
// _changed.json) is read, and the list is written only when one of those differs. Every one is read again once in ten times
// REPORTS_WHOLE (on battery REPORTS_WHOLE_BATTERY), for a change made by hand, and when the Results tab is drawn over a minute
// after the last such read; another Mac's come with a whole read (macs.tsx). A disk that gives no time for the folder cannot
// say what moved: there every look lists it, and every one is read again once in REPORTS_WHOLE
var reportsRead = new Map();
var REPORTS_WHOLE = 60000;
var REPORTS_WHOLE_BATTERY = 180000;
var REPORTS_STALE = 60000;
var CHANGED_KEPT = 100;
var reportsWholeAt = -Infinity;
var reportsPassAt = -Infinity;
var reportsSeen = '';
var changedSeen = '';
// The list as this code last wrote it, never changed in place, and the mark written with each write of it: a mark that is not the
// one kept says the list kept is not this code's (a session begun again), and it is compared whole. Whatever needs the list takes
// it from here (ownReports), as each read of the whole list from the chat's state copies all of it; a drawing reads the mark alone
var reportsKept;
var ownReports = function ($, lit) { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
    switch (_c.label) {
        case 0:
            if (!reportsKept) return [3 /*break*/, 3];
            _b = lit;
            if (_b) return [3 /*break*/, 2];
            return [4 /*yield*/, $.clock.now()];
        case 1:
            _b = (_c.sent());
            _c.label = 2;
        case 2:
            _a = (_b, reportsKept);
            return [3 /*break*/, 5];
        case 3: return [4 /*yield*/, read($, reports)];
        case 4:
            _a = (reportsKept = _c.sent());
            _c.label = 5;
        case 5: return [2 /*return*/, (_a)];
    }
}); }); };
var reportsMarked = 0;
var reportsMark = atom({ plugin: 'codopus', key: 'reportsMark' }, 0, { shape: 'reports-mark-1' });
var changedPath = function () { return "".concat(reportsDir(), "/_changed.json"); };
// A result to read again at the next look, whatever its folder's time
var reportStale = function (id) {
    var was = reportsRead.get(id);
    if (was)
        was.mtime = NaN;
};
// A result this chat changed: read again here, and named for the other chats
var reportChanged = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var was, _a, _b, _c, _d, _e, _f, _g;
    var _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                reportStale(id);
                reportsSeen = '';
                _a = parsedOr;
                return [4 /*yield*/, readOr($, changedPath())];
            case 1:
                was = _a.apply(void 0, [_j.sent(), []]);
                _c = (_b = $.fs).write;
                _d = [changedPath()];
                _f = (_e = JSON).stringify;
                _g = [__spreadArray([], (Array.isArray(was) ? was : []).slice(-(CHANGED_KEPT - 1)), true)];
                _h = {};
                return [4 /*yield*/, nowOf($)];
            case 2: return [4 /*yield*/, _c.apply(_b, _d.concat([_f.apply(_e, [__spreadArray.apply(void 0, _g.concat([[(_h.at = _j.sent(), _h.id = id, _h)], false]))])])).catch(function () { return undefined; })];
            case 3:
                _j.sent();
                return [2 /*return*/];
        }
    });
}); };
var loadReports = function ($_1) {
    var args_1 = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        args_1[_i - 1] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1], args_1, true), void 0, function ($, isWhole) {
        var now, isFirst, _a, folder, log, at, seen, kept, _b, whole, _c, _d, one, changed, list, _e, _f, one, found, isMoved, _g, _h, entry, mtime, was, one, _j, _k, fresh, shown, _l, isWritten, _m, _o, _p, _q, _r;
        var _s, _t, _u, _v;
        if (isWhole === void 0) { isWhole = false; }
        return __generator(this, function (_w) {
            switch (_w.label) {
                case 0: return [4 /*yield*/, nowOf($)];
                case 1:
                    now = _w.sent();
                    isFirst = !reportsRead.size;
                    return [4 /*yield*/, Promise.all([reportsDir(), changedPath()].map(function (path) { return $.fs.stat(path).catch(function () { return undefined; }); }))];
                case 2:
                    _a = _w.sent(), folder = _a[0], log = _a[1];
                    at = (_s = folder === null || folder === void 0 ? void 0 : folder.mtimeMs) !== null && _s !== void 0 ? _s : 0;
                    seen = "".concat(at, ":").concat((_t = log === null || log === void 0 ? void 0 : log.mtimeMs) !== null && _t !== void 0 ? _t : 0, ":").concat((_u = log === null || log === void 0 ? void 0 : log.size) !== null && _u !== void 0 ? _u : 0);
                    _b = reportsKept;
                    if (!_b) return [3 /*break*/, 4];
                    return [4 /*yield*/, read($, reportsMark)];
                case 3:
                    _b = (_w.sent()) === reportsMarked;
                    _w.label = 4;
                case 4:
                    kept = _b ? reportsKept : undefined;
                    whole = isWhole || !kept || now < reportsWholeAt || now - reportsWholeAt >= (at ? 10 : 1) * (isOnBattery ? REPORTS_WHOLE_BATTERY : REPORTS_WHOLE);
                    reportsPassAt = now;
                    if (kept && !whole && at && seen === reportsSeen)
                        return [2 /*return*/, kept];
                    reportsSeen = seen;
                    if (whole) {
                        for (_c = 0, _d = reportsRead.values(); _c < _d.length; _c++) {
                            one = _d[_c];
                            one.mtime = NaN;
                        }
                        reportsWholeAt = now;
                    }
                    return [4 /*yield*/, readOr($, changedPath())];
                case 5:
                    changed = _w.sent();
                    if (changed !== changedSeen) {
                        list = parsedOr(changed, []);
                        for (_e = 0, _f = Array.isArray(list) ? list : []; _e < _f.length; _e++) {
                            one = _f[_e];
                            if (typeof (one === null || one === void 0 ? void 0 : one.id) === 'string')
                                reportStale(one.id);
                        }
                        changedSeen = changed;
                    }
                    found = [];
                    isMoved = false;
                    _g = 0;
                    return [4 /*yield*/, $.fs.list(reportsDir()).catch(function () { return []; })];
                case 6:
                    _h = _w.sent();
                    _w.label = 7;
                case 7:
                    if (!(_g < _h.length)) return [3 /*break*/, 12];
                    entry = _h[_g];
                    if (entry.kind !== 'dir' || entry.name.startsWith('_'))
                        return [3 /*break*/, 11];
                    mtime = (_v = entry.mtimeMs) !== null && _v !== void 0 ? _v : 0;
                    was = reportsRead.get(entry.name);
                    if (was && was.mtime === mtime) {
                        found.push(was.one);
                        return [3 /*break*/, 11];
                    }
                    _w.label = 8;
                case 8:
                    _w.trys.push([8, 10, , 11]);
                    _k = (_j = JSON).parse;
                    return [4 /*yield*/, readOr($, "".concat(reportsDir(), "/").concat(entry.name, "/meta.json"))];
                case 9:
                    one = _k.apply(_j, [_w.sent()]);
                    if (one.id !== entry.name || !one.title)
                        return [3 /*break*/, 11];
                    fresh = __assign(__assign({}, one), { subject: one.subject || one.title, gist: one.gist || '', files: Array.isArray(one.files) ? one.files.filter(isInside) : [] });
                    shown = was && JSON.stringify(was.one) === JSON.stringify(fresh) ? was.one : fresh;
                    if (shown === fresh)
                        isMoved = true;
                    reportsRead.set(entry.name, { mtime: mtime, one: shown });
                    found.push(shown);
                    return [3 /*break*/, 11];
                case 10:
                    _l = _w.sent();
                    return [3 /*break*/, 11];
                case 11:
                    _g++;
                    return [3 /*break*/, 7];
                case 12:
                    // (a look that began before this one and ended after it has written since: its list is the one kept)
                    kept = reportsKept === kept ? kept : undefined;
                    if (kept && !isMoved && found.length === kept.length)
                        return [2 /*return*/, kept];
                    found.sort(function (a, b) { return b.at - a.at; });
                    _m = (kept && !isFirst);
                    if (_m) return [3 /*break*/, 16];
                    _o = JSON.stringify(found);
                    _q = (_p = JSON).stringify;
                    if (!(kept !== null && kept !== void 0)) return [3 /*break*/, 13];
                    _r = kept;
                    return [3 /*break*/, 15];
                case 13: return [4 /*yield*/, read($, reports)];
                case 14:
                    _r = (_w.sent());
                    _w.label = 15;
                case 15:
                    _m = _o !== _q.apply(_p, [_r]);
                    _w.label = 16;
                case 16:
                    isWritten = _m;
                    reportsKept = found;
                    if (!isWritten) return [3 /*break*/, 18];
                    return [4 /*yield*/, update($, reports, function () { return found; })
                        // The mark moves with every write of the list, so a drawing that read only the mark is drawn again
                    ];
                case 17:
                    _w.sent();
                    _w.label = 18;
                case 18:
                    if (!(isWritten || !kept)) return [3 /*break*/, 20];
                    return [4 /*yield*/, update($, reportsMark, function () { return (reportsMarked = Math.max(now, reportsMarked + 1)); })];
                case 19:
                    _w.sent();
                    _w.label = 20;
                case 20: return [2 /*return*/, found];
            }
        });
    });
};
// The Results tab, drawn: every result is read again when the last such read is over a minute old, outside the drawing
var isReportsLook = false;
var reportsLooked = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = isReportsLook;
                if (_a) return [3 /*break*/, 2];
                return [4 /*yield*/, nowOf($)];
            case 1:
                _a = (_b.sent()) - reportsWholeAt < REPORTS_STALE;
                _b.label = 2;
            case 2:
                if (_a)
                    return [2 /*return*/];
                isReportsLook = true;
                return [4 /*yield*/, loadReports($, true).finally(function () { return (isReportsLook = false); })];
            case 3:
                _b.sent();
                return [2 /*return*/];
        }
    });
}); };
// A path as the mod keeps it: a Windows one with forward slashes, and Git's bash's /c/x as C:/x
var keptPath = function (path) {
    var _a;
    var one = slashed(path);
    return isWindows && /^\/[A-Za-z]\//.test(one) ? "".concat((_a = one[1]) === null || _a === void 0 ? void 0 : _a.toUpperCase(), ":").concat(one.slice(2)) : one;
};
// Each path as the text has it (`written`), with the path it names as the mod keeps it
var pathsWritten = function (text) {
    var all = isWindows ? [PATH_LINE, DRIVE_LINE, PATH_TICKED, DRIVE_TICKED, PATH_SPACED, DRIVE_SPACED, PATH_PLAIN, DRIVE_PLAIN] : [PATH_LINE, PATH_TICKED, PATH_SPACED, PATH_PLAIN];
    var found = all.flatMap(function (re) { return __spreadArray([], text.matchAll(re), true).map(function (one) { var _a, _b; return ({ at: one.index + one[0].indexOf((_a = one[1]) !== null && _a !== void 0 ? _a : one[0]), written: ((_b = one[1]) !== null && _b !== void 0 ? _b : one[0]).replace(/[.:!?]+$/, '').replace(/[\\/]$/, '') }); }); });
    found.sort(function (a, b) { return a.at - b.at || b.written.length - a.written.length; });
    // (on Windows /Users/x inside C:/Users/x is the drive's path, found whole)
    var seen = new Set();
    return found
        .filter(function (one) { return !(isWindows && /[A-Za-z]:$/.test(text.slice(Math.max(0, one.at - 2), one.at))); })
        .filter(function (one) { return !seen.has(one.written) && (seen.add(one.written), true); }).map(function (one) { return ({ written: one.written, path: keptPath(one.written) }); });
};
var namedPaths = function (text) { return __spreadArray([], new Set(pathsWritten(text).map(function (one) { return one.path; })), true); };
// What a report found, in plain words: its first sentences that say something. A heading, a path, a line that only leads in to
// what follows ("Here is the sheet:", "The answer is back. As it came:") or repeats the title says nothing
var gistOf = function (text, title) {
    var _a;
    if (title === void 0) { title = ''; }
    var lead = /^(here is|here are|here's|as it came)\b|\b(is|are) back\b[^.]{0,30}\.?$/i;
    // Its sentences paragraph by paragraph; the finding is taken from the first paragraph that says something, so the list or
    // table after it is never glued on
    var paragraphs = text.split(/\n\s*\n/).map(function (part) {
        return part
            .split('\n')
            .filter(function (line) { return !/^\s*(#|```|\|)/.test(line) && !/^\s*(?:\/|[A-Za-z]:[\\/])\S+$/.test(line.trim()) && !/^\s*(?:[-*]|\d+\.)\s/.test(line); })
            .map(function (line) { return oneLine(line.replace(/[*_`>]/g, '')); })
            .filter(function (line) { return line.length > 20 && slug(line) !== slug(title); })
            .flatMap(function (line) { return line.split(/(?<=[.!?:])\s+(?=[A-Z0-9“"])/); })
            // A short line that ends in a colon only leads in to what follows; a long one says something
            .filter(function (one) { return !(one.trim().endsWith(':') && one.trim().length < 40); })
            .map(function (one) { return one.trim().replace(/:$/, '.'); })
            .filter(function (one) { return one.length > 12 && !one.endsWith('?') && !lead.test(one) && !namedPaths(one).length && /[.!)”"]$/.test(one); });
    });
    var found = '';
    for (var _i = 0, _b = (_a = paragraphs.find(function (part) { return part.length; })) !== null && _a !== void 0 ? _a : []; _i < _b.length; _i++) {
        var one = _b[_i];
        if (found && found.length + one.length > 200)
            break;
        found = found ? "".concat(found, " ").concat(one) : one;
    }
    return found;
};
// Copies the pictures and pages a report names into its folder: a file wherever it is, and from a temporary folder it names,
// that folder's pictures. Answers the copies by their path in the folder
var copyNamed = function ($, text, into) { return __awaiter(_this, void 0, void 0, function () {
    var copies, copy, _i, _a, path, stat, r, _b, _c, file;
    var _this = this;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                copies = [];
                copy = function (from, name) { return __awaiter(_this, void 0, void 0, function () {
                    var to, _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                if (copies.length >= COPIES_KEPT || copies.includes(name))
                                    return [2 /*return*/];
                                to = "".concat(into, "/").concat(name);
                                return [4 /*yield*/, runOn($, ['mkdir', '-p', to.slice(0, to.lastIndexOf('/'))])
                                    // A copy that shares the file's space until either changes, where the disk allows it (the Mac's), so the same picture in a task's
                                    // several results takes its room once; elsewhere a plain copy
                                ];
                            case 1:
                                _b.sent();
                                return [4 /*yield*/, runOn($, ['cp', '-cp', from, to]).catch(function () { return ({ exitCode: 1 }); })];
                            case 2:
                                _a = (_b.sent()).exitCode === 0;
                                if (_a) return [3 /*break*/, 4];
                                return [4 /*yield*/, runOn($, ['cp', '-p', from, to])];
                            case 3:
                                _a = (_b.sent()).exitCode === 0;
                                _b.label = 4;
                            case 4:
                                // A copy that shares the file's space until either changes, where the disk allows it (the Mac's), so the same picture in a task's
                                // several results takes its room once; elsewhere a plain copy
                                if (_a)
                                    copies.push(name);
                                return [2 /*return*/];
                        }
                    });
                }); };
                _i = 0, _a = namedPaths(text);
                _d.label = 1;
            case 1:
                if (!(_i < _a.length)) return [3 /*break*/, 10];
                path = _a[_i];
                return [4 /*yield*/, $.fs.stat(path).catch(function () { return undefined; })];
            case 2:
                stat = _d.sent();
                if (!((stat === null || stat === void 0 ? void 0 : stat.kind) === 'file' && PICTURE.test(path))) return [3 /*break*/, 4];
                return [4 /*yield*/, copy(path, fileName(path))];
            case 3:
                _d.sent();
                return [3 /*break*/, 9];
            case 4:
                if (!((stat === null || stat === void 0 ? void 0 : stat.kind) === 'dir' && TEMP.test(path) && path.includes('/scratchpad/'))) return [3 /*break*/, 9];
                return [4 /*yield*/, runOn($, ['find', path, '-maxdepth', '2', '-type', 'f'])];
            case 5:
                r = _d.sent();
                _b = 0, _c = rows(r.stdout).filter(function (one) { return PICTURE.test(one); }).sort();
                _d.label = 6;
            case 6:
                if (!(_b < _c.length)) return [3 /*break*/, 9];
                file = _c[_b];
                return [4 /*yield*/, copy(file, "".concat(fileName(path), "/").concat(file.slice(path.length + 1)))];
            case 7:
                _d.sent();
                _d.label = 8;
            case 8:
                _b++;
                return [3 /*break*/, 6];
            case 9:
                _i++;
                return [3 /*break*/, 1];
            case 10: return [2 /*return*/, copies];
        }
    });
}); };
// The kinds of agent that are tasks with a card of their own: Codopus's own tasks, a general one, a copy of the chat
var WAITS_KINDS = new Set(['codopus:task', 'codopus:quick', 'claudopus:task', 'claudopus:quick', 'general-purpose', 'fork']);
// Keeps what a finished piece of work reported, once
// (`isPart`: a part a task handed in while at work, kept however short, as the task chose to hand it in)
var saveReport = function ($_1, card_1, text_1) {
    var args_1 = [];
    for (var _i = 3; _i < arguments.length; _i++) {
        args_1[_i - 3] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, card_1, text_1], args_1, true), void 0, function ($, card, text, isPart) {
        var one, isKept, kept, marked, at, title, stamp, base, ids, id, into, chat, files, report, _a;
        var _b;
        var _c, _d, _e, _f, _g, _h;
        if (isPart === void 0) { isPart = false; }
        return __generator(this, function (_j) {
            switch (_j.label) {
                case 0: return [4 /*yield*/, read($, todos)];
                case 1:
                    one = (_c = (_j.sent()).find(function (todo) { return todo.id === card.id; })) !== null && _c !== void 0 ? _c : card;
                    isKept = isPart || text.trim().length >= REPORT_LEAST || namedPaths(text).some(function (path) { return PICTURE.test(path); });
                    return [4 /*yield*/, loadReports($)];
                case 2:
                    kept = _j.sent();
                    marked = mark(text);
                    // The same report again is no newer result
                    if (!isKept || kept.some(function (r) { return r.agent === one.id && r.mark === marked; }))
                        return [2 /*return*/];
                    return [4 /*yield*/, nowOf($)];
                case 3:
                    at = _j.sent();
                    title = cut(one.title || quoted(one.words, 60) || 'Report', 70);
                    stamp = new Date(at).toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
                    base = "".concat(stamp, "-").concat(slug(title).slice(0, 40) || 'report');
                    ids = __spreadArray([base, "".concat(base, "-").concat(slug(one.id).slice(0, 8))], [2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return "".concat(base, "-").concat(slug(one.id).slice(0, 8), "-").concat(n); }), true);
                    id = (_d = ids.find(function (name) { return !kept.some(function (r) { return r.id === name; }); })) !== null && _d !== void 0 ? _d : "".concat(base, "-").concat(mark(one.id + String(at)).replace(/\D/g, '').slice(-8));
                    into = "".concat(reportsDir(), "/").concat(id);
                    return [4 /*yield*/, read($, me)];
                case 4:
                    chat = _j.sent();
                    return [4 /*yield*/, $.fs.write("".concat(dir, "/reports/").concat(id, "/report.md"), "".concat(text.trim(), "\n"))];
                case 5:
                    _j.sent();
                    return [4 /*yield*/, copyNamed($, text, into).catch(function (err) { return (void log($, "pictures of report ".concat(id, " not copied: ").concat(String(err))), []); })];
                case 6:
                    files = _j.sent();
                    return [4 /*yield*/, makeThumbs($, { id: id, files: files }).catch(function (err) { return log($, "small copies of report ".concat(id, " not made: ").concat(String(err))); })];
                case 7:
                    _j.sent();
                    _b = { id: id, title: title, subject: oneLine(one.subject || title), at: at, chat: chat.title, chatId: chat.id };
                    return [4 /*yield*/, readIndex($)];
                case 8:
                    _a = [(
                        // The folder of the subject the work recorded, which need not be the chat's own
                        _b.folder = (_g = [(_f = (_e = (_j.sent()).find(function (s) { return one.subject && slug(s.name) === slug(one.subject); })) === null || _e === void 0 ? void 0 : _e.repo) !== null && _f !== void 0 ? _f : ''].find(function (repo) { return isAbsPath(repo); })) !== null && _g !== void 0 ? _g : cwd, _b.gist = gistOf(text, title), _b.files = files, _b)];
                    return [4 /*yield*/, listMade($, one, text)
                            .then(function (made) { return ({ made: made }); })
                            .catch(function (err) { return (void log($, "files of report ".concat(id, " not listed: ").concat(String(err))), {}); })];
                case 9:
                    report = __assign.apply(void 0, [__assign.apply(void 0, [__assign.apply(void 0, [__assign.apply(void 0, _a.concat([(_j.sent())])), { agent: one.id, mark: marked }]), (one.from ? { from: one.from } : {})]), (one.words.trim() ? { asked: cut(one.words.trim(), ASKED_KEPT) } : {})]);
                    return [4 /*yield*/, $.fs.write("".concat(dir, "/reports/").concat(id, "/meta.json"), "".concat(JSON.stringify(report, null, 2), "\n"))];
                case 10:
                    _j.sent();
                    return [4 /*yield*/, reportChanged($, id)];
                case 11:
                    _j.sent();
                    return [4 /*yield*/, loadReports($)
                        // and goes into the queue of progress/, which makes it its area's entry (progress.tsx)
                    ];
                case 12:
                    _j.sent();
                    // and goes into the queue of progress/, which makes it its area's entry (progress.tsx)
                    queueSoon($, { kind: 'result', task: one.id, report: id, title: title, topic: (_h = one.subject) !== null && _h !== void 0 ? _h : '', files: files.filter(function (file) { return PICTURE.test(file); }), text: text });
                    return [2 /*return*/];
            }
        });
    });
};
// The small copy of a picture the panel draws, kept beside the report
var thumbPath = function (r, file) { return "".concat(reportPath(r), "/thumbs/").concat(file.replaceAll('/', '--'), ".jpg"); };
var makeThumbs = function ($, r) { return __awaiter(_this, void 0, void 0, function () {
    var _i, _a, file, to, _b, THUMB_SIZES_1, size;
    var _c, _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                _i = 0, _a = r.files.filter(function (one) { return RASTER.test(one) && isInside(one); });
                _e.label = 1;
            case 1:
                if (!(_i < _a.length)) return [3 /*break*/, 10];
                file = _a[_i];
                to = thumbPath(r, file);
                return [4 /*yield*/, $.fs.exists(to)];
            case 2:
                if (_e.sent())
                    return [3 /*break*/, 9];
                return [4 /*yield*/, runOn($, ['sh', '-c', INSIDE, 'sh', "".concat(reportPath(r), "/").concat(file), reportPath(r)]).catch(function () { return ({ exitCode: 1 }); })];
            case 3:
                if ((_e.sent()).exitCode !== 0)
                    return [3 /*break*/, 9];
                return [4 /*yield*/, runOn($, ['mkdir', '-p', "".concat(reportPath(r), "/thumbs")])];
            case 4:
                _e.sent();
                _b = 0, THUMB_SIZES_1 = THUMB_SIZES;
                _e.label = 5;
            case 5:
                if (!(_b < THUMB_SIZES_1.length)) return [3 /*break*/, 9];
                size = THUMB_SIZES_1[_b];
                return [4 /*yield*/, runOn($, [sips($), '-Z', size, '-s', 'format', 'jpeg', '-s', 'formatOptions', '55', "".concat(reportPath(r), "/").concat(file), '--out', to])];
            case 6:
                _e.sent();
                return [4 /*yield*/, $.fs.stat(to).catch(function () { return undefined; })];
            case 7:
                if (((_d = (_c = (_e.sent())) === null || _c === void 0 ? void 0 : _c.size) !== null && _d !== void 0 ? _d : Infinity) <= THUMB_BYTES)
                    return [3 /*break*/, 9];
                _e.label = 8;
            case 8:
                _b++;
                return [3 /*break*/, 5];
            case 9:
                _i++;
                return [3 /*break*/, 1];
            case 10: return [2 /*return*/];
        }
    });
}); };
// A small copy as an Svg the panel can draw, with its size; nothing for one too big or missing
var DRAWN_HELD = 60;
var drawn = new Map();
var thumbOf = function ($, path) { return __awaiter(_this, void 0, void 0, function () {
    var had, one, read_1, sized, width, height, _a;
    var _b, _c, _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                had = drawn.get(path);
                if (had)
                    return [2 /*return*/, heldIn(drawn, path, had, DRAWN_HELD)];
                one = null;
                _f.label = 1;
            case 1:
                _f.trys.push([1, 4, , 5]);
                return [4 /*yield*/, $.fs.read(path, { as: 'bytes' })];
            case 2:
                read_1 = (_f.sent());
                return [4 /*yield*/, runOn($, [sips($), '-g', 'pixelWidth', '-g', 'pixelHeight', path])];
            case 3:
                sized = (_f.sent()).stdout;
                width = Number((_c = (_b = /pixelWidth:\s*(\d+)/.exec(sized)) === null || _b === void 0 ? void 0 : _b[1]) !== null && _c !== void 0 ? _c : 0);
                height = Number((_e = (_d = /pixelHeight:\s*(\d+)/.exec(sized)) === null || _d === void 0 ? void 0 : _d[1]) !== null && _e !== void 0 ? _e : 0);
                if (width && height && read_1.base64.length < 50000) {
                    one = {
                        source: "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"".concat(width, "\" height=\"").concat(height, "\" viewBox=\"0 0 ").concat(width, " ").concat(height, "\"><image href=\"data:image/jpeg;base64,").concat(read_1.base64, "\" width=\"").concat(width, "\" height=\"").concat(height, "\"/></svg>"),
                        width: width,
                        height: height,
                    };
                }
                return [3 /*break*/, 5];
            case 4:
                _a = _f.sent();
                one = null;
                return [3 /*break*/, 5];
            case 5:
                // One not there yet is looked for again at the next drawing; the newest DRAWN_HELD are kept, an older one read again
                if (one)
                    heldIn(drawn, path, one, DRAWN_HELD);
                return [2 /*return*/, one];
        }
    });
}); };
// Changes what is kept beside a report, never its text
// One change at a time, each made from what is stored then, so two answers close together both stay
var marking = Promise.resolve();
var markReport = function ($, r, patch) {
    var run = marking.then(function () { return __awaiter(_this, void 0, void 0, function () {
        var stored, _a, _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    _a = [__assign({}, r)];
                    _c = (_b = JSON).parse;
                    return [4 /*yield*/, readOr($, "".concat(reportPath(r), "/meta.json"))];
                case 1:
                    stored = __assign.apply(void 0, _a.concat([_c.apply(_b, [(_d.sent()) || '{}'])]));
                    return [4 /*yield*/, $.fs.write("".concat(dir, "/reports/").concat(r.id, "/meta.json"), "".concat(JSON.stringify(__assign(__assign({}, stored), (typeof patch === 'function' ? patch(stored) : patch)), null, 2), "\n"))];
                case 2:
                    _d.sent();
                    return [4 /*yield*/, reportChanged($, r.id)];
                case 3:
                    _d.sent();
                    return [4 /*yield*/, loadReports($)];
                case 4:
                    _d.sent();
                    return [2 /*return*/];
            }
        });
    }); });
    marking = run.catch(function () { return undefined; });
    return run;
};
// What the chat is told of with each message: the newest results, so a question one answers is answered from it. One put away is
// left out
// One task's results handed in again (a part, then the whole; a second round) are told once, the newest (the list is newest first)
var newestPerTask = function (all) {
    var told = new Set();
    return all.filter(function (r) { return !r.archived && !(r.agent && told.has(r.agent)) && (r.agent ? told.add(r.agent) : true); });
};
var reportsTold = function (all, now, list) {
    if (list === void 0) { list = newestPerTask(all); }
    return list.length
        ? "Results saved (what finished tasks left for ".concat(who(), " to read or act on), newest first (title \u00B7 topic \u00B7 when \u00B7 its file):\n").concat(list
            .slice(0, REPORTS_TOLD)
            .map(function (r) { return "- ".concat([cut(r.title, 70), cut(r.subject, 40), "".concat(dated(r.at, now), " (").concat(ago(r.at, now), ")"), "".concat(reportPath(r), "/report.md")].join(' · ')); })
            .join('\n'))
        : '';
};
// Sends the chat a message from the panel about what the person pressed or replied there: it starts work as a message of
// theirs does, framed by the engine as the mod's and worded as the panel's, never as words the person typed
var sendForPerson = function ($, text) { return __awaiter(_this, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                sentForPerson.add(text);
                return [4 /*yield*/, $.prompt.submit({ text: text }).catch(function (err) { return log($, "message from a report not sent: ".concat(String(err))); })];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
