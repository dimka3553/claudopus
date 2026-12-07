// Plans: each plan in ~/.claude/codopus/plans, read and written here, drawn by mods/codopus/hooks/plans.tsx under the panel's
// Planned filter, and each plan and task of it in a tab of its own (planTab). Start on a task, and what the box above the chat is
// told about a plan, start a task from here (panelStart); the task links to the plan as it starts (planLinked, from saveBrief) and
// its state follows into the plan with each save of the ledger (plansFollow)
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
var planPath = function (id) { return "".concat(dir, "/").concat(PLANS_DIR, "/").concat(id, ".json"); };
var plansRead = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var files;
    var _this = this;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, $.fs.list("".concat(dir, "/").concat(PLANS_DIR)).catch(function () { return []; })];
            case 1:
                files = (_a.sent()).filter(function (one) { return one.kind === 'file' && one.name.endsWith('.json'); });
                return [4 /*yield*/, Promise.all(files.map(function (one) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                _a = planOf;
                                return [4 /*yield*/, readOr($, "".concat(dir, "/").concat(PLANS_DIR, "/").concat(one.name))];
                            case 1: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                        }
                    }); }); }))];
            case 2: return [2 /*return*/, (_a.sent()).filter(function (one) { return Boolean(one); }).sort(function (a, b) { var _a, _b; return ((_a = b.made) !== null && _a !== void 0 ? _a : 0) - ((_b = a.made) !== null && _b !== void 0 ? _b : 0); })];
        }
    });
}); };
// The plans as the panel's list last read them, read again after a few seconds or a change made here: the list is drawn far more
// often than a plan moves
var plansHeld;
var plansFor = function ($) { return __awaiter(_this, void 0, void 0, function () {
    var _a;
    var _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                if (!(plansHeld && Date.now() - plansHeld.at < 5000)) return [3 /*break*/, 1];
                _a = plansHeld;
                return [3 /*break*/, 3];
            case 1:
                _b = { at: Date.now() };
                return [4 /*yield*/, plansRead($)];
            case 2:
                _a = (plansHeld = (_b.list = _c.sent(), _b));
                _c.label = 3;
            case 3: return [2 /*return*/, (_a).list];
        }
    });
}); };
var planLook = function (surface, now, columns, doc, meetOn) {
    if (doc === void 0) { doc = ''; }
    if (meetOn === void 0) { meetOn = []; }
    return ({ surface: surface, now: now, columns: columns, doc: doc, words: STAGE_WORD, colourOf: stageColor, isMeet: isMeeting, meetOn: meetOn, meetBox: meetBoxOn() });
};
var planWrite = function ($, plan) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
    switch (_a.label) {
        case 0:
            (plansHeld = undefined);
            return [4 /*yield*/, runOn($, ['mkdir', '-p', "".concat(dir, "/").concat(PLANS_DIR)])];
        case 1:
            _a.sent();
            return [4 /*yield*/, $.fs.write(planPath(plan.id), planText(plan))];
        case 2: return [2 /*return*/, (_a.sent())
            // A plan read afresh, changed, written back, and the tab drawn again
        ];
    }
}); }); };
// A plan read afresh, changed, written back, and the tab drawn again
var planChange = function ($, id, change) { return __awaiter(_this, void 0, void 0, function () {
    var plan, _a, next;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = planOf;
                return [4 /*yield*/, readOr($, planPath(id))];
            case 1:
                plan = _a.apply(void 0, [_b.sent()]);
                next = plan && change(plan);
                if (!next) return [3 /*break*/, 3];
                return [4 /*yield*/, planWrite($, next)];
            case 2:
                _b.sent();
                _b.label = 3;
            case 3:
                drawAgain($);
                return [2 /*return*/, next];
        }
    });
}); };
var planLinked = function ($, chat, task, prompt) { return __awaiter(_this, void 0, void 0, function () {
    var at, work;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                at = planLinkOf(prompt);
                if (!at) return [3 /*break*/, 2];
                return [4 /*yield*/, planChange($, at.plan, function (plan) { return planLinkedTo(plan, at.item, chat, task); })];
            case 1:
                _a.sent();
                _a.label = 2;
            case 2:
                work = planWorkOf(prompt);
                if (!(work && work !== PLAN_NEW)) return [3 /*break*/, 4];
                return [4 /*yield*/, planChange($, work, function (plan) { return planWorked(plan, chat, task); })];
            case 3:
                _a.sent();
                _a.label = 4;
            case 4: return [2 /*return*/];
        }
    });
}); };
// A task the panel starts itself, nothing said in the chat, through the mod's set-up of a starting task; its card shows `words`
// as the person's. The press is the person's own new request: like a message of theirs, it lifts the hold their Stop put on an
// earlier task of the same name, so it is never refused for that. Where the app starts none, the chat is asked with `orSay`, never
// when it is '' (a meeting: nothing in the chat) or when the start was refused, which the chat would be too
var panelStart = function ($_1, task_1, orSay_1) {
    var args_1 = [];
    for (var _i = 3; _i < arguments.length; _i++) {
        args_1[_i - 3] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, task_1, orSay_1], args_1, true), void 0, function ($, task, orSay, words) {
        var asked, lifted, r;
        var _a, _b, _c;
        if (words === void 0) { words = ''; }
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    asked = task;
                    return [4 /*yield*/, ownCards($)];
                case 1:
                    lifted = (_d.sent()).filter(function (one) { var _a, _b; return isHeld(one) && !one.parentId && isSameTask(one, (_a = asked.description) !== null && _a !== void 0 ? _a : '', (_b = asked.prompt) !== null && _b !== void 0 ? _b : ''); }).map(function (one) { return one.id; });
                    if (!lifted.length) return [3 /*break*/, 3];
                    return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (lifted.includes(one.id) && one.byYou ? __assign(__assign({}, one), { byYou: __assign(__assign({}, one.byYou), { isLifted: true }) }) : one); }); })];
                case 2:
                    _d.sent();
                    _d.label = 3;
                case 3: return [4 /*yield*/, spawning($, task, (function (e) { return $.agent.spawn(planArgs(e)); }))];
                case 4:
                    r = _d.sent();
                    if (!(r === null || r === void 0 ? void 0 : r.agentId)) return [3 /*break*/, 6];
                    return [4 /*yield*/, changeTodos($, function (all) { return all.map(function (one) { return (one.id === r.agentId ? __assign(__assign({}, one), { words: words }) : one); }); })];
                case 5:
                    _d.sent();
                    return [3 /*break*/, 12];
                case 6:
                    if (!(r === null || r === void 0 ? void 0 : r.deny)) return [3 /*break*/, 8];
                    return [4 /*yield*/, log($, "the panel's task \"".concat(cut((_a = asked.description) !== null && _a !== void 0 ? _a : '', 60), "\" was refused: ").concat(cut(r.deny, 200)))];
                case 7:
                    _d.sent();
                    return [3 /*break*/, 12];
                case 8:
                    if (!orSay) return [3 /*break*/, 10];
                    return [4 /*yield*/, sendForPerson($, orSay)];
                case 9:
                    _d.sent();
                    return [3 /*break*/, 12];
                case 10: return [4 /*yield*/, log($, "the app started no task for the panel's \"".concat(cut((_b = asked.description) !== null && _b !== void 0 ? _b : '', 60), "\""))];
                case 11:
                    _d.sent();
                    _d.label = 12;
                case 12: return [2 /*return*/, (_c = r === null || r === void 0 ? void 0 : r.agentId) !== null && _c !== void 0 ? _c : ''];
            }
        });
    });
};
// What the box above the chat starts about a plan, or about one task of it (`<plan>/<task>`)
var planTalk = function ($, id, text) { return __awaiter(_this, void 0, void 0, function () {
    var _a, _b, at, _c, item, plan, _d, _e, one;
    var _f;
    return __generator(this, function (_g) {
        switch (_g.label) {
            case 0:
                _a = id.split('/'), _b = _a[0], at = _b === void 0 ? '' : _b, _c = _a[1], item = _c === void 0 ? '' : _c;
                if (!(at === PLAN_NEW)) return [3 /*break*/, 1];
                _d = undefined;
                return [3 /*break*/, 3];
            case 1:
                _e = planOf;
                return [4 /*yield*/, readOr($, planPath(at))];
            case 2:
                _d = ((_f = _e.apply(void 0, [_g.sent()])) !== null && _f !== void 0 ? _f : undefined);
                _g.label = 3;
            case 3:
                plan = _d;
                one = plan === null || plan === void 0 ? void 0 : plan.items.find(function (each) { return each.id === item; });
                return [4 /*yield*/, panelStart($, planTalkTask(plan, item, text, who(true), "".concat(dir, "/").concat(PLANS_DIR)), planTalkText(plan, one ? "About the task \"".concat(one.text, "\": ").concat(text) : text, who(true), "".concat(dir, "/").concat(PLANS_DIR)))];
            case 4:
                _g.sent();
                return [2 /*return*/];
        }
    });
}); };
// A plan's tab, or the tab of one task of it
var planTab = function ($, ui, e) { return __awaiter(_this, void 0, void 0, function () {
    var at, _a, _b, _c, _d, _e, _f;
    var _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                _a = planAt;
                return [4 /*yield*/, plansFor($)];
            case 1:
                at = _a.apply(void 0, [_j.sent(), (_g = e.requestId) !== null && _g !== void 0 ? _g : '']);
                if (!at)
                    return [2 /*return*/, <ui.Text dimColor>{PLAN_GONE}</ui.Text>];
                plansView.seen = at.plan.id;
                if (at.item)
                    plansView.seenItem = "".concat(at.plan.id, "/").concat(at.item);
                _b = planPage;
                _c = [ui, at.plan];
                _d = planLook;
                _e = [e.surface];
                return [4 /*yield*/, nowOf($)];
            case 2:
                _e = _e.concat([_j.sent(), (_h = e.props.bodyColumns) !== null && _h !== void 0 ? _h : 0]);
                if (!(at.plan.doc && (at.item || plansView.isReading))) return [3 /*break*/, 4];
                return [4 /*yield*/, readOr($, at.plan.doc)];
            case 3:
                _f = _j.sent();
                return [3 /*break*/, 5];
            case 4:
                _f = '';
                _j.label = 5;
            case 5:
                _e = _e.concat([_f]);
                return [4 /*yield*/, meetsOn($)];
            case 6: return [2 /*return*/, _b.apply(void 0, _c.concat([_d.apply(void 0, _e.concat([_j.sent()])), planActs($), at.item]))];
        }
    });
}); };
var plansFollow = function ($, chat, tasks) { return __awaiter(_this, void 0, void 0, function () {
    var _i, _a, plan, next;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _i = 0;
                return [4 /*yield*/, plansRead($)];
            case 1:
                _a = _b.sent();
                _b.label = 2;
            case 2:
                if (!(_i < _a.length)) return [3 /*break*/, 5];
                plan = _a[_i];
                next = planFollowed(plan, chat, tasks);
                if (!next) return [3 /*break*/, 4];
                return [4 /*yield*/, planWrite($, next)];
            case 3:
                _b.sent();
                _b.label = 4;
            case 4:
                _i++;
                return [3 /*break*/, 2];
            case 5: return [2 /*return*/];
        }
    });
}); };
var planActs = function ($) {
    var fail = function (what) { return function (err) { return log($, "plan ".concat(what, ": ").concat(String(err))); }; };
    return {
        redraw: function () { return drawAgain($); },
        open: function (id, item, title) { return void front($, planPane(id, item), cut(title, 30)).catch(fail('tab not opened')); },
        talk: function (id, surface) { return void readOr($, planPath(id.split('/')[0] || PLAN_NEW)).then(function (text) { var _a; return ((plansView.talking = planBoxHead((_a = planOf(text)) !== null && _a !== void 0 ? _a : undefined, id.split('/')[1])), openBar($, { kind: 'plan', id: id || PLAN_NEW }, surface)); }).catch(fail('box not opened')); },
        tick: function (id, item) { return void planChange($, id, function (plan) { return planTicked(plan, item); }).catch(fail('not ticked')); },
        start: function (id, item) {
            return void (function () { return __awaiter(_this, void 0, void 0, function () {
                var plan, task;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, planChange($, id, function (plan) { return planAsked(plan, item, Date.now()); })];
                        case 1:
                            plan = _a.sent();
                            task = plan && planStartTask(plan, item, who(true), "".concat(dir, "/").concat(PLANS_DIR));
                            if (!(plan && task)) return [3 /*break*/, 3];
                            return [4 /*yield*/, panelStart($, task, planStartText(plan, item, who(true), "".concat(dir, "/").concat(PLANS_DIR)))];
                        case 2:
                            _a.sent();
                            _a.label = 3;
                        case 3: return [2 /*return*/];
                    }
                });
            }); })().catch(fail('to-do not started'));
        },
        task: function (id) { return openWork($, id); },
        done: function (id, item, task) { return void (dismiss($, task).catch(fail('card not marked done')), planChange($, id, function (plan) { return planTicked(plan, item); }).catch(fail('not marked done'))); },
        meet: function (kind, about, surface) { return void meetPlan($, kind, about, surface).catch(fail('meeting not started')); },
        drop: function (id) { return void runOn($, ['rm', '-f', planPath(id)]).then(function () { return ((plansHeld = undefined), drawAgain($), $.ui.close({ id: planPane(id, '') })); }).catch(fail('not removed')); },
    };
};
// The plans under the panel's Planned tab, and how many there are for its count
var plansShown = function ($, ui, surface, now, columns) { return __awaiter(_this, void 0, void 0, function () {
    var plans, look, live;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, plansFor($)];
            case 1:
                plans = _a.sent();
                look = planLook(surface, now, columns);
                live = plansLive(ui, plans, look, planActs($));
                return [2 /*return*/, { n: plans.length, live: live, ids: new Set(live.flatMap(function (one) { return __spreadArray([], one.ids, true); })), node: plansPart(ui, plans, tasksView.filter, look, planActs($)) }];
        }
    });
}); };
// ---- Meetings: Meet on a plan, a phase, a to-do or a delivered card, and one asked for in the chat (hooks/meetings.ts) ----
// What the meetings now on are about, by their cards
var meetsOn = function ($) { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
    switch (_a.label) {
        case 0: return [4 /*yield*/, ownCards($)];
        case 1: return [2 /*return*/, (_a.sent()).filter(function (one) { return one.meet && one.status === 'working'; }).map(function (one) { var _a, _b; return (_b = (_a = one.meet) === null || _a === void 0 ? void 0 : _a.about) !== null && _b !== void 0 ? _b : ''; })
            // A task's newest result file
        ];
    }
}); }); };
// A task's newest result file
var resultFile = function ($, task) { return __awaiter(_this, void 0, void 0, function () {
    var r;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, ownReports($)];
            case 1:
                r = (_a.sent()).filter(function (one) { return one.agent === task; }).sort(function (a, b) { return b.at - a.at; })[0];
                return [2 /*return*/, r ? "".concat(reportPath(r), "/report.md") : undefined];
        }
    });
}); };
var meetTaskOf = function ($, id, title, worktree) { return __awaiter(_this, void 0, void 0, function () {
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = { id: id, title: title };
                return [4 /*yield*/, resultFile($, id)];
            case 1: return [2 /*return*/, (__assign.apply(void 0, [(_a.result = _b.sent(), _a), (worktree ? { worktree: worktree } : {})]))
                // A meeting about a plan, a phase of it (with each of its delivered tasks) or one task of it
            ];
        }
    });
}); };
// A meeting about a plan, a phase of it (with each of its delivered tasks) or one task of it
var planMeet = function ($, plan, kind, about) { return __awaiter(_this, void 0, void 0, function () {
    var _a, _b, rest, file, one, ones, cards;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _a = about.split(/\/(.*)/s), _b = _a[1], rest = _b === void 0 ? '' : _b;
                file = planPath(plan.id);
                if (kind === 'plan')
                    return [2 /*return*/, { kind: kind, about: plan.id, title: plan.title, plan: file }];
                if (kind === 'todo') {
                    one = plan.items.find(function (each) { return each.id === rest; });
                    return [2 /*return*/, one && { kind: kind, about: about, title: one.text, plan: file }];
                }
                ones = plan.items.filter(function (one) { var _a, _b; return ((_a = one.group) !== null && _a !== void 0 ? _a : '') === rest && one.task && ['delivered', 'done'].includes((_b = one.state) !== null && _b !== void 0 ? _b : ''); });
                return [4 /*yield*/, ownCards($)];
            case 1:
                cards = _d.sent();
                _c = { kind: kind, about: about, title: rest || plan.title, plan: file };
                return [4 /*yield*/, Promise.all(ones.map(function (one) { var _a, _b; return meetTaskOf($, (_a = one.task) !== null && _a !== void 0 ? _a : '', one.text, (_b = cards.find(function (card) { return card.id === one.task; })) === null || _b === void 0 ? void 0 : _b.worktree); }))];
            case 2: return [2 /*return*/, (_c.tasks = _d.sent(), _c)];
        }
    });
}); };
// The meeting's own task, started at once with nothing said in the chat; its folder picked here, named after what it is about
var meetBegin = function ($, m) { return __awaiter(_this, void 0, void 0, function () {
    var taken, folder, _a, _b, _c, task;
    var _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0: return [4 /*yield*/, $.fs.list("".concat(dir, "/").concat(MEETINGS_DIR)).catch(function () { return []; })];
            case 1:
                taken = (_e.sent()).map(function (one) { return one.name; });
                _a = meetFolder;
                _b = [dir, m.title];
                _c = meetDay;
                return [4 /*yield*/, nowOf($)];
            case 2:
                folder = _a.apply(void 0, _b.concat([_c.apply(void 0, [_e.sent()]), taken]));
                return [4 /*yield*/, runOn($, ['mkdir', '-p', folder])
                    // what the meeting is about, for the room to read itself as the call opens, so the voice knows it before it says a word
                ];
            case 3:
                _e.sent();
                // what the meeting is about, for the room to read itself as the call opens, so the voice knows it before it says a word
                return [4 /*yield*/, $.fs.write("".concat(folder, "/about.json"), JSON.stringify(m)).catch(function (err) { return log($, "meeting's about.json not written: ".concat(String(err))); })];
            case 4:
                // what the meeting is about, for the room to read itself as the call opens, so the voice knows it before it says a word
                _e.sent();
                task = meetTask(m, folder, "".concat(pluginRoot($), "/roles/meeting.md"), who(true));
                _d = {};
                return [4 /*yield*/, panelStart($, task, '')];
            case 5: return [2 /*return*/, (_d.id = _e.sent(), _d.task = task, _d)];
        }
    });
}); };
// Meet pressed: the box above the chat opens for what the person wants the meeting for, styled as a reply's, and its Start (or
// Enter) starts the meeting with those words, which it is prepared for; left empty, it starts as it is (band.tsx). Pressed again
// while that box is open, it closes it. Where the bar draws no box (the terminal, a folded bar) the press starts it at once
var meetHeld;
var meetBoxId = function (about) { return "meet-".concat(about.replace(/[^\w-]+/g, '-')); };
// What the meeting whose box is open is about, none while the box is closed or open for something else
var meetBoxOn = function () { return (meetHeld && isBarOpen('meet', meetHeld.id) ? meetHeld.m.about : ''); };
var meetOpen = function ($, m, surface) { return __awaiter(_this, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (!m)
                    return [2 /*return*/];
                if (meetBoxOn() === m.about)
                    return [2 /*return*/, void openBar($, undefined, surface)];
                if (!!repliesInBar(surface)) return [3 /*break*/, 2];
                return [4 /*yield*/, meetBegin($, m)];
            case 1: return [2 /*return*/, void (_a.sent())];
            case 2:
                meetHeld = { id: meetBoxId(m.about), m: m };
                openBar($, { kind: 'meet', id: meetHeld.id }, surface);
                return [2 /*return*/];
        }
    });
}); };
var meetPlan = function ($, kind, about, surface) { return __awaiter(_this, void 0, void 0, function () {
    var plan, _a, _b, _c, _d;
    var _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                _a = planOf;
                return [4 /*yield*/, readOr($, planPath((_e = about.split('/')[0]) !== null && _e !== void 0 ? _e : ''))];
            case 1:
                plan = _a.apply(void 0, [_f.sent()]);
                _b = meetOpen;
                _c = [$];
                if (!plan) return [3 /*break*/, 3];
                return [4 /*yield*/, planMeet($, plan, kind, about)];
            case 2:
                _d = _f.sent();
                return [3 /*break*/, 4];
            case 3:
                _d = undefined;
                _f.label = 4;
            case 4: return [4 /*yield*/, _b.apply(void 0, _c.concat([_d, surface]))];
            case 5:
                _f.sent();
                return [2 /*return*/];
        }
    });
}); };
var deliveryMeet = function ($, card) { return __awaiter(_this, void 0, void 0, function () {
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = { kind: 'delivery', about: "task ".concat(card.id), title: titleOf(card) };
                return [4 /*yield*/, meetTaskOf($, card.id, titleOf(card), card.worktree)];
            case 1: return [2 /*return*/, (_a.tasks = [_b.sent()], _a)
                // Meet on a delivered card
            ];
        }
    });
}); };
// Meet on a delivered card
var meetDelivery = function ($, id, surface) { return __awaiter(_this, void 0, void 0, function () {
    var card, _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, ownCards($)];
            case 1:
                card = (_c.sent()).find(function (one) { return one.id === id && !one.chat && !one.parentId; });
                if (!card) return [3 /*break*/, 4];
                _a = meetOpen;
                _b = [$];
                return [4 /*yield*/, deliveryMeet($, card)];
            case 2: return [4 /*yield*/, _a.apply(void 0, _b.concat([_c.sent(), surface]))];
            case 3:
                _c.sent();
                _c.label = 4;
            case 4: return [2 /*return*/];
        }
    });
}); };
// A meeting the person asked for in the chat ("meet about the plan", "let's have a meeting about pricing"): started as a press would
// start it, and the chat told so, to say it in one line; where the app starts none, the chat is told to start it
var meetTyped = function ($, text) { return __awaiter(_this, void 0, void 0, function () {
    var asked, plans, seenPlan, _a, _b, itemPlan, _c, seenItem, words, plan, cards, phases, item, card, phase, whole, m, _d, _e, _f, _g, _h, r;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0:
                asked = typedMeet(text);
                if (!asked)
                    return [2 /*return*/, ''];
                return [4 /*yield*/, plansRead($)];
            case 1:
                plans = _j.sent();
                seenPlan = plansView.seen;
                _a = plansView.seenItem.split('/'), _b = _a[0], itemPlan = _b === void 0 ? '' : _b, _c = _a[1], seenItem = _c === void 0 ? '' : _c;
                words = asked.words;
                plan = (words && namedBy(words, plans, function (one) { return one.title; })) || plans.find(function (one) { return one.id === (asked.kind === 'todo' ? itemPlan : seenPlan); }) || (asked.kind === 'plan' ? plans[0] : undefined);
                return [4 /*yield*/, ownCards($)];
            case 2:
                cards = (_j.sent()).filter(function (one) { return !one.chat && !one.parentId && stageOf([], one) === 'delivered'; }).sort(function (a, b) { var _a, _b; return ((_a = b.endedAt) !== null && _a !== void 0 ? _a : 0) - ((_b = a.endedAt) !== null && _b !== void 0 ? _b : 0); });
                phases = __spreadArray([], new Set(plan === null || plan === void 0 ? void 0 : plan.items.map(function (one) { var _a; return (_a = one.group) !== null && _a !== void 0 ? _a : ''; }).filter(Boolean)), true);
                item = plan && ((words && namedBy(words, plan.items, function (one) { return one.text; })) || (plan.id === itemPlan ? plan.items.find(function (one) { return one.id === seenItem; }) : undefined));
                card = (words && namedBy(words, cards, titleOf)) || cards[0];
                phase = (words && namedBy(words, phases, function (one) { return one; })) || (item === null || item === void 0 ? void 0 : item.group) || phases[0];
                whole = plans.find(function (one) { return isNamedWhole(words, one.title); });
                if (!(asked.kind === 'plan' && plan)) return [3 /*break*/, 4];
                return [4 /*yield*/, planMeet($, plan, 'plan', plan.id)];
            case 3:
                _d = _j.sent();
                return [3 /*break*/, 17];
            case 4:
                if (!(asked.kind === 'phase' && phase && plan)) return [3 /*break*/, 6];
                return [4 /*yield*/, planMeet($, plan, 'phase', "".concat(plan.id, "/").concat(phase))];
            case 5:
                _e = _j.sent();
                return [3 /*break*/, 16];
            case 6:
                if (!(asked.kind === 'todo' && plan && item)) return [3 /*break*/, 8];
                return [4 /*yield*/, planMeet($, plan, 'todo', "".concat(plan.id, "/").concat(item.id))];
            case 7:
                _f = _j.sent();
                return [3 /*break*/, 15];
            case 8:
                if (!(asked.kind === 'task' && card)) return [3 /*break*/, 10];
                return [4 /*yield*/, deliveryMeet($, card)];
            case 9:
                _g = _j.sent();
                return [3 /*break*/, 14];
            case 10:
                if (!(asked.kind === 'idea' && whole)) return [3 /*break*/, 12];
                return [4 /*yield*/, planMeet($, whole, 'plan', whole.id)];
            case 11:
                _h = _j.sent();
                return [3 /*break*/, 13];
            case 12:
                _h = asked.kind === 'idea' ? { kind: 'idea', about: "idea: ".concat(words.replace(/\s+/g, ' ')), title: words }
                    : undefined;
                _j.label = 13;
            case 13:
                _g = _h;
                _j.label = 14;
            case 14:
                _f = _g;
                _j.label = 15;
            case 15:
                _e = _f;
                _j.label = 16;
            case 16:
                _d = _e;
                _j.label = 17;
            case 17:
                m = _d;
                if (!m)
                    return [2 /*return*/, ''];
                return [4 /*yield*/, meetBegin($, m)];
            case 18:
                r = _j.sent();
                return [2 /*return*/, r.id ? "Codopus started the meeting about \u201C".concat(cut(m.title, 80), "\u201D as a task of its own for this message, with its card in the panel. Say so in one line, and start nothing else for it.") : meetAsk(r.task, who(true))];
        }
    });
}); };
// How each meeting's call stands, from room.json in its folder: read again each time its card is drawn, one read at a time, and the
// card drawn again when it changed
var meetRooms = new Map();
var meetRoom = function ($, folder) {
    var was = meetRooms.get(folder);
    if (!(was === null || was === void 0 ? void 0 : was.isReading)) {
        meetRooms.set(folder, { isReading: true, room: was === null || was === void 0 ? void 0 : was.room });
        void readOr($, "".concat(folder, "/room.json")).then(function (text) {
            var room = roomOf(text);
            meetRooms.set(folder, { isReading: false, room: room });
            if (JSON.stringify(room) !== JSON.stringify(was === null || was === void 0 ? void 0 : was.room))
                drawAgain($);
        });
    }
    return was === null || was === void 0 ? void 0 : was.room;
};
// Join again: the panel runs the room's own command, which opens the call's window again, with nothing said to the task or the chat
var meetJoin = function ($, folder) { return __awaiter(_this, void 0, void 0, function () {
    var r;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                meetRooms.set(folder, { isReading: false, room: { window: 'opening' } });
                drawAgain($);
                return [4 /*yield*/, runOn($, ["".concat(pluginRoot($), "/bin/meet"), 'join', folder], { timeoutMs: 30000 })];
            case 1:
                r = _a.sent();
                if (!(r.exitCode !== 0)) return [3 /*break*/, 3];
                return [4 /*yield*/, log($, "meeting window not opened again: ".concat(cut(r.stderr || r.stdout, 200)))];
            case 2:
                _a.sent();
                _a.label = 3;
            case 3: return [2 /*return*/];
        }
    });
}); };
