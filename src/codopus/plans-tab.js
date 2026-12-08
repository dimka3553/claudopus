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
var planLook = function (surface, now, columns, doc) {
    if (doc === void 0) { doc = ''; }
    return ({ surface: surface, now: now, columns: columns, doc: doc, words: STAGE_WORD, colourOf: stageColor, isMeet: isMeeting, meetOn: (talking === null || talking === void 0 ? void 0 : talking.about) ? [talking.about.about] : [] });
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
// earlier task of the same name, so it is never refused for that. No press ever puts a message in the chat, not even where the app
// starts no task (6 Dec, the person: "if I press a button, it shouldn't send a message"): the panel then says for a moment that it
// didn't start, so the press can be tried again
var panelStart = function ($_1, task_1) {
    var args_1 = [];
    for (var _i = 2; _i < arguments.length; _i++) {
        args_1[_i - 2] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, task_1], args_1, true), void 0, function ($, task, words) {
        var asked, lifted, r;
        var _a, _b, _c, _d;
        if (words === void 0) { words = ''; }
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    asked = task;
                    return [4 /*yield*/, ownCards($)];
                case 1:
                    lifted = (_e.sent()).filter(function (one) { var _a, _b; return isHeld(one) && !one.parentId && isSameTask(one, (_a = asked.description) !== null && _a !== void 0 ? _a : '', (_b = asked.prompt) !== null && _b !== void 0 ? _b : ''); }).map(function (one) { return one.id; });
                    if (!lifted.length) return [3 /*break*/, 3];
                    return [4 /*yield*/, changeTodos($, function (list) { return list.map(function (one) { return (lifted.includes(one.id) && one.byYou ? __assign(__assign({}, one), { byYou: __assign(__assign({}, one.byYou), { isLifted: true }) }) : one); }); })];
                case 2:
                    _e.sent();
                    _e.label = 3;
                case 3: return [4 /*yield*/, spawning($, task, (function (e) { return $.agent.spawn(planArgs(e)); }))];
                case 4:
                    r = _e.sent();
                    if (!(r === null || r === void 0 ? void 0 : r.agentId)) return [3 /*break*/, 6];
                    return [4 /*yield*/, changeTodos($, function (all) { return all.map(function (one) { return (one.id === r.agentId ? __assign(__assign({}, one), { words: words }) : one); }); })];
                case 5:
                    _e.sent();
                    return [3 /*break*/, 8];
                case 6: return [4 /*yield*/, log($, (r === null || r === void 0 ? void 0 : r.deny) ? "the panel's task \"".concat(cut((_a = asked.description) !== null && _a !== void 0 ? _a : '', 60), "\" was refused: ").concat(cut(r.deny, 200)) : "the app started no task for the panel's \"".concat(cut((_b = asked.description) !== null && _b !== void 0 ? _b : '', 60), "\""))];
                case 7:
                    _e.sent();
                    looseLine($, NOT_STARTED(cut((_c = asked.description) !== null && _c !== void 0 ? _c : '', 60)));
                    _e.label = 8;
                case 8: return [2 /*return*/, (_d = r === null || r === void 0 ? void 0 : r.agentId) !== null && _d !== void 0 ? _d : ''];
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
                return [4 /*yield*/, panelStart($, planTalkTask(plan, item, text, who(true), "".concat(dir, "/").concat(PLANS_DIR)), one ? "About the task \"".concat(one.text, "\": ").concat(text) : text)];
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
            case 5: return [2 /*return*/, _b.apply(void 0, _c.concat([_d.apply(void 0, _e.concat([_f])), planActs($), at.item]))];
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
                var plan, task, _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0: return [4 /*yield*/, planChange($, id, function (plan) { return planAsked(plan, item, Date.now()); })];
                        case 1:
                            plan = _b.sent();
                            task = plan && planStartTask(plan, item, who(true), "".concat(dir, "/").concat(PLANS_DIR));
                            _a = plan && task;
                            if (!_a) return [3 /*break*/, 3];
                            return [4 /*yield*/, panelStart($, task)];
                        case 2:
                            _a = !(_b.sent());
                            _b.label = 3;
                        case 3:
                            if (!_a) return [3 /*break*/, 5];
                            return [4 /*yield*/, planChange($, id, function (again) { return planAsked(again, item, undefined); })];
                        case 4:
                            _b.sent();
                            _b.label = 5;
                        case 5: return [2 /*return*/];
                    }
                });
            }); })().catch(fail('to-do not started'));
        },
        task: function (id) { return openWork($, id); },
        done: function (id, item, task) { return void (dismiss($, task).catch(fail('card not marked done')), planChange($, id, function (plan) { return planTicked(plan, item); }).catch(fail('not marked done'))); },
        meet: function (kind, about) { return void meetPlan($, kind, about).catch(fail('talk not opened')); },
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
// ---- Talk on a plan, a phase, a to-do or a delivered card, and a meeting asked for in the chat: the talking window over this chat,
// about that (talking.tsx, hooks/meetings.ts) ----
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
                // A talk about a plan, a phase of it (with each of its delivered tasks) or one task of it
            ];
        }
    });
}); };
// A talk about a plan, a phase of it (with each of its delivered tasks) or one task of it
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
// Talk pressed beside a plan, a phase or a to-do: the window opens at once, about it, with nothing said in the chat
var meetPlan = function ($, kind, about) { return __awaiter(_this, void 0, void 0, function () {
    var plan, _a, m, _b;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                _a = planOf;
                return [4 /*yield*/, readOr($, planPath((_c = about.split('/')[0]) !== null && _c !== void 0 ? _c : ''))];
            case 1:
                plan = _a.apply(void 0, [_d.sent()]);
                if (!plan) return [3 /*break*/, 3];
                return [4 /*yield*/, planMeet($, plan, kind, about)];
            case 2:
                _b = _d.sent();
                return [3 /*break*/, 4];
            case 3:
                _b = undefined;
                _d.label = 4;
            case 4:
                m = _b;
                if (!m) return [3 /*break*/, 6];
                return [4 /*yield*/, talkOpen($, m)];
            case 5:
                _d.sent();
                _d.label = 6;
            case 6: return [2 /*return*/];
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
                // Talk on a delivered card
            ];
        }
    });
}); };
// Talk on a delivered card
var meetDelivery = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var card, _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, ownCards($)];
            case 1:
                card = (_c.sent()).find(function (one) { return one.id === id && !one.chat && !one.parentId; });
                if (!card) return [3 /*break*/, 4];
                _a = talkOpen;
                _b = [$];
                return [4 /*yield*/, deliveryMeet($, card)];
            case 2: return [4 /*yield*/, _a.apply(void 0, _b.concat([_c.sent()]))];
            case 3:
                _c.sent();
                _c.label = 4;
            case 4: return [2 /*return*/];
        }
    });
}); };
// A meeting the person asked for in the chat ("meet about the plan", "let's have a meeting about pricing"): the talking window opens
// about it, as Talk would open it, and the chat is told so, to say it in one line
var meetTyped = function ($, text) { return __awaiter(_this, void 0, void 0, function () {
    var asked, cards, t, _a, _b, m, _c, _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                asked = typedMeet(text);
                if (!asked)
                    return [2 /*return*/, ''];
                return [4 /*yield*/, ownCards($)];
            case 1:
                cards = (_f.sent()).filter(function (one) { return !one.chat && !one.parentId && stageOf([], one) === 'delivered'; }).sort(function (a, b) { var _a, _b; return ((_a = b.endedAt) !== null && _a !== void 0 ? _a : 0) - ((_b = a.endedAt) !== null && _b !== void 0 ? _b : 0); });
                _a = typedPick;
                _b = [asked];
                return [4 /*yield*/, plansRead($)];
            case 2:
                t = _a.apply(void 0, _b.concat([_f.sent(), cards, titleOf, plansView.seen, plansView.seenItem]));
                if (!!t) return [3 /*break*/, 3];
                _c = undefined;
                return [3 /*break*/, 10];
            case 3:
                if (!('card' in t)) return [3 /*break*/, 5];
                return [4 /*yield*/, deliveryMeet($, t.card)];
            case 4:
                _d = _f.sent();
                return [3 /*break*/, 9];
            case 5:
                if (!('idea' in t)) return [3 /*break*/, 6];
                _e = t.idea;
                return [3 /*break*/, 8];
            case 6: return [4 /*yield*/, planMeet($, t.plan, t.kind, t.about)];
            case 7:
                _e = _f.sent();
                _f.label = 8;
            case 8:
                _d = _e;
                _f.label = 9;
            case 9:
                _c = _d;
                _f.label = 10;
            case 10:
                m = _c;
                if (!m)
                    return [2 /*return*/, ''];
                return [4 /*yield*/, talkOpen($, m)];
            case 11:
                _f.sent();
                return [2 /*return*/, TALK_TYPED(cut(m.title, 80))];
        }
    });
}); };
