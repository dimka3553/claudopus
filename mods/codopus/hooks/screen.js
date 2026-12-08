"use strict";
// A task's own screen (bin/screen, screen/main.swift): what the hooks read and say of it, with no engine in it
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
exports.SCREEN_MISSING = exports.SCREEN_ASKED = exports.NO_VIEW = exports.opensView = exports.screenStop = exports.HANDED_BACK = exports.SCREEN_WAITS = exports.SCREEN_WAIT_MS = exports.screenWait = exports.screenView = exports.VIEW_SCREEN = exports.SCREEN_LINE = exports.screenOf = void 0;
// The screen a card serves now, by name: its background command `…/bin/screen NAME start`, for as long as that runs (the card
// drops the command as it ends, so the screen is never said to be there once it has gone)
var START = /(?:^|[\s'"/\\])bin[\\/]screen['"]?\s+([A-Za-z0-9][A-Za-z0-9._-]*)\s+start\b/;
var screenOf = function (card) {
    var _a, _b, _c;
    for (var _i = 0, _d = (_a = card === null || card === void 0 ? void 0 : card.bg) !== null && _a !== void 0 ? _a : []; _i < _d.length; _i++) {
        var one = _d[_i];
        var name_1 = (_c = START.exec((_b = one.cmd) !== null && _b !== void 0 ? _b : '')) === null || _c === void 0 ? void 0 : _c[1];
        if (name_1)
            return name_1;
    }
    return undefined;
};
exports.screenOf = screenOf;
// The card's line while it has one, and the one button that opens the person's window onto it, on the card and on a question
exports.SCREEN_LINE = 'Using its own screen';
exports.VIEW_SCREEN = 'View screen';
// What the runner is given to open that window: with the person's hands on it for a question that asks for them
var screenView = function (runner, name, title, isTheirs) { return __spreadArray(__spreadArray([runner, name, 'view'], (isTheirs ? ['--control'] : []), true), ['--title', title], false); };
exports.screenView = screenView;
// What waits for the person to hand it back, and what that counts as on the question: the window's own button
var screenWait = function (runner, name) { return [runner, name, 'wait']; };
exports.screenWait = screenWait;
exports.SCREEN_WAIT_MS = 600000;
exports.SCREEN_WAITS = 36;
exports.HANDED_BACK = 'Hand back';
var screenStop = function (runner, name) { return [runner, name, 'stop']; };
exports.screenStop = screenStop;
// A task's own command that opens the person's window onto its screen: that window is the person's, opened from View screen when
// the task asks for them, never by the task (7 Dec, the person: "show me that screen only when it really needs me")
var VIEW = /(?:^|[\s'"/\\])bin[\\/]screen['"]?\s+[A-Za-z0-9][A-Za-z0-9._-]*\s+view\b/;
var opensView = function (command) { return VIEW.test(command); };
exports.opensView = opensView;
var NO_VIEW = function (who) {
    return "Not run: ".concat(who, "'s window onto your screen opens only from View screen, when you need them. Do your part there out of their sight, and when only they can do a step, open its page and ask with `ask` and `screen: true`, which gives your question that button.");
};
exports.NO_VIEW = NO_VIEW;
// What a task is told of a question asked with `screen`: shown with the button, or left out with no screen of its own running
var SCREEN_ASKED = function (who, runner, name) {
    return " It has a View screen button and no others: a press opens a window onto your screen in front of everything on ".concat(who, "'s own screen, their mouse and keyboard working it, and your clicks and keys there are refused until they hand it back. Their Hand back is the answer: it comes to you as their press of \"").concat(exports.HANDED_BACK, "\", and the screen is yours again. If they answer in words instead, take the screen back with `").concat(runner, " ").concat(name, " back`.");
};
exports.SCREEN_ASKED = SCREEN_ASKED;
var SCREEN_MISSING = function (runner) {
    return " `screen` was left out: you have no screen of your own running. Start one in the background with `".concat(runner, " NAME start`, open the page there, then ask again.");
};
exports.SCREEN_MISSING = SCREEN_MISSING;
