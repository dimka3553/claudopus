"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.drawingFits = exports.sizeSaid = exports.drawingSize = exports.FIT_CHARS = exports.FIT_DEEP = exports.FIT_PARTS = void 0;
// How big a drawing is as the app counts it, and whether it fits: pure, kept out of the joined hooks file (common.tsx uses it)
// The app's check of a tab's drawing before it draws it: at most 2000 parts (each element and each text in it), 32 elements deep
// and 262144 characters as sent. Past any of them it throws the drawing away whole, says nothing, and the tab shows "Nothing to
// show yet" until a drawing that fits comes (19 Nov: a task with 22 helpers and 206 ended commands). Codopus keeps every
// drawing under these, with room for what the engine adds as it sends one
exports.FIT_PARTS = 1800;
exports.FIT_DEEP = 30;
exports.FIT_CHARS = 230000;
var fitsSeen = new WeakMap();
// How big a drawing is as the app counts it: its parts, characters and depth, counted until one is past its limit, or to the end
// (`isWhole`) for the log to say by how much
var drawingSize = function (drawing, isWhole) {
    if (isWhole === void 0) { isWhole = false; }
    var parts = 0;
    var deepest = 0;
    var chars = 0;
    var walk = function (node, depth) {
        var _a, _b, _c;
        if (!isWhole && (parts > exports.FIT_PARTS || chars > exports.FIT_CHARS || deepest > exports.FIT_DEEP))
            return;
        if (typeof node === 'string' || typeof node === 'number')
            return void ((parts += 1), (chars += String(node).length + 2));
        if (!node || typeof node !== 'object')
            return;
        if (Array.isArray(node))
            return void node.forEach(function (child) { return walk(child, depth); });
        var el = node;
        if (!el.props && el.type === undefined)
            return;
        parts += 1;
        deepest = Math.max(deepest, depth + 1);
        var props = {};
        for (var _i = 0, _d = Object.entries((_a = el.props) !== null && _a !== void 0 ? _a : {}); _i < _d.length; _i++) {
            var _e = _d[_i], key = _e[0], value = _e[1];
            if (key !== 'children' && typeof value !== 'function' && value !== undefined)
                props[key] = value;
        }
        chars += JSON.stringify({ type: typeof el.type === 'string' ? el.type : '', props: props }).length + 14;
        walk((_b = el.children) !== null && _b !== void 0 ? _b : (_c = el.props) === null || _c === void 0 ? void 0 : _c.children, depth + 1);
    };
    walk(drawing, 0);
    return { parts: parts, chars: chars, deepest: deepest };
};
exports.drawingSize = drawingSize;
// What the log says of a drawing too big: each count beside its limit
var sizeSaid = function (drawing) {
    var _a = (0, exports.drawingSize)(drawing, true), parts = _a.parts, chars = _a.chars, deepest = _a.deepest;
    return "".concat(parts, " of ").concat(exports.FIT_PARTS, " parts, ").concat(chars, " of ").concat(exports.FIT_CHARS, " characters, ").concat(deepest, " of ").concat(exports.FIT_DEEP, " deep");
};
exports.sizeSaid = sizeSaid;
var drawingFits = function (drawing) {
    if (!drawing || typeof drawing !== 'object')
        return true;
    var known = fitsSeen.get(drawing);
    if (known !== undefined)
        return known;
    var _a = (0, exports.drawingSize)(drawing), parts = _a.parts, chars = _a.chars, deepest = _a.deepest;
    var fits = parts <= exports.FIT_PARTS && chars <= exports.FIT_CHARS && deepest <= exports.FIT_DEEP;
    fitsSeen.set(drawing, fits);
    return fits;
};
exports.drawingFits = drawingFits;
