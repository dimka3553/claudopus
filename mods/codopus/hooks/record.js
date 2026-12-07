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
exports.drawingShape = exports.callerOf = exports.keyShown = void 0;
// The pure parts of the panel's recorder (src/codopus/recorder.tsx): they touch nothing of the engine, and are kept out of the
// joined hooks file, which may not pass 1 MB
// Only the shape of a key the mod draws (letters, digits and - _ : . |, at most 96): anything else is kept as its length
var keyShown = function (key) { return (typeof key === 'string' && /^[\w\-:.|]{1,96}$/.test(key) ? key : typeof key === 'string' ? "<".concat(key.length, ">") : undefined); };
exports.keyShown = keyShown;
// Where in the mod a call came from: the function names on the way, from the stack, without paths
var callerOf = function () {
    var _a;
    return ((_a = new Error().stack) !== null && _a !== void 0 ? _a : '')
        .split('\n')
        .slice(3, 7)
        .map(function (line) { return line.trim().replace(/^at /, '').replace(/\(.*[/\\]([^/\\]+)\)$/, '($1)').replace(/ \(.*\)$/, function (m) { return (m.length > 40 ? '' : m); }); })
        .filter(function (line) { return line && !line.startsWith('async') && !line.includes('node:'); })
        .join(' < ')
        .slice(0, 200);
};
exports.callerOf = callerOf;
// What a drawing holds, as far as scroll and focus go: its keyed elements in order (keys only), inputs and where they sit
var drawingShape = function (drawing) {
    var keys = [];
    var nodes = 0;
    var inputs = [];
    var walk = function (node, depth) {
        var _a, _b, _c, _d, _e;
        if (!node || typeof node !== 'object' || nodes > 5000)
            return;
        if (Array.isArray(node))
            return void node.forEach(function (child) { return walk(child, depth); });
        var el = node;
        if (!el.props && el.key === undefined)
            return;
        nodes += 1;
        var type = typeof el.type === 'string' ? el.type : typeof el.type === 'function' ? (_a = el.type.name) !== null && _a !== void 0 ? _a : '' : '';
        var key = (0, exports.keyShown)((_b = el.key) !== null && _b !== void 0 ? _b : (_c = el.props) === null || _c === void 0 ? void 0 : _c.key);
        if (/Input/i.test(type) || /-reply-|-field/.test(key !== null && key !== void 0 ? key : ''))
            inputs.push({ key: key, before: nodes });
        if (key && depth <= 6)
            keys.push(key);
        walk((_d = el.children) !== null && _d !== void 0 ? _d : (_e = el.props) === null || _e === void 0 ? void 0 : _e.children, depth + 1);
    };
    walk(drawing, 0);
    return { nodes: nodes, inputs: inputs, keys: keys.slice(0, 120), sign: __spreadArray([], keys.join(','), true).reduce(function (h, c) { return (h * 31 + c.charCodeAt(0)) >>> 0; }, 7).toString(36) };
};
exports.drawingShape = drawingShape;
