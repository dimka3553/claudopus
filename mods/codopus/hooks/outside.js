"use strict";
// A call Claude Code blocked in a folder outside the chat's: which folder it was aimed at, whether that is outside, and what the
// card says of it. Plain code, nothing here touches the engine: src/codopus/prompts.tsx reads the settings and the folders and
// puts the block on the card. A chat opened in one project whose task works in another (27 Nov: a person's pushes and edits in a
// second project failed one after another, and nothing said why): Claude Code lets a task act only in the chat's folders and
// blocks what it does outside them, where a background task has nobody to ask. /add-dir changes the session's permissions, which
// a running task reads afresh at each call (Claude Code 2.1.330), so typed in the chat it lets every task of the chat work there
Object.defineProperty(exports, "__esModule", { value: true });
exports.FOLDER_ANSWERED = exports.FOLDER_DETAILS = exports.FOLDER_ASK = exports.OUTSIDE_COMMAND = exports.isOutsideAll = exports.isInFolder = exports.addedFolders = exports.refusedAim = exports.pathWhole = exports.FOLDER_RULE = exports.CHANGE_TOOLS = void 0;
var windows_1 = require("./windows");
/** The tools that change a file, whose block outside the chat's folders asks the person. */
exports.CHANGE_TOOLS = ['Edit', 'Write', 'MultiEdit', 'NotebookEdit'];
/** The start of the rule an ask about a folder keeps, which its answer is told by (asking.tsx, as a connector's). */
exports.FOLDER_RULE = 'folder:';
/** A path whole: ~ as `home`, a relative one from `from`, with no `.`, `..` or slash at its end. */
var pathWhole = function (path, from, home) {
    var p = (0, windows_1.slashed)(path.trim());
    var isAbs = p.startsWith('/') || /^[A-Za-z]:\//.test(p);
    var whole = p === '~' ? home : p.startsWith('~/') ? "".concat(home).concat(p.slice(1)) : isAbs ? p : "".concat(from, "/").concat(p);
    var _a = whole.split('/'), _b = _a[0], head = _b === void 0 ? '' : _b, rest = _a.slice(1);
    var kept = [];
    for (var _i = 0, rest_1 = rest; _i < rest_1.length; _i++) {
        var part = rest_1[_i];
        if (part === '..')
            kept.pop();
        else if (part && part !== '.')
            kept.push(part);
    }
    return "".concat(head, "/").concat(kept.join('/'));
};
exports.pathWhole = pathWhole;
var WORD = "('[^']+'|\"[^\"$`\\\\]+\"|[^\\s;&|'\"$`\\\\()<>]+)";
var MOVED = new RegExp("^\\s*(?:cd|pushd)\\s+".concat(WORD, "\\s*(?:&&|;|\\n|$)"));
var GIT_IN = new RegExp("(?:^|[\\s;&|(])git\\s+-C\\s+".concat(WORD));
/** What a refused call was aimed at: a file tool's file, else a command's folder where a leading `cd <path>` or a `git -C <path>`
 * moves it from the chat's (a path with a variable in it is not followed); '' for none. */
