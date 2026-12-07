"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isChatCurl = exports.CURL_FLAGS = exports.CURL_LOCAL = exports.isChatOpen = exports.OPEN_APPS = exports.OPEN_FOLDER = exports.CHAT_LOOKS = exports.CHAT_GH = exports.CHAT_GIT = void 0;
// What the chat's own thread may run itself (lean.tsx, isChatRunnable): the looks, opens and local checks it is allowed. Pure,
// kept out of the joined hooks file
var texts_1 = require("./texts");
// It changes no file: only git's and gh's looks and a push or fetch, and a few that only say how things stand. Anything else (a
// script, a deploy, a file moved or removed, a merge, a pull) goes to a task
exports.CHAT_GIT = ['push', 'fetch', 'status', 'log', 'diff', 'show', 'branch', 'remote', 'rev-parse', 'ls-remote', 'describe', 'shortlog', 'blame'];
exports.CHAT_GH = ['view', 'list', 'status', 'checks', 'diff'];
exports.CHAT_LOOKS = ['ls', 'pwd', 'date', 'uptime', 'whoami', 'hostname', 'df', 'sw_vers', 'uname', 'which'];
// a folder: the current one, the home folder, or a path ending in / whose last name has no dot (Foo.app/ is an app)
exports.OPEN_FOLDER = /^(?:\.|~|\$HOME|(?:.*\/)?[^/.]+\/)$/;
exports.OPEN_APPS = ['safari', 'google chrome', 'chrome', 'chromium', 'vivaldi', 'firefox', 'arc', 'brave browser', 'microsoft edge', 'opera', 'orion', 'preview', 'quicktime player', 'photos', 'textedit', 'iina', 'vlc'];
var isChatOpen = function (args, isWindows) {
    var _a;
    if (isWindows === void 0) { isWindows = false; }
    var shown = 0;
    var isReveal = args.some(function (one) { return /^-[gnR]*R[gnR]*$/.test(one); });
    for (var i = 0; i < args.length; i++) {
        var one = args[i];
        if (one === '-a') {
            if (!exports.OPEN_APPS.includes(((_a = args[++i]) !== null && _a !== void 0 ? _a : '').toLowerCase()))
                return false;
        }
        else if (/^-[gnRet]+$/.test(one))
            continue;
        else if (one.startsWith('-'))
            return false;
        else if (/^https?:\/\//i.test(one) && exports.CURL_LOCAL.test(one))
            shown++;
        // a path: never a link of another kind or a page elsewhere, and for anything but -R a folder or one of the kinds above
        // (on Windows a path may start at its drive, C:/)
        else if ((/^[a-z][\w+.-]*:/i.test(one) && !(isWindows && /^[A-Za-z]:\//.test(one))) || !(isReveal || exports.OPEN_FOLDER.test(one) || texts_1.OPEN_VIEWS.test(one)))
            return false;
        else
            shown++;
    }
    return shown > 0;
};
exports.isChatOpen = isChatOpen;
// It asks how a server on this Mac stands: curl's plain GET or HEAD of a local address, -q first so it reads no curlrc (which could
// send its output into a file), its body printed or sent to /dev/null; none of curl's ways to send data, change the method or
// headers, follow a redirect elsewhere, write a file or read settings from one
exports.CURL_LOCAL = /^(?:https?:\/\/)?(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]|[\w-]+\.localhost)(?::\d+)?(?:[/?#]|$)/i;
exports.CURL_FLAGS = ['--silent', '--show-error', '--fail', '--fail-with-body', '--head', '--include', '--insecure', '--compressed', '--verbose', '-4', '-6'];
var isChatCurl = function (args, isWindows) {
    if (isWindows === void 0) { isWindows = false; }
    var asked = 0;
    if (args[0] !== '-q')
        return false;
    var _loop_1 = function (i) {
        var _a, _b;
        var flag = args[i];
        var joined;
        // --name=value, and a value joined to a short flag or to a run of them (-so /dev/null, -m5)
        if (flag.startsWith('--') && flag.includes('='))
            _a = [flag.slice(0, flag.indexOf('=')), flag.slice(flag.indexOf('=') + 1)], flag = _a[0], joined = _a[1];
        else if (/^-[sSfIikv]*[omw]/.test(flag)) {
            var m = /^-[sSfIikv]*([omw])(.*)$/.exec(flag);
            _b = ["-".concat(m[1]), m[2] || undefined], flag = _b[0], joined = _b[1];
        }
        var value = function () { var _a; return (_a = joined !== null && joined !== void 0 ? joined : args[++i]) !== null && _a !== void 0 ? _a : ''; };
        if (/^-[sSfIikv]+$/.test(flag) || exports.CURL_FLAGS.includes(flag))
            return out_i_1 = i, "continue";
        if (flag === '-o' || flag === '--output') {
            // (Windows' own name for it too)
            var to = value();
            if (to !== '/dev/null' && !(isWindows && /^nul$/i.test(to)))
                return { value: false };
        }
        else if (flag === '-w' || flag === '--write-out') {
            var format = value();
            if (/output\{/i.test(format) || format.startsWith('@'))
                return { value: false };
        }
        else if (['-m', '--max-time', '--connect-timeout'].includes(flag)) {
            if (!/^\d+(?:\.\d+)?$/.test(value()))
                return { value: false };
        }
        else if (flag === '--url') {
            if (!exports.CURL_LOCAL.test(value()))
                return { value: false };
            asked++;
        }
        else if (flag.startsWith('-') || !exports.CURL_LOCAL.test(flag))
            return { value: false };
        else
            asked++;
        out_i_1 = i;
    };
    var out_i_1;
    for (var i = 1; i < args.length; i++) {
        var state_1 = _loop_1(i);
        i = out_i_1;
        if (typeof state_1 === "object")
            return state_1.value;
    }
    return asked > 0;
};
exports.isChatCurl = isChatCurl;
