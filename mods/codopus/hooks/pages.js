"use strict";
// A page Claude's page reader would not read for its robots.txt: which refusal that is, and the page's text as Codopus gives
// it instead. Plain code, nothing here touches the engine: src/codopus/pages.tsx reads the page through the host and gives it.
// WebFetch reads a page through Anthropic's page reader where the session has it (a cloud session, CLAUDE_CODE_WEBFETCH_USE_CCR_PROXY),
// and that reader reads the site's robots.txt first: when robots.txt cannot be read (an error, no answer in time) or turns
// automated readers away, the page is refused, and a second try within a few minutes is refused at once ("Not fetched: ...
// failed 12s ago ... (robots_disallowed)", code 0). Only that refusal is read again: a domain the safety check blocks
// ("Claude Code is unable to fetch from ..."), or could not check, stays refused, as does every other failure
Object.defineProperty(exports, "__esModule", { value: true });
exports.pageAnswer = exports.PAGE_WAIT = exports.PAGE_ASK = exports.readAnyway = exports.pageText = exports.robotsRefusal = exports.PAGE_MOST = void 0;
// The text is cut here: a longer tool result is put in a file and the model is shown only its first 2 KB
exports.PAGE_MOST = 40000;
// The refusal in one line, from the tool's error or from its note that the page failed moments ago; empty for anything else, a
// page that was read (whose own text may well speak of robots.txt) above all
var robotsRefusal = function (r) {
    var _a, _b, _c;
    var record = ((_a = r.result) !== null && _a !== void 0 ? _a : {});
    var said = String((_b = r.text) !== null && _b !== void 0 ? _b : (typeof r.result === 'string' ? r.result : ((_c = record.result) !== null && _c !== void 0 ? _c : '')));
    var isRefused = r.isError === true || (record.code === 0 && record.codeText === 'Not Fetched');
    return isRefused && /robots/i.test(said) ? said.replace(/\s+/g, ' ').trim().slice(0, 300) : '';
};
exports.robotsRefusal = robotsRefusal;
var ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', copy: '©', reg: '®', trade: '™', middot: '·', bull: '•', euro: '€', pound: '£' };
var unescaped = function (text) {
    return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (all, name) {
        var _a, _b;
        if (name[0] !== '#')
            return (_a = ENTITIES[name.toLowerCase()]) !== null && _a !== void 0 ? _a : all;
        var code = /x/i.test((_b = name[1]) !== null && _b !== void 0 ? _b : '') ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
        return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : all;
    });
};
// A tag, its attributes quoted or not: a quoted value may hold a > of its own
var TAG = "<(?:\"[^\"]*\"|'[^']*'|[^'\">])*>";
var tagsOut = function (html) { return html.replace(new RegExp(TAG, 'g'), ' '); };
// A page's words as a reader sees them: its title, then its main part when it marks one, with no scripts, menus, headers or
// footers; headings marked, list items and table cells kept apart, links with where they go
var pageText = function (html, base) {
    var _a, _b, _c, _d, _e, _f;
    var title = unescaped(tagsOut((_b = (_a = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : '')).replace(/\s+/g, ' ').trim();
    var link = function (href) {
        try {
            var to = new URL(unescaped(href), base);
            return /^https?:$/.test(to.protocol) ? to.toString() : '';
        }
        catch (_a) {
            return '';
        }
    };
    var whole = html.replace(/<!--[\s\S]*?-->/g, '');
    var main = (_f = (_d = (_c = whole.match(/<main\b[\s\S]*<\/main>/i)) === null || _c === void 0 ? void 0 : _c[0]) !== null && _d !== void 0 ? _d : (_e = whole.match(/<body\b[\s\S]*<\/body>/i)) === null || _e === void 0 ? void 0 : _e[0]) !== null && _f !== void 0 ? _f : whole;
    var body = main
        .replace(/<(script|style|noscript|svg|template|iframe|head|nav|header|footer|aside|form)\b[\s\S]*?<\/\1\s*>/gi, ' ')
        .replace(new RegExp("<h([1-6])\\b".concat(TAG.slice(1)), 'gi'), function (_, n) { return "\n\n".concat('#'.repeat(Number(n)), " "); })
        .replace(new RegExp("<a\\b(?:\"[^\"]*\"|'[^']*'|[^'\">])*?\\bhref\\s*=\\s*(\"[^\"]*\"|'[^']*')".concat(TAG.slice(1), "([\\s\\S]*?)</a>"), 'gi'), function (_, href, inner) {
        var words = tagsOut(inner).replace(/\s+/g, ' ').trim();
        var to = href.slice(1, -1).startsWith('#') ? '' : link(href.slice(1, -1));
        return words && to ? "".concat(words, " (").concat(to, ")") : words;
    })
        .replace(/<li\b[^>]*>/gi, '\n- ')
        .replace(/<(td|th)\b[^>]*>/gi, ' | ')
        .replace(/<br\b[^>]*>/gi, '\n')
        .replace(/<\/?(p|div|section|article|main|ul|ol|table|tr|thead|tbody|blockquote|pre|figure|figcaption|dl|dt|dd|h[1-6]|fieldset|details|summary)\b[^>]*>/gi, '\n');
    var text = unescaped(tagsOut(body))
        .split('\n')
        .map(function (line) { return line.replace(/[ \t\f\v ]+/g, ' ').trim(); })
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    return title && !text.startsWith("# ".concat(title)) ? "# ".concat(title, "\n\n").concat(text) : text;
};
exports.pageText = pageText;
// What the model reads in the tool's place: what happened, then the page's text, cut at PAGE_MOST
var readAnyway = function (refusal, url, text) {
    var isCut = text.length > exports.PAGE_MOST;
    return [
        "The person set Codopus to read a page itself when Claude's page reader refuses it over the site's robots.txt (".concat(refusal, "). Codopus read ").concat(url, " directly: here is its text, not shortened to your prompt").concat(isCut ? ", cut at ".concat(exports.PAGE_MOST.toLocaleString('en'), " of its ").concat(text.length.toLocaleString('en'), " characters") : '', "."),
        '',
        isCut ? text.slice(0, exports.PAGE_MOST) : text,
    ].join('\n');
};
exports.readAnyway = readAnyway;
// How Codopus asks for the page: as a browser would, saying who it is
exports.PAGE_ASK = { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh) Codopus', Accept: 'text/html, text/plain, */*;q=0.5' } };
exports.PAGE_WAIT = 30000;
// The tool's own record for the page Codopus read, or none where the site gave no page of text (an error, a PDF, no answer)
var pageAnswer = function (refusal, url, page) {
    var _a;
    var kind = String((_a = page === null || page === void 0 ? void 0 : page.headers['content-type']) !== null && _a !== void 0 ? _a : '').toLowerCase();
    if (!(page === null || page === void 0 ? void 0 : page.ok) || !/^$|text|json|xml/.test(kind))
        return undefined;
    var text = /html/.test(kind) || (!kind && /^\s*<(!doctype html|html)/i.test(page.text)) ? (0, exports.pageText)(page.text, url) : page.text;
    return { bytes: page.text.length, code: page.status, codeText: 'OK', result: (0, exports.readAnyway)(refusal, url, text), durationMs: 0, url: url };
};
exports.pageAnswer = pageAnswer;
