"use strict";
// The terminal's cells, packed as Claude Code's Raster takes them, and the octopus's pictures in them: pure, used by the terminal's
// drawing in src/codopus/term-art.tsx (moved out of the joined hooks file, which may not pass 1 MB)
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
exports.doubledCells = exports.quadCells = exports.QUADS = exports.TERM_OCTO = exports.TERM_OCTO_HEAD = exports.brailleOf = exports.TINY = exports.colorOf = exports.glyphCells = exports.packed = exports.toBase64 = exports.B64 = exports.TERM_DEFAULT = void 0;
// The terminal's own colour, for a see-through pixel: the octopus sits on a dark terminal as on a light one
exports.TERM_DEFAULT = 0x01000000;
// ---- Cells, packed as the Raster takes them ----
exports.B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
var toBase64 = function (bytes) {
    var _a, _b, _c;
    var out = '';
    for (var i = 0; i < bytes.length; i += 3) {
        var n = (((_a = bytes[i]) !== null && _a !== void 0 ? _a : 0) << 16) | (((_b = bytes[i + 1]) !== null && _b !== void 0 ? _b : 0) << 8) | ((_c = bytes[i + 2]) !== null && _c !== void 0 ? _c : 0);
        out += exports.B64.charAt((n >> 18) & 63) + exports.B64.charAt((n >> 12) & 63) + (i + 1 < bytes.length ? exports.B64.charAt((n >> 6) & 63) : '=') + (i + 2 < bytes.length ? exports.B64.charAt(n & 63) : '=');
    }
    return out;
};
exports.toBase64 = toBase64;
// Cells, row by row, each [glyph, foreground, background] as little-endian 32-bit words
var packed = function (words) {
    var bytes = new Uint8Array(words.length * 4);
    words.forEach(function (word, i) {
        bytes[i * 4] = word & 255;
        bytes[i * 4 + 1] = (word >>> 8) & 255;
        bytes[i * 4 + 2] = (word >>> 16) & 255;
        bytes[i * 4 + 3] = (word >>> 24) & 255;
    });
    return (0, exports.toBase64)(bytes);
};
exports.packed = packed;
// One glyph per cell in one colour, on the terminal's own
var glyphCells = function (glyphs, color) { return ({
    columns: __spreadArray([], glyphs, true).length,
    rows: 1,
    cells: (0, exports.packed)(__spreadArray([], glyphs, true).flatMap(function (ch) { var _a; return [ch === ' ' ? 0x20 : ((_a = ch.codePointAt(0)) !== null && _a !== void 0 ? _a : 0x20), ch === ' ' ? exports.TERM_DEFAULT : color, exports.TERM_DEFAULT]; })),
}); };
exports.glyphCells = glyphCells;
var colorOf = function (hex) {
    var h = hex.replace('#', '');
    var full = h.length === 3 ? __spreadArray([], h, true).map(function (ch) { return ch + ch; }).join('') : h.slice(0, 6);
    var n = Number.parseInt(full, 16);
    return Number.isFinite(n) ? n : -1;
};
exports.colorOf = colorOf;
// The band's octopus, one line tall: three cells of braille dots, each 2 by 4, a tiny octopus of 6 by 4 dots. At work its arms
// paddle; happy, it lifts them, then rests
exports.TINY = {
    working: [
        ['.####.', '#.##.#', '######', '#.#.#.'],
        ['.####.', '#.##.#', '######', '.#.#.#'],
    ],
    happy: [
        ['#.##.#', '##..##', '.####.', '.#..#.'],
        ['.####.', '#.##.#', '######', '#.#.#.'],
    ],
};
var brailleOf = function (rows) {
    var _a, _b, _c, _d, _e;
    var out = '';
    var bits = [
        [0x01, 0x08],
        [0x02, 0x10],
        [0x04, 0x20],
        [0x40, 0x80],
    ];
    for (var c = 0; c < ((_b = (_a = rows[0]) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0); c += 2) {
        var n = 0;
        for (var y = 0; y < 4; y += 1)
            for (var x = 0; x < 2; x += 1)
                if (((_c = rows[y]) === null || _c === void 0 ? void 0 : _c[c + x]) === '#')
                    n |= (_e = (_d = bits[y]) === null || _d === void 0 ? void 0 : _d[x]) !== null && _e !== void 0 ? _e : 0;
        out += String.fromCodePoint(0x2800 + n);
    }
    return out;
};
exports.brailleOf = brailleOf;
// The terminal's octopus: 14 by 6 pixels, each cell four of them (▘▝▖▗ and their joins) in one colour on the terminal's own, so it
// is three rows tall, the size of Claude Code's own mark beside its three lines. Each picture of it, and how each state plays them
exports.TERM_OCTO_HEAD = ['...########...', '..##########..', '..##..##..##..', '..##########..'];
exports.TERM_OCTO = {
    rest: __spreadArray(__spreadArray([], exports.TERM_OCTO_HEAD, true), ['..#.#.##.#.#..', '.#..#....#..#.'], false),
    paddle: __spreadArray(__spreadArray([], exports.TERM_OCTO_HEAD, true), ['..#.#.##.#.#..', '..#.#....#.#..'], false),
    hand: ['...########.#.', '..##########.#', '..##..##..###.', '..##########..', '..#.#.##.#....', '.#..#....#....'],
    cheer: __spreadArray(__spreadArray([], exports.TERM_OCTO_HEAD, true), ['.#.#..##..#.#.', '#..#......#..#'], false),
    wave: ['...########...', '..##########.#', '..##..##..####', '..##########..', '..#.#.##.#....', '.#..#....#....'],
    jump: ['..............', '...########...', '..##########..', '..##..##..##..', '..##########..', '.#.#.#..#.#.#.'],
};
exports.QUADS = ' ▘▝▀▖▌▞▛▗▚▐▜▄▙▟█';
var quadCells = function (rows, color) {
    var _a, _b, _c;
    var width = Math.ceil(((_b = (_a = rows[0]) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0) / 2);
    var height = Math.ceil(rows.length / 2);
    var on = function (x, y) { var _a; return (((_a = rows[y]) === null || _a === void 0 ? void 0 : _a[x]) === '#' ? 1 : 0); };
    var words = [];
    for (var r = 0; r < height; r += 1)
        for (var c = 0; c < width; c += 1) {
            var n = on(2 * c, 2 * r) | (on(2 * c + 1, 2 * r) << 1) | (on(2 * c, 2 * r + 1) << 2) | (on(2 * c + 1, 2 * r + 1) << 3);
            words.push(n ? ((_c = exports.QUADS.codePointAt(n)) !== null && _c !== void 0 ? _c : 0x20) : 0x20, n ? color : exports.TERM_DEFAULT, exports.TERM_DEFAULT);
        }
    return { columns: width, rows: height, cells: (0, exports.packed)(words) };
};
exports.quadCells = quadCells;
// Twice as large: each pixel two cells wide and one tall, which is square on a terminal
var doubledCells = function (rows, color) {
    var _a, _b;
    var width = ((_b = (_a = rows[0]) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0) * 2;
    var words = [];
    for (var _i = 0, rows_1 = rows; _i < rows_1.length; _i++) {
        var row = rows_1[_i];
        for (var _c = 0, row_1 = row; _c < row_1.length; _c++) {
            var ch = row_1[_c];
            for (var i = 0; i < 2; i += 1)
                words.push(ch === '#' ? 0x2588 : 0x20, ch === '#' ? color : exports.TERM_DEFAULT, exports.TERM_DEFAULT);
        }
    }
    return { columns: width, rows: rows.length, cells: (0, exports.packed)(words) };
};
exports.doubledCells = doubledCells;
