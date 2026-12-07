"use strict";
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
exports.questionSvg = void 0;
// The picture of a task's question with buttons, as an SVG (src/codopus/pictures.tsx makes the PNG from it): it touches nothing
// of the engine, and is kept out of the joined hooks file, which may not pass 1 MB
var escapeXml = function (text) { return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
// A line cut to what it has room for, at the end of a word
var cut = function (text, most) {
    var end = text.lastIndexOf(' ', most);
    return text.length <= most ? text : "".concat(text.slice(0, end > most / 2 ? end : most), " \u2026");
};
var QUESTION_W = 1200;
var QUESTION_PAD = 56;
var QUESTION_FONT = "-apple-system, 'SF Pro Text', 'Helvetica Neue', Helvetica, Arial, sans-serif";
// About how wide a letter is, as a share of its size: lines are broken by it, as an SVG breaks none itself
var LETTER_W = 0.5;
var wrapped = function (text, size, width, most) {
    var _a, _b;
    var per = Math.max(8, Math.floor(width / (size * LETTER_W)));
    var lines = [];
    for (var _i = 0, _c = text.split('\n'); _i < _c.length; _i++) {
        var para = _c[_i];
        var line = '';
        for (var _d = 0, _e = para.split(/\s+/).filter(Boolean); _d < _e.length; _d++) {
            var word = _e[_d];
            var next = line ? "".concat(line, " ").concat(word) : word;
            if (next.length <= per)
                line = next;
            else {
                if (line)
                    lines.push(line);
                line = word.length > per ? "".concat(word.slice(0, per - 1), "\u2026") : word;
            }
        }
        lines.push(line);
    }
    while (lines.length && !((_a = lines.at(-1)) === null || _a === void 0 ? void 0 : _a.trim()))
        lines.pop();
    return lines.length > most ? __spreadArray(__spreadArray([], lines.slice(0, most - 1), true), ["".concat(((_b = lines[most - 1]) !== null && _b !== void 0 ? _b : '').replace(/\s*\S*$/, ''), " \u2026")], false) : lines;
};
// What the task said of each button in what the question is about: a line that begins with the button's words ("- Release it: …"),
// taken out of the rest
var choiceSaid = function (details, choices) {
    var lines = details.split('\n');
    var said = choices.map(function (choice) {
        var _a, _b;
        var words = choice.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        var at = lines.findIndex(function (line) { return new RegExp("^\\s*(?:[-*\u2022]|\\d+[.)])?\\s*[*_\"\u201C']*".concat(words, "[*_\"\u201D']*\\s*(?:[:\u2014\u2013]|-\\s)\\s*(.+)$"), 'i').test(line); });
        if (at < 0)
            return '';
        var _c = (_b = new RegExp("^\\s*(?:[-*\u2022]|\\d+[.)])?\\s*[*_\"\u201C']*".concat(words, "[*_\"\u201D']*\\s*(?:[:\u2014\u2013]|-\\s)\\s*(.+)$"), 'i').exec((_a = lines[at]) !== null && _a !== void 0 ? _a : '')) !== null && _b !== void 0 ? _b : [], _d = _c[1], text = _d === void 0 ? '' : _d;
        lines[at] = '\u0000';
        return text.trim().replace(/^\w/, function (c) { return c.toUpperCase(); });
    });
    return { said: said, rest: lines.filter(function (line) { return line !== '\u0000'; }).join('\n').replace(/\n{3,}/g, '\n\n').trim() };
};
var questionSvg = function (title, text, details, choices) {
    var inner = QUESTION_W - QUESTION_PAD * 2;
    var _a = choiceSaid(details, choices), said = _a.said, rest = _a.rest;
    var cols = choices.length === 3 ? 3 : choices.length >= 2 ? 2 : 1;
    var gap = 24;
    var boxW = (inner - gap * (cols - 1)) / cols;
    var parts = [];
    var y = QUESTION_PAD;
    var line = function (words, size, color, x, weight) {
        if (weight === void 0) { weight = 400; }
        y += Math.round(size * 1.35);
        parts.push("<text x=\"".concat(x, "\" y=\"").concat(y, "\" font-family=\"").concat(QUESTION_FONT, "\" font-size=\"").concat(size, "\" font-weight=\"").concat(weight, "\" fill=\"").concat(color, "\">").concat(escapeXml(words), "</text>"));
    };
    line(cut("Question \u00B7 ".concat(title), 90), 22, '#a8a6a0', QUESTION_PAD);
    y += 10;
    for (var _i = 0, _b = wrapped(text, 40, inner, 4); _i < _b.length; _i++) {
        var one = _b[_i];
        line(one, 40, '#f5a524', QUESTION_PAD, 600);
    }
    if (rest) {
        y += 14;
        for (var _c = 0, _d = wrapped(rest, 24, inner, 12); _c < _d.length; _c++) {
            var one = _d[_c];
            line(one, 24, '#d6d4ca', QUESTION_PAD);
        }
    }
    y += 36;
    var _loop_1 = function (row) {
        var inRow = choices.slice(row, row + cols);
        var bodies = inRow.map(function (choice, n) { var _a; return ({ choice: choice, n: row + n, lines: wrapped((_a = said[row + n]) !== null && _a !== void 0 ? _a : '', 22, boxW - 48, 8), head: wrapped(choice, 30, boxW - 104, 2) }); });
        var boxH = Math.max.apply(Math, bodies.map(function (one) { return 40 + one.head.length * 40 + (one.lines.length ? 14 + one.lines.length * 30 : 0) + 28; }));
        bodies.forEach(function (one, n) {
            var x = QUESTION_PAD + n * (boxW + gap);
            parts.push("<rect x=\"".concat(x, "\" y=\"").concat(y, "\" width=\"").concat(boxW, "\" height=\"").concat(boxH, "\" rx=\"16\" fill=\"#34332f\" stroke=\"#55534c\" stroke-width=\"2\"/>"));
            parts.push("<circle cx=\"".concat(x + 46, "\" cy=\"").concat(y + 54, "\" r=\"22\" fill=\"#f5a524\"/><text x=\"").concat(x + 46, "\" y=\"").concat(y + 63, "\" text-anchor=\"middle\" font-family=\"").concat(QUESTION_FONT, "\" font-size=\"26\" font-weight=\"700\" fill=\"#262624\">").concat(one.n + 1, "</text>"));
            one.head.forEach(function (words, k) { return parts.push("<text x=\"".concat(x + 84, "\" y=\"").concat(y + 64 + k * 40, "\" font-family=\"").concat(QUESTION_FONT, "\" font-size=\"30\" font-weight=\"600\" fill=\"#f0eee6\">").concat(escapeXml(words), "</text>")); });
            one.lines.forEach(function (words, k) { return parts.push("<text x=\"".concat(x + 24, "\" y=\"").concat(y + 40 + one.head.length * 40 + 14 + 24 + k * 30, "\" font-family=\"").concat(QUESTION_FONT, "\" font-size=\"22\" fill=\"#c9c7bd\">").concat(escapeXml(words), "</text>")); });
        });
        y += boxH + gap;
    };
    // The buttons, a box each, in rows of `cols`
    for (var row = 0; row < choices.length; row += cols) {
        _loop_1(row);
    }
    y += 8;
    line('Press a button on the card, or answer in your own words.', 22, '#a8a6a0', QUESTION_PAD);
    var height = Math.ceil(y + QUESTION_PAD - 12);
    return "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"".concat(QUESTION_W, "\" height=\"").concat(height, "\" viewBox=\"0 0 ").concat(QUESTION_W, " ").concat(height, "\"><rect width=\"").concat(QUESTION_W, "\" height=\"").concat(height, "\" fill=\"#262624\"/>").concat(parts.join(''), "</svg>");
};
exports.questionSvg = questionSvg;
