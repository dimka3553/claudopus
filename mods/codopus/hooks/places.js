"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeWith = exports.placeOfWork = exports.placedFrom = exports.topOfCode = exports.repoPlace = exports.pullsWanted = exports.factsOf = exports.isSettled = exports.placeSvg = exports.PLACE_W = exports.ownWord = exports.groupPlace = exports.thingWord = exports.mostWord = exports.oneWord = exports.placeWord = exports.whereOf = exports.linkPlace = exports.isOnline = exports.PULLS = exports.PLACE_FACTS = exports.PLACE_AGAIN = void 0;
// Looked at again this often while any of it is not live yet
exports.PLACE_AGAIN = 3 * 60000;
// One repo's facts: its tip and branch (or those given, for a repo whose worktree is gone, read in the repo itself), whether main
// on the remote holds the tip, whether the branch on the remote does, and which of the files given are not committed
exports.PLACE_FACTS = "# where the work is\ncd \"$1\" 2>/dev/null || exit 3; s=$2; b=$3; shift 3\n[ -n \"$s\" ] || s=$(git rev-parse -q --verify HEAD); [ -n \"$b\" ] || b=$(git symbolic-ref -q --short HEAD)\necho \"sha=$s\"; echo \"branch=$b\"; echo \"repo=$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null)\"; echo \"origin=$(git remote get-url origin 2>/dev/null)\"\nm=$(git symbolic-ref -q refs/remotes/origin/HEAD || echo refs/remotes/origin/main)\n[ -n \"$s\" ] && git merge-base --is-ancestor \"$s\" \"$m\" 2>/dev/null && echo live=1\n[ -n \"$s\" ] && [ -n \"$b\" ] && git merge-base --is-ancestor \"$s\" \"refs/remotes/origin/$b\" 2>/dev/null && echo pushed=1\necho status=; [ $# -gt 0 ] && git status --porcelain -z --ignored --untracked-files=all -- \"$@\"; :";
// A branch's pull requests, where gh is there (none where it is not)
exports.PULLS = "# its pull requests\nPATH=\"$PATH:/opt/homebrew/bin:/usr/local/bin\"; command -v gh >/dev/null || exit 127; cd \"$1\" && exec gh pr list --head \"$2\" --state all --limit 5 --json state,headRefOid,url";
var ARTIFACT = /^https?:\/\/claude\.ai\/(public\/)?artifacts?\//i;
var isOnline = function (one) { return one.kind === 'link' || one.kind === 'artifact'; };
exports.isOnline = isOnline;
var linkPlace = function (link) { var _a, _b; return ARTIFACT.test(link) ? 'published' : /^https?:\/\/[^/]+\/[^/]+\/[^/]+\/(pull|-\/merge_requests)\/\d+/i.test(link) ? 'pull' : /^https?:\/\/[^/]+\/[^/]+\/[^/]+\/releases(\/|$)/i.test(link) ? 'release' : /staging/i.test((_b = (_a = /^https?:\/\/([^/]+)/i.exec(link)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : '') ? 'staging' : 'live'; };
exports.linkPlace = linkPlace;
var whereOf = function (one) { var _a; return (_a = one.where) !== null && _a !== void 0 ? _a : ((0, exports.isOnline)(one) ? (0, exports.linkPlace)(one.path) : undefined); };
exports.whereOf = whereOf;
// The words: a link says what it is (a pull request, a release), a file where it stands. `computer`: what this one is called, Mac
// or computer
var PLACE_WORDS = { live: 'Live', pull: 'In a pull request', branch: 'Saved as a branch', release: 'Live', published: 'Published', staging: 'On staging' };
var placeWord = function (place, isLink, computer) {
    return !place ? '' : place === 'mac' ? "On this ".concat(computer) : isLink && place === 'pull' ? 'Pull request' : isLink && place === 'release' ? 'Release' : PLACE_WORDS[place];
};
exports.placeWord = placeWord;
// One place for all of several files, or none; the place most of them are in
var oneWord = function (words) { var _a; return (new Set(words).size === 1 ? ((_a = words[0]) !== null && _a !== void 0 ? _a : '') : ''); };
exports.oneWord = oneWord;
var mostWord = function (words) { var _a; return (_a = words.slice().sort(function (a, b) { return words.filter(function (one) { return one === b; }).length - words.filter(function (one) { return one === a; }).length; })[0]) !== null && _a !== void 0 ? _a : ''; };
exports.mostWord = mostWord;
// The words under a tile: its files' one place
var thingWord = function (files, computer) { return (0, exports.oneWord)(files.map(function (one) { return (0, exports.placeWord)((0, exports.whereOf)(one), (0, exports.isOnline)(one), computer); })); };
exports.thingWord = thingWord;
// A kind of changed files: where most of them are, and the page of that place where it has one
var groupPlace = function (all, repos, computer) {
    var _a;
    var where = (0, exports.mostWord)(all.map(function (one) { return (0, exports.placeWord)(one.where, false, computer); }));
    var url = (_a = repos.find(function (repo) { return (0, exports.placeWord)(repo.place, false, computer) === where && all.some(function (one) { return (0, exports.placeWord)(one.where, false, computer) === where && one.path.startsWith("".concat(repo.top, "/")); }); })) === null || _a === void 0 ? void 0 : _a.url;
    return { where: where, url: url };
};
exports.groupPlace = groupPlace;
// A changed file's own place, where it is not its kind's
var ownWord = function (one, kind, computer) { return ((0, exports.placeWord)(one.where, false, computer) === kind ? '' : (0, exports.placeWord)(one.where, false, computer)); };
exports.ownWord = ownWord;
// Drawn small and grey under a tile's name
exports.PLACE_W = 104;
var placeSvg = function (words, font) {
    return "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"".concat(exports.PLACE_W, "\" height=\"16\" viewBox=\"0 0 ").concat(exports.PLACE_W, " 16\"><text x=\"0\" y=\"12\" font-size=\"11\" ").concat(font, " fill=\"#9a9890\">").concat(words.replace(/&/g, '&amp;').replace(/</g, '&lt;'), "</text></svg>");
};
exports.placeSvg = placeSvg;
// Placed once and all live: never looked at again
var isSettled = function (files) { var _a; return !(files.made.length || files.code) || Boolean((_a = files.placed) === null || _a === void 0 ? void 0 : _a.repos.every(function (one) { return one.place === 'live'; })); };
exports.isSettled = isSettled;
// What PLACE_FACTS said, as facts (with the files not committed under `dirty`), or nothing where it said none
var factsOf = function (said) {
    var _a = said.split('\nstatus=\n'), _b = _a[0], head = _b === void 0 ? '' : _b, _c = _a[1], dirty = _c === void 0 ? '' : _c;
    var fact = Object.fromEntries(head
        .split('\n')
        .filter(function (line) { return line.includes('='); })
        .map(function (line) { return [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]; }));
    return 'sha' in fact ? __assign(__assign({}, fact), { dirty: dirty }) : undefined;
};
exports.factsOf = factsOf;
// The branch whose pull requests tell its place: none once main holds it
var pullsWanted = function (fact) { var _a; return (fact.live ? '' : ((_a = fact.branch) !== null && _a !== void 0 ? _a : '')); };
exports.pullsWanted = pullsWanted;
// One repo's place from its facts and its branch's pull requests, with the files in it not committed
var repoPlace = function (top, known, fact, pulls) {
    var _a, _b, _c, _d;
    var _e = fact.sha, sha = _e === void 0 ? '' : _e, _f = fact.branch, branch = _f === void 0 ? '' : _f;
    var site = (_b = /github\.com[:/]([^/\s]+\/[^/\s]+?)(\.git)?\/?$/i.exec((_a = fact.origin) !== null && _a !== void 0 ? _a : '')) === null || _b === void 0 ? void 0 : _b[1];
    var pull = (_c = pulls.find(function (one) { return one.headRefOid === sha; })) !== null && _c !== void 0 ? _c : (fact.pushed ? pulls.find(function (one) { return one.state !== 'CLOSED'; }) : undefined);
    var place = !sha ? 'mac' : fact.live || (pull === null || pull === void 0 ? void 0 : pull.state) === 'MERGED' ? 'live' : !fact.pushed && !pull ? 'mac' : (pull === null || pull === void 0 ? void 0 : pull.state) === 'OPEN' ? 'pull' : 'branch';
    var url = (_d = pull === null || pull === void 0 ? void 0 : pull.url) !== null && _d !== void 0 ? _d : (site && place === 'live' ? "https://github.com/".concat(site, "/commit/").concat(sha) : site && place === 'branch' ? "https://github.com/".concat(site, "/tree/").concat(branch) : undefined);
    var repo = __assign(__assign(__assign(__assign(__assign({ top: top }, (fact.repo || (known === null || known === void 0 ? void 0 : known.repo) ? { repo: fact.repo || (known === null || known === void 0 ? void 0 : known.repo) } : {})), (branch ? { branch: branch } : {})), (sha ? { sha: sha } : {})), { place: place }), (url ? { url: url } : {}));
    return { repo: repo, dirty: fact.dirty.split('\0').filter(Boolean).map(function (one) { return one.slice(3); }) };
};
exports.repoPlace = repoPlace;
var topOfCode = function (one) { return one.path.slice(0, one.path.length - one.inRepo.length - 1); };
exports.topOfCode = topOfCode;
// What a task made with where each is: `repos` as found, `dirty` the files not committed in each, `madeTop` the repo each file of
// its own is in ('' for none, missing where it is not here to look at)
var placedFrom = function (files, repos, dirty, madeTop, at) {
    var _a;
    var placeIn = function (top, inRepo) {
        var _a;
        var repo = repos.find(function (one) { return one.top === top; });
        return repo && ((_a = dirty.get(top)) !== null && _a !== void 0 ? _a : []).some(function (one) { return one === inRepo || (one.endsWith('/') && inRepo.startsWith(one)); }) ? 'mac' : repo === null || repo === void 0 ? void 0 : repo.place;
    };
    var made = files.made.map(function (one) {
        var _a;
        var top = madeTop.get(one.path);
        var where = (0, exports.isOnline)(one) ? (0, exports.linkPlace)(one.path) : top === undefined ? one.where : top ? ((_a = placeIn(top, one.path.slice(top.length + 1))) !== null && _a !== void 0 ? _a : one.where) : 'mac';
        return where ? __assign(__assign({}, one), { where: where }) : one;
    });
    var code = ((_a = files.code) === null || _a === void 0 ? void 0 : _a.files) ? __assign(__assign({}, files.code), { files: files.code.files.map(function (one) { var _a; return (__assign(__assign({}, one), { where: (_a = placeIn((0, exports.topOfCode)(one), one.inRepo)) !== null && _a !== void 0 ? _a : one.where })); }) }) : files.code;
    return __assign(__assign(__assign(__assign({}, files), { made: made }), (code ? { code: code } : {})), { placed: { at: at, repos: repos } });
};
exports.placedFrom = placedFrom;
// Where a result's work is as a whole, in a few words, or nothing where that is not known: its code and files in repos by the least
// far along of them, else its links by what they are, else its files on this computer
var placeOfWork = function (files, computer) {
    var _a, _b, _c, _d;
    if (computer === void 0) { computer = 'Mac'; }
    var tops = ((_b = (_a = files.placed) === null || _a === void 0 ? void 0 : _a.repos) !== null && _b !== void 0 ? _b : []).map(function (one) { return "".concat(one.top, "/"); });
    var inRepos = __spreadArray(__spreadArray([], ((_d = (_c = files.code) === null || _c === void 0 ? void 0 : _c.files) !== null && _d !== void 0 ? _d : []).map(function (one) { return one.where; }), true), files.made.filter(function (one) { return !(0, exports.isOnline)(one) && tops.some(function (top) { return one.path.startsWith(top); }); }).map(function (one) { return one.where; }), true);
    var most = ['mac', 'branch', 'pull', 'live'].find(function (place) { return inRepos.includes(place); });
    if (most)
        return (0, exports.placeWord)(most, false, computer);
    var links = files.made.filter(exports.isOnline).map(exports.whereOf);
    var link = ['release', 'pull', 'staging', 'published', 'live'].find(function (place) { return links.includes(place); });
    return link ? (0, exports.placeWord)(link, false, computer) : files.made.some(function (one) { return one.where === 'mac'; }) ? (0, exports.placeWord)('mac', false, computer) : '';
};
exports.placeOfWork = placeOfWork;
// A branch's pull requests, looked at once in PLACE_AGAIN
var pullsOf = new Map();
var pullsFor = function (look, folder, branch) { return __awaiter(void 0, void 0, void 0, function () {
    var was, now, r, said, pulls;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                was = pullsOf.get("".concat(folder, ":").concat(branch));
                return [4 /*yield*/, look.now()];
            case 1:
                now = _a.sent();
                if (was && now - was.at < exports.PLACE_AGAIN)
                    return [2 /*return*/, was.pulls];
                return [4 /*yield*/, look.run(['sh', '-c', exports.PULLS, 'sh', folder, branch])];
            case 2:
                r = _a.sent();
                said = [];
                try {
                    said = (r === null || r === void 0 ? void 0 : r.exitCode) === 0 ? JSON.parse(r.stdout) : [];
                }
                catch (_b) { }
                pulls = Array.isArray(said) ? said : [];
                if (pullsOf.size > 200)
                    pullsOf.clear();
                pullsOf.set("".concat(folder, ":").concat(branch), { at: now, pulls: pulls });
                return [2 /*return*/, pulls];
        }
    });
}); };
// One repo's place; its folder gone, as a worktree is once merged, its repo is asked of the tip and branch it had
var repoPlaceOf = function (look, top, known, paths) { return __awaiter(void 0, void 0, void 0, function () {
    var facts, r, at, fact, _a, _b, _c, _d;
    var _e, _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                facts = function (at, given) { return look.run(__spreadArray(['sh', '-c', exports.PLACE_FACTS, 'sh', at], given, true)); };
                return [4 /*yield*/, facts(top, __spreadArray(['', ''], paths, true))];
            case 1:
                r = _g.sent();
                at = (r === null || r === void 0 ? void 0 : r.exitCode) === 3 && (known === null || known === void 0 ? void 0 : known.repo) ? known.repo : top;
                if (!(at !== top)) return [3 /*break*/, 3];
                return [4 /*yield*/, facts(at, [(_e = known === null || known === void 0 ? void 0 : known.sha) !== null && _e !== void 0 ? _e : '', (_f = known === null || known === void 0 ? void 0 : known.branch) !== null && _f !== void 0 ? _f : ''])];
            case 2:
                r = _g.sent();
                _g.label = 3;
            case 3:
                fact = (r === null || r === void 0 ? void 0 : r.exitCode) === 0 ? (0, exports.factsOf)(r.stdout) : undefined;
                _a = fact;
                if (!_a) return [3 /*break*/, 7];
                _b = exports.repoPlace;
                _c = [top, known, fact];
                if (!(0, exports.pullsWanted)(fact)) return [3 /*break*/, 5];
                return [4 /*yield*/, pullsFor(look, at, (0, exports.pullsWanted)(fact))];
            case 4:
                _d = _g.sent();
                return [3 /*break*/, 6];
            case 5:
                _d = [];
                _g.label = 6;
            case 6:
                _a = _b.apply(void 0, _c.concat([_d]));
                _g.label = 7;
            case 7: return [2 /*return*/, _a];
        }
    });
}); };
// What a task made, each with where it is, and its repos' facts kept to look again from (`before`: those it was placed with
// before); at most `most` of its files looked at. Where looking fails, it keeps the places it had, looked at now
var placeWith = function (look_1, files_1) {
    var args_1 = [];
    for (var _i = 2; _i < arguments.length; _i++) {
        args_1[_i - 2] = arguments[_i];
    }
    return __awaiter(void 0, __spreadArray([look_1, files_1], args_1, true), void 0, function (look, files, before, most) {
        var _a, _b;
        var _c, _d;
        var _e, _f;
        if (before === void 0) { before = []; }
        if (most === void 0) { most = 300; }
        return __generator(this, function (_g) {
            switch (_g.label) {
                case 0:
                    _g.trys.push([0, 2, , 4]);
                    return [4 /*yield*/, placing(look, files, before, most)];
                case 1: return [2 /*return*/, _g.sent()];
                case 2:
                    _a = _g.sent();
                    _b = [__assign({}, files)];
                    _c = {};
                    _d = {};
                    return [4 /*yield*/, look.now().catch(function () { return Date.now(); })];
                case 3: return [2 /*return*/, __assign.apply(void 0, _b.concat([(_c.placed = (_d.at = _g.sent(), _d.repos = (_f = (_e = files.placed) === null || _e === void 0 ? void 0 : _e.repos) !== null && _f !== void 0 ? _f : [], _d), _c)]))];
                case 4: return [2 /*return*/];
            }
        });
    });
};
exports.placeWith = placeWith;
var placing = function (look, files, before, most) { return __awaiter(void 0, void 0, void 0, function () {
    var tops, add, _i, _a, one, madeTop, _b, _c, one, _d, top_1, repos, dirty, _loop_1, _e, tops_1, _f, top_2, paths, _g, _h;
    var _j, _k, _l, _m;
    return __generator(this, function (_o) {
        switch (_o.label) {
            case 0:
                tops = new Map();
                add = function (top, inRepo) { var _a; return tops.set(top, __spreadArray(__spreadArray([], ((_a = tops.get(top)) !== null && _a !== void 0 ? _a : []), true), [inRepo], false)); };
                for (_i = 0, _a = (_k = (_j = files.code) === null || _j === void 0 ? void 0 : _j.files) !== null && _k !== void 0 ? _k : []; _i < _a.length; _i++) {
                    one = _a[_i];
                    add((0, exports.topOfCode)(one), one.inRepo);
                }
                madeTop = new Map();
                _b = 0, _c = files.made.slice(0, most);
                _o.label = 1;
            case 1:
                if (!(_b < _c.length)) return [3 /*break*/, 6];
                one = _c[_b];
                _d = (0, exports.isOnline)(one);
                if (_d) return [3 /*break*/, 3];
                return [4 /*yield*/, look.exists(one.path).catch(function () { return false; })];
            case 2:
                _d = !(_o.sent());
                _o.label = 3;
            case 3:
                if (_d)
                    return [3 /*break*/, 5];
                return [4 /*yield*/, look.top(one.path.slice(0, one.path.lastIndexOf('/')))];
            case 4:
                top_1 = _o.sent();
                madeTop.set(one.path, top_1 && one.path.startsWith("".concat(top_1, "/")) ? top_1 : '');
                if (madeTop.get(one.path))
                    add(top_1, one.path.slice(top_1.length + 1));
                _o.label = 5;
            case 5:
                _b++;
                return [3 /*break*/, 1];
            case 6:
                repos = [];
                dirty = new Map();
                _loop_1 = function (top_2, paths) {
                    var was, found;
                    return __generator(this, function (_p) {
                        switch (_p.label) {
                            case 0:
                                was = __spreadArray(__spreadArray([], before, true), ((_m = (_l = files.placed) === null || _l === void 0 ? void 0 : _l.repos) !== null && _m !== void 0 ? _m : []), true).filter(function (one) { return one.top === top_2; }).at(-1);
                                return [4 /*yield*/, repoPlaceOf(look, top_2, was, paths.slice(0, most)).catch(function () { return undefined; })];
                            case 1:
                                found = _p.sent();
                                if (found)
                                    (repos.push(found.repo), dirty.set(top_2, found.dirty));
                                else if (was)
                                    repos.push(was);
                                return [2 /*return*/];
                        }
                    });
                };
                _e = 0, tops_1 = tops;
                _o.label = 7;
            case 7:
                if (!(_e < tops_1.length)) return [3 /*break*/, 10];
                _f = tops_1[_e], top_2 = _f[0], paths = _f[1];
                return [5 /*yield**/, _loop_1(top_2, paths)];
            case 8:
                _o.sent();
                _o.label = 9;
            case 9:
                _e++;
                return [3 /*break*/, 7];
            case 10:
                _g = exports.placedFrom;
                _h = [files, repos, dirty, madeTop];
                return [4 /*yield*/, look.now()];
            case 11: return [2 /*return*/, _g.apply(void 0, _h.concat([_o.sent()]))];
        }
    });
}); };
