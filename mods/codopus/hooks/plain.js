"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usageSign = exports.KEY_ASK_SHOWN = exports.CC_REFUSALS = exports.personMeant = exports.linkName = exports.MADE_KINDS = exports.CHAT_SHAPES = exports.hideKeys = void 0;
var shell_1 = require("./shell");
var usage_1 = require("./usage");
var usage_bar_1 = require("./usage-bar");
// Pure helpers of the joined hooks file's parts, each read there by the same name: moved here to keep that file under the engine's
// 1 MB (src/codopus/build.mjs). Each part says where it uses one
// Keys and passwords in what memory keeps, hidden as bin/catch-up hides them: the distinctive shapes keys and tokens take, a private
// key whole, a password inside an address, a value given to a name that says it is a key, a signed address's signature, and a
// bearer token. Ordinary words,
// paths, ids and hashes pass
var hideKeys = function (text) {
    return text
        .replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, '[key hidden]')
        .replace(/\b(?:ghp_|gho_|ghu_|ghs_|ghr_|github_pat_|glpat-|xox[abprs]-|AIza|ya29\.)[A-Za-z0-9_.-]{10,}/g, '[key hidden]')
        .replace(/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g, '[key hidden]')
        .replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g, '[key hidden]')
        .replace(/\b(?:GOCSPX-|ntn_|sbp_|lin_api_|r8_|glsa_|dop_v1_|shpat_|shpss_|xapp-)[A-Za-z0-9_-]{16,}/g, '[key hidden]')
        .replace(/\bsecret_(?=[A-Za-z]*\d)[A-Za-z0-9]{32,}/g, '[key hidden]')
        .replace(/\bSG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}/g, '[key hidden]')
        .replace(/\b\d{8,10}:AA[A-Za-z0-9_-]{30,}/g, '[key hidden]')
        .replace(/\bsk-(?:ant|proj|svcacct|admin)-[A-Za-z0-9_-]{16,}/g, '[key hidden]')
        .replace(/\b(?:sk|pk|rk|hf|npm|vck|whsec)[-_](?:(?:live|test)_)?(?=[A-Za-z0-9]*\d[A-Za-z0-9]*\d)[A-Za-z0-9]{16,}/g, '[key hidden]')
        .replace(/(\\?"(?:key|name)\\?"[ \t]*:[ \t]*\\?"[A-Z0-9_]*(?:KEY|SECRET|TOKEN|PASSWORD|PASSWD|PWD|CREDENTIALS?)\\?"[ \t]*,[ \t]*\\?"value\\?"[ \t]*:[ \t]*\\?")(?:[^"\\]|\\[^"])+(?=\\?")/g, '$1[hidden]')
        .replace(/(\bAuthorization\\?["']?[ \t]*[:=][ \t]*\\?["']?[ \t]*(?:Basic|Bearer|token)[ \t]+)[^\s"'\\]{8,}/gi, '$1[hidden]')
        .replace(/(\{[^{}]*\\*"(?:key|name)\\*"[ \t]*:[ \t]*\\*"[A-Z0-9_]*(?:KEY|SECRET|TOKEN|PASSWORD|PASSWD|PASS|PWD|CREDENTIALS?)\\*"[^{}]*\})/g, function (o) { return o.replace(/(\\*"value\\*"[ \t]*:[ \t]*\\*")(?:[^"\\]|\\[^"])+/g, '$1[hidden]'); })
        .replace(/(--password[ =]|\bcurl\b[^\n]*?\s-u[ \t]*[^\s:]+:)(?!\[(?:key )?hidden\])[^\s"'`]{4,}/g, '$1[hidden]')
        .replace(/(\bhooks\.slack\.com\/(?:services|workflows|triggers)\/)[A-Za-z0-9/_-]+/g, '$1[hidden]')
        .replace(/(\b[a-z][a-z0-9+.-]*:\/\/[^/\s:@]+:)[^/\s@]+@/gi, '$1[hidden]@')
        .replace(/(\b[A-Za-z0-9_]*(?:[Aa][Pp][Ii][_-]?[Kk][Ee][Yy]|[Aa][Cc][Cc][Oo][Uu][Nn][Tt][_-]?[Kk][Ee][Yy]|[Aa][Cc][Cc][Ee][Ss][Ss][_-]?[Kk][Ee][Yy]|[Ss][Ee][Cc][Rr][Ee][Tt]|[Tt][Oo][Kk][Ee][Nn]|[Pp][Aa][Ss][Ss][Ww][Oo][Rr][Dd]|[Pp][Aa][Ss][Ss][Ww][Dd]|[Pp][Rr][Ii][Vv][Aa][Tt][Ee][_-]?[Kk][Ee][Yy])\\*["']?[ \t]*[=:][ \t]*\\*["']?)(?!\[(?:key )?hidden\])(?!(?:[Tt]rue|[Ff]alse|[Nn]ull|NULL|[Nn]one|undefined|TRUE|FALSE|NONE)\b)(?!\d{1,7}\b)[^\s"'`,;\\]{4,}/g, '$1[hidden]')
        .replace(/(\b[A-Z0-9_]*(?:_KEY|_PWD|_PASS)\\*["']?[ \t]*[=:][ \t]*\\*["']?)(?!\[(?:key )?hidden\])(?![/~.])[^\s"'`,;\\]{4,}/g, '$1[hidden]')
        .replace(/([?&](?:Policy|Signature|X-Amz-Signature|X-Amz-Credential|X-Amz-Security-Token|sig|token|access_token|api_key|apikey|key)=)(?!\[(?:key )?hidden\])[^&\s"'<>),]+/gi, '$1[hidden]')
        .replace(/(\bBearer[ \t]+)[A-Za-z0-9._~+/=-]{16,}/g, '$1[hidden]');
};
exports.hideKeys = hideKeys;
// What the chat's own command may not be: a file read or search, which the chat does with Read, Grep and Glob, one that names a saved
// paste (the agent that needs it reads it), and a runner of the mod's (an admin command, a key, a release), which a task runs
// The shape each of these passes in, told with a refusal of one that does not
exports.CHAT_SHAPES = {
    start: 'On Windows, a `start ""` the chat runs itself shows a page of a local server (http://localhost:3000), a folder, or a file that is only looked at (a picture, a PDF, a page, a text, a video), as `explorer.exe` does a folder or `explorer.exe /select,<file>` a file in Explorer; sent with `run_in_background: true`.',
    open: 'An `open` the chat runs itself shows a page of a local server (http://localhost:3000), a folder, or a file that is only looked at (a picture, a PDF, a page, a text, a video), optionally in a named browser or viewer (`-a Vivaldi`), or shows a file in the Finder with `-R`; sent with `run_in_background: true`.',
    curl: 'A `curl` the chat runs itself starts with -q (so it reads no curlrc) and is a plain GET or HEAD of a local address (localhost, 127.0.0.1, [::1]), its body printed or sent to /dev/null, never to a file: flags -s -S -f -I -i -k -v, -o /dev/null, -w with a format, -m; no -L, -X, -H, -d, -F, -T or -O; sent with `run_in_background: true`.',
    preview_start: "The browser pane's `preview_start` runs in the chat only with a `url` of a local address (http://localhost:3000); one that starts a server by its name is a task's.",
};
// Each kind of file a tile is drawn for: how it is told by its name, its word for one and for several, and its badge
exports.MADE_KINDS = [
    { kind: 'picture', test: /\.(png|jpe?g|gif|webp|svg|heic|heif|tiff?|bmp)$/i, one: 'picture', many: 'pictures', badge: 'IMG', color: '#3A78C9' },
    { kind: 'video', test: /\.(mp4|mov|webm|m4v|mkv|avi)$/i, one: 'video', many: 'videos', badge: 'VID', color: '#8B5CF6' },
    { kind: 'pdf', test: /\.pdf$/i, one: 'PDF', many: 'PDFs', badge: 'PDF', color: '#D0473E' },
    { kind: 'sheet', test: /\.(xlsx?|csv|numbers)$/i, one: 'spreadsheet', many: 'spreadsheets', badge: 'XLS', color: '#23955A' },
    { kind: 'doc', test: /\.(docx?|pages|pptx?|key|md|txt|html?)$/i, one: 'document', many: 'documents', badge: 'DOC', color: '#6B6A65' },
    { kind: 'file', test: /^/, one: 'file', many: 'files', badge: '', color: '#6B6A65' },
];
var linkName = function (link) {
    var _a, _b, _c, _d;
    var _e = link.replace(/^https?:\/\//, '').replace(/[?#].*$/, '').replace(/\/$/, '').split('/'), _f = _e[0], host = _f === void 0 ? '' : _f, rest = _e.slice(1);
    // A pull request or an issue by its repo and number, "clipify #70", as it is spoken of; a published page as one
    if (/^(www\.)?(github|gitlab)\.com$/.test(host) && /^(pull|issues|merge_requests)$/.test((_a = rest.at(-2)) !== null && _a !== void 0 ? _a : '') && /^\d+$/.test((_b = rest.at(-1)) !== null && _b !== void 0 ? _b : ''))
        return "".concat(rest.at(-3) === '-' ? rest.at(-4) : rest[1], " #").concat(rest.at(-1));
    var last = (_c = rest.at(-1)) !== null && _c !== void 0 ? _c : '';
    // "os.example.com/reports/362" is "os report 362": the site's first word, the kind of page in the singular, and the page
    var kind = rest.length > 1 ? ((_d = rest.at(-2)) !== null && _d !== void 0 ? _d : '').replace(/(?<=\w{3})s$/, '') : '';
    return last ? "".concat(host.replace(/^www\./, '').split('.')[0], " ").concat(kind ? "".concat(kind, " ") : '').concat(last).slice(0, 40) : host.replace(/^www\./, '');
};
exports.linkName = linkName;
// What an allowed Write or Edit leaves in a file that held `before`: undefined when that cannot be worked out
var personMeant = function (e, before) {
    var input = e;
    if (e.tool === 'Write')
        return typeof input.content === 'string' ? input.content : undefined;
    var edit = function (text, one) {
        if (text === undefined || typeof one.old_string !== 'string' || typeof one.new_string !== 'string')
            return undefined;
        if (one.old_string === '')
            return text === '' ? one.new_string : undefined;
        if (!text.includes(one.old_string))
            return undefined;
        return one.replace_all ? text.split(one.old_string).join(one.new_string) : text.replace(one.old_string, function () { return String(one.new_string); });
    };
    if (e.tool === 'Edit')
        return edit(before !== null && before !== void 0 ? before : undefined, input);
    if (e.tool === 'MultiEdit' && Array.isArray(input.edits))
        return input.edits.reduce(function (text, one) { return edit(text, (one !== null && one !== void 0 ? one : {})); }, before !== null && before !== void 0 ? before : undefined);
    return undefined;
};
exports.personMeant = personMeant;
// Claude Code's own refusals, as its result or its deny begins (its texts in 2.1.325), and who refused, for the card
exports.CC_REFUSALS = [
    ['Permission for this action was denied by the Claude Code auto mode classifier', "Claude Code's auto mode blocked it"],
    ['Permission for this command was denied by a built-in Claude Code safety check', 'a built-in Claude Code safety check blocked it'],
    ['Permission for this tool use was denied. It requires approval, and this session has no approval surface', "it needs your OK, and Claude Code can't ask you in a background task"],
    ['Permission for this tool use was denied: it requires interactive approval', "it needs your OK, and Claude Code can't ask you in a background task"],
    ['no approval surface in this session', "it needs your OK, and Claude Code can't ask you in a background task"],
    ['nobody can be asked in this headless run', "it needs your OK, and Claude Code can't ask you in a background task"],
];
// What a task is told once its question for a key is on its card
var KEY_ASK_SHOWN = function (root, name, isSaved, beside) {
    return "Shown on your card as the box for ".concat(name, ": your question, what it is about, where to get it").concat(isSaved ? ", that it replaces the ".concat(name, " saved now") : beside ? ", and that ".concat(beside, " stays saved beside it") : '', ", with Paste it, Don't give it and Answer in words. {Name} pastes it there; it never passes through you or the chat. Once it is saved you are told, and then you run your command through `").concat((0, shell_1.runnerAt)(root, 'secret'), " ").concat(name, " here '<command using $").concat(name, ">'`. Never wait for it with a command or a timer: with nothing else to do, end your step.");
};
exports.KEY_ASK_SHOWN = KEY_ASK_SHOWN;
var usageSign = function (f) {
    var _a, _b;
    var meter = function (claude, used) { return [(0, usage_1.meterOf)(claude, used, 18), (0, usage_1.meterOf)(claude, used, usage_bar_1.USAGE_CELLS)]; };
    return JSON.stringify([(0, usage_1.gbText)(f.memUsed), (0, usage_1.isMemoryHigh)(f), meter(f.memClaude / f.memTotal, f.memUsed / f.memTotal), f.cpu === undefined ? 0 : [(0, usage_1.pctText)(f.cpu), meter((_a = f.cpuClaude) !== null && _a !== void 0 ? _a : 0, f.cpu)], f.gpu === undefined ? 0 : [(0, usage_1.pctText)(f.gpu), meter((_b = f.gpuClaude) !== null && _b !== void 0 ? _b : 0, f.gpu)], f.battery ? (0, usage_1.batteryShown)(f.battery) : 0, f.disk === undefined ? 0 : (0, usage_1.rateText)(f.disk), f.net === undefined ? 0 : (0, usage_1.rateText)(f.net)]);
};
exports.usageSign = usageSign;