var refusedAim = function (tool, call, cwd, home) {
    var _a, _b, _c;
    if (!cwd)
        return '';
    var file = typeof call.file_path === 'string' ? call.file_path : typeof call.notebook_path === 'string' ? call.notebook_path : '';
    if (exports.CHANGE_TOOLS.includes(tool) || tool === 'Read')
        return file.trim() ? (0, exports.pathWhole)(file, cwd, home) : '';
    if (tool !== 'Bash')
        return '';
    var command = typeof call.command === 'string' ? call.command : '';
    var moved = (_b = (_a = MOVED.exec(command)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : (_c = GIT_IN.exec(command)) === null || _c === void 0 ? void 0 : _c[1];
    return moved ? (0, exports.pathWhole)(moved.replace(/^(['"])(.*)\1$/, '$2'), cwd, home) : '';
};
exports.refusedAim = refusedAim;
/** The folders a settings file adds, `permissions.additionalDirectories`, each whole. */
var addedFolders = function (text, cwd, home) {
    var _a, _b;
    try {
        var dirs = (_b = (_a = JSON.parse(text)) === null || _a === void 0 ? void 0 : _a.permissions) === null || _b === void 0 ? void 0 : _b.additionalDirectories;
        return Array.isArray(dirs) ? dirs.filter(function (one) { return typeof one === 'string' && Boolean(one.trim()); }).map(function (one) { return (0, exports.pathWhole)(one, cwd, home); }) : [];
    }
    catch (_c) {
        return [];
    }
};
exports.addedFolders = addedFolders;
/** Whether `path` is `folder` or inside it. */
var isInFolder = function (path, folder, isWindows) {
    if (isWindows === void 0) { isWindows = false; }
    var _a = isWindows ? [path.toLowerCase(), folder.toLowerCase()] : [path, folder], p = _a[0], f = _a[1];
    return Boolean(f) && (p === f || p.startsWith(f.endsWith('/') ? f : "".concat(f, "/")));
};
exports.isInFolder = isInFolder;
var TEMP_FOLDER = /^\/(?:private\/)?(?:tmp|var\/folders)(?:\/|$)|^[A-Za-z]:\/(?:tmp|Users\/[^/]+\/AppData\/Local\/Temp)(?:\/|$)/i;
var SCRATCHPAD = /\/claude-\d+\/[^/]+\/[^/]+\/scratchpad(?:\/|$)/;
/** Whether `path` is outside every one of `folders` (the chat's first, then those it adds, then the memory folder). The system's
 * temporary folders and the scratchpad count as inside; with no folder known, nothing is outside. */
var isOutsideAll = function (path, folders, isWindows) {
    if (isWindows === void 0) { isWindows = false; }
    return Boolean(path && folders[0]) && !TEMP_FOLDER.test(path) && !SCRATCHPAD.test(path) && !folders.some(function (folder) { return (0, exports.isInFolder)(path, folder, isWindows); });
};
exports.isOutsideAll = isOutsideAll;
/** What a blocked command's block adds: why it was blocked, and how to let tasks work there. `chat` and `shown` are the two
 * folders as the person reads them, `folder` the one to add as it is typed. */
var OUTSIDE_COMMAND = function (chat, shown, folder) {
    return "This chat was opened in ".concat(chat, ", and ").concat(shown, " is outside it, so Claude Code blocks what the task does there, one command at a time. To let tasks work there, type /add-dir ").concat(folder, " in the chat, or open a chat in ").concat(shown, " or in a folder that holds both.");
};
exports.OUTSIDE_COMMAND = OUTSIDE_COMMAND;
/** The question for a file change blocked there. */
var FOLDER_ASK = function (shown) { return "Claude Code blocked changes in ".concat(shown, ". Let this chat work there?"); };
exports.FOLDER_ASK = FOLDER_ASK;
/** What it is about. */
var FOLDER_DETAILS = function (chat, shown, file, tryAgain) { return [
    "This chat was opened in ".concat(chat, ", and ").concat(shown, " is outside it, so Claude Code blocks the task's changes there."),
    "It wanted to change ".concat(file || 'a file', "."),
    "Type the line below in the chat to let every task of this chat work there, then press ".concat(tryAgain, "."),
]; };
exports.FOLDER_DETAILS = FOLDER_DETAILS;
/** What the task is told of the person's answer to it. `who` is the person as the task names them. */
var FOLDER_ANSWERED = function (folder, said, isReply, who, tryAgain, dontAllow) {
    return isReply
        ? "".concat(who, " replied, in their own words, when asked to let this chat work in ").concat(folder, ", where Claude Code blocked your change: ").concat(said, "\nTheir words let nothing through: only `/add-dir ").concat(folder, "` typed in the chat does. If they say they have typed it, make the same change once more exactly as before; otherwise answer them with the `ask` tool, or carry on without it.")
        : said === tryAgain
            ? "".concat(who, " pressed \"").concat(tryAgain, "\" after being shown the line that lets this chat's tasks work in ").concat(folder, ". Make the same change once more now, exactly as before. If Claude Code blocks it again, the folder isn't added yet and your card asks again: do not ask in words, and do not make the change another way.")
            : "".concat(who, " pressed \"").concat(dontAllow, "\" when asked to let this chat work in ").concat(folder, ", where Claude Code blocked your change. Do not change files there, nor reach the same end by other means. Carry on without it, and say in your report what was left out.");
};
exports.FOLDER_ANSWERED = FOLDER_ANSWERED;
