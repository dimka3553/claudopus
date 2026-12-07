// The Progress tab, Stats and the leaderboard chosen at its top (tabs.tsx). Its own page: one month of each goal's results as squares under the north star at the top, each area as a row under its goal, and an area's own page with its
// timeline. Read from the progress folder (progress.tsx) and drawn by mods/codopus/hooks/progress-page.tsx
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
var PROGRESS_PANE = 'progress';
var PROGRESS_TITLE = 'Progress';
var progressPictures = function (data, entry) {
    return entry.pictures.flatMap(function (path) {
        var _a;
        var r = data.reports.get(path.startsWith("".concat(reportsDir(), "/")) ? ((_a = path.slice(reportsDir().length + 1).split('/')[0]) !== null && _a !== void 0 ? _a : '') : entry.report);
        var full = !r ? '' : isAbsPath(path) ? slashed(path) : "".concat(reportPath(r), "/").concat(path);
        var thumb = full && RASTER.test(full) && isInside(full.slice(reportPath(r).length + 1)) ? entryThumb(full) : '';
        return r && thumb ? [{ key: full, report: r, thumb: thumb }] : [];
    });
};
var progressRead = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _a, picture, areas, kept, cards, sorting, since, entries, _b;
    var _this = this;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, Promise.all([readPicture($), readAreas($), read($, reports), read($, todos), readSorting($), installedAt($)])];
            case 1:
                _a = _c.sent(), picture = _a[0], areas = _a[1], kept = _a[2], cards = _a[3], sorting = _a[4], since = _a[5];
                _b = Map.bind;
                return [4 /*yield*/, Promise.all(areas.map(function (area) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                _a = [area.id];
                                return [4 /*yield*/, readEntries($, area.id)];
                            case 1: return [2 /*return*/, _a.concat([_b.sent()])];
                        }
                    }); }); }))];
            case 2:
                entries = new (_b.apply(Map, [void 0, _c.sent()]))();
                return [2 /*return*/, {
                        star: picture.star.text,
                        stars: picture.stars,
                        goals: goalsOf(picture),
                        areas: areas,
                        entries: entries,
                        // (a task of this chat at work, as areasBeingBuilt counts them)
                        working: new Set(cards.filter(function (card) { return !card.parentId && !card.chat && card.status === 'working'; }).map(function (card) { return card.id; })),
                        reports: new Map(kept.map(function (r) { return [r.id, r]; })),
                        sorting: sorting,
                        since: since,
                    }];
        }
    });
}); };
// The small copy a row shows, made once from the result's own (makeThumbs): about 4,000 characters, where that one is 40,000
var thumbsAsked = new Set();
var smallThumbOf = function ($, ref) { return __awaiter(_this, void 0, void 0, function () {
    var small;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                small = ref.thumb.replace(/\.jpg$/, '.small.jpg');
                return [4 /*yield*/, $.fs.exists(small)];
            case 1:
                if (_a.sent())
                    return [2 /*return*/, thumbOf($, small)];
                return [4 /*yield*/, $.fs.exists(ref.thumb)];
            case 2:
                if (!(_a.sent()))
                    return [2 /*return*/, (askThumbs($, ref.report), null)];
                return [4 /*yield*/, runOn($, [sips($), '-Z', '160', '-s', 'format', 'jpeg', '-s', 'formatOptions', '50', ref.thumb, '--out', small]).catch(function () { return undefined; })];
            case 3:
                _a.sent();
                return [4 /*yield*/, $.fs.exists(small)];
            case 4: return [2 /*return*/, (_a.sent()) ? thumbOf($, small) : null];
        }
    });
}); };
var largeThumbOf = function ($, ref) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
    switch (_a.label) {
        case 0: return [4 /*yield*/, $.fs.exists(ref.thumb)];
        case 1: return [2 /*return*/, ((_a.sent()) ? thumbOf($, ref.thumb) : (askThumbs($, ref.report), null))
            // A result whose small copies were never made has them made once, then the page is drawn again
        ];
    }
}); }); };
// A result whose small copies were never made has them made once, then the page is drawn again
var askThumbs = function ($, r) {
    if (thumbsAsked.has(r.id))
        return;
    thumbsAsked.add(r.id);
    void makeThumbs($, r)
        .then(function () { return drawAgain($); })
        .catch(function (err) { return log($, "small copies of report ".concat(r.id, " not made: ").concat(String(err))); });
};
// The pictures one drawing will want, loaded before it is made
var picturesWanted = function (data, now) {
    var _a;
    var first = function (list) { return list.map(function (one) { return progressPictures(data, one)[0]; }).filter(function (ref) { return Boolean(ref); }); };
    var area = data.areas.find(function (one) { return one.id === progressView.area; });
    // (each area's box shows its newest picture, an earlier month's box that month's own)
    var month = monthOf(now, progressView.month);
    var shown = function (list) { return (progressView.month ? list.filter(function (one) { return Date.parse(one.at) >= month.first.getTime() && Date.parse(one.at) < month.next.getTime(); }) : list); };
    if (!area)
        return { small: data.areas.flatMap(function (one) { var _a; return first(shown((_a = data.entries.get(one.id)) !== null && _a !== void 0 ? _a : [])).slice(0, 1); }), large: [] };
    var entries = (_a = data.entries.get(area.id)) !== null && _a !== void 0 ? _a : [];
    var days = daysOf(entries, data.working, now).slice(0, progressView.daysShown);
    return { small: progressView.drawer === 'pictures' ? entries.flatMap(function (one) { return progressPictures(data, one); }).slice(0, 24) : [], large: first(days.flatMap(function (d) { return __spreadArray(__spreadArray([], d.asides, true), d.milestones, true); })).slice(0, progressView.pictures) };
};
// What the tab shows below its switch; its button shows its own page
var progressShows = 'progress';
var showProgress = function ($, one) {
    ;
    ((presses += 1), (progressShows = one));
    if (one === 'stats')
        void statsRead($, statsShown.scope).catch(function (err) { return log($, "stats not read: ".concat(String(err))); });
    if (one === 'board')
        void readBoard($).catch(function (err) { return log($, "leaderboard not read: ".concat(String(err))); });
    drawAgain($);
};
var openProgress = function ($) { return __awaiter(_this, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                presses += 1;
                ((progressView.area = ''), (progressShows = 'progress'));
                drawAgain($);
                return [4 /*yield*/, front($, PROGRESS_PANE, PROGRESS_TITLE)];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
var progressButton = function ($, ui, isKeyed) {
    if (isKeyed === void 0) { isKeyed = false; }
    return (<ui.Box key="progress-button" flexShrink={0}>
    <ui.Button key={"progress-open-".concat(presses)} label="Progress" hotkey={isKeyed ? 'p' : undefined} plain={isKeyed ? true : undefined} onPress={function () { return void openProgress($).catch(function (err) { return log($, "progress not opened: ".concat(String(err))); }); }}/>
  </ui.Box>);
};
// What a press does, then the page drawn again. Pick up again starts a task itself, told the result set aside
var progressActs = function ($) {
    var again = function () { return ((presses += 1), drawAgain($)); };
    var flip = function (set, key) { return (set.has(key) ? set.delete(key) : set.add(key)); };
    return {
        open: function (area) { return ((progressView.area = area), (progressView.daysShown = 5), (progressView.drawer = ''), (progressView.pictures = PROGRESS_PICTURES_MOST), again()); },
        back: function () { return ((progressView.area = ''), (progressView.pictures = PROGRESS_PICTURES_MOST), again()); },
        all: function () { return ((progressView.isAllOpen = !progressView.isAllOpen), again()); },
        other: function () { return ((progressView.isOtherOpen = !progressView.isOtherOpen), again()); },
        month: function (by) { return ((progressView.month = Math.max(0, progressView.month + by)), again()); },
        day: function (key) { return (flip(progressView.days, key), again()); },
        pickUp: function (entry) { return void panelStart($, pickUpTask(entry, reportsDir(), who(true)), pickUpText(entry, reportsDir())).catch(function (err) { return log($, "not picked up again: ".concat(String(err))); }); },
        result: function (id) { return openReport($, id); },
        more: function () { return ((progressView.daysShown += 5), (progressView.pictures = PROGRESS_PICTURES_MOST), again()); },
        drawer: function (name) { return ((progressView.drawer = progressView.drawer === name ? '' : name), (progressView.drawerMost = 60), again()); },
        drawerMore: function () { return ((progressView.drawerMost += 60), again()); },
    };
};
// The tab's drawing, `width` pixels wide; pictures, then rows, are taken out until it fits what the app draws (drawingFits)
var progressTab = function ($, ui, width, rows) { return __awaiter(_this, void 0, void 0, function () {
    var data, changed, now, wanted, small, large, _i, _a, ref, _b, _c, _d, _e, _f, ref, _g, _h, _j, acts, drawn, drawing;
    return __generator(this, function (_k) {
        switch (_k.label) {
            case 0: return [4 /*yield*/, progressRead($)];
            case 1:
                data = _k.sent();
                return [4 /*yield*/, read($, progressChanged)];
            case 2:
                changed = _k.sent();
                return [4 /*yield*/, nowOf($)];
            case 3:
                now = _k.sent();
                if (progressView.area && !data.areas.some(function (area) { return area.id === progressView.area; }))
                    progressView.area = '';
                wanted = picturesWanted(data, now);
                small = new Map();
                large = new Map();
                if (!!('isTerminal' in ui)) return [3 /*break*/, 11];
                _i = 0, _a = wanted.small;
                _k.label = 4;
            case 4:
                if (!(_i < _a.length)) return [3 /*break*/, 7];
                ref = _a[_i];
                _c = (_b = small).set;
                _d = [ref.key];
                return [4 /*yield*/, smallThumbOf($, ref).catch(function () { return null; })];
            case 5:
                _c.apply(_b, _d.concat([_k.sent()]));
                _k.label = 6;
            case 6:
                _i++;
                return [3 /*break*/, 4];
            case 7:
                _e = 0, _f = wanted.large;
                _k.label = 8;
            case 8:
                if (!(_e < _f.length)) return [3 /*break*/, 11];
                ref = _f[_e];
                _h = (_g = large).set;
                _j = [ref.key];
                return [4 /*yield*/, largeThumbOf($, ref).catch(function () { return null; })];
            case 9:
                _h.apply(_g, _j.concat([_k.sent()]));
                _k.label = 10;
            case 10:
                _e++;
                return [3 /*break*/, 8];
            case 11:
                acts = progressActs($);
                drawn = function () {
                    var look = {
                        width: width,
                        now: now,
                        gen: drawingMark(PROGRESS_PANE, [presses, changed, width, progressView.area, progressView.month, progressView.isAllOpen, progressView.isOtherOpen, progressView.daysShown, progressView.drawer, progressView.drawerMost, progressView.pictures, __spreadArray([], progressView.days, true), 'isTerminal' in ui]),
                        pictures: function (entry) { return progressPictures(data, entry); },
                        hasResult: function (entry) { return Boolean(entry.report && data.reports.has(entry.report)); },
                        small: function (ref) { var _a; return (_a = small.get(ref.key)) !== null && _a !== void 0 ? _a : null; },
                        large: function (ref) { var _a; return (_a = large.get(ref.key)) !== null && _a !== void 0 ? _a : null; },
                        acts: acts,
                    };
                    var area = data.areas.find(function (one) { return one.id === progressView.area; });
                    return (<ui.Box flexDirection="column" gap={1} minHeight={rows} paddingBottom={2}>
        {showsSwitch(ui, progressShows, function (one) { return showProgress($, one); })}
        {area ? progressArea(ui, data, area, look) : progressOverview(ui, data, look)}
      </ui.Box>);
                };
                progressView.thumbs = PROGRESS_THUMBS_MOST;
                drawing = drawn();
                while (!drawingFits(drawing) && fewerProgress())
                    drawing = drawn();
                return [2 /*return*/, drawing];
        }
    });
}); };
