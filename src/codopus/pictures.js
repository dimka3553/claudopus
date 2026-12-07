// Pictures a piece of work made, drawn in its chat where it made them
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
// ---- Pictures a piece of work made, drawn in its chat where it made them ----
// How many of a chat's newest pictures are drawn small; older ones are a row that opens them. The small copy's widest side
var CHAT_THUMBS = 6;
// The most pictures one chat shows
var PICS_LISTED = 40;
var CHAT_THUMB_SIZES = ['360', '280'];
// How tall an upright small copy is drawn at most, in the panel's pixels: a tall screenshot is drawn narrower, not longer
var PIC_TALL = 200;
// The most characters a picture drawn as it is, an SVG of the work's own, may have
var SVG_CHARS = 100000;
// A press opens the picture whole in the Mac's own viewer (Preview for a photo or screenshot), a window of its own as large as the
// screen allows, which can go full screen and closes as any window does: the panel is only a sidebar wide. A chat the app runs on
// another Mac over ssh has its engine, and so `open`, on this Mac, where nobody looks: Preview opened on its screen (seen on the
// M4). There the picture is drawn large in the Details tab it was pressed in, which the app draws on the screen the person is at,
// over its Details, with a row back to them: no tab is opened, closed or opened again. 0.2.46 to 0.2.50 opened a picture tab of its
// own, which from a Details tab closed the tab pressed in and opened it again so it let go of the keyboard: that tab came back drawn
// afresh, its chat at its end and slow to scroll, and the picture's tab stayed behind it (seen on 0.2.49 in a helper's Details)
var showPicture = function ($, path, pane, row, surface) { return __awaiter(_this, void 0, void 0, function () {
    var opened;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (surface === 'terminal' && (termFrom || isRunFromAfar || !hasDesktop))
                    return [2 /*return*/, sendPicture($, path)];
                if (isRunFromAfar)
                    return [2 /*return*/, showPictureIn($, path, pane, row)];
                return [4 /*yield*/, openOn($, path)];
            case 1:
                opened = _a.sent();
                if (!(opened.exitCode !== 0)) return [3 /*break*/, 3];
                return [4 /*yield*/, log($, "picture ".concat(path, " not opened: ").concat(opened.stderr))];
            case 2:
                _a.sent();
                _a.label = 3;
            case 3: return [2 /*return*/];
        }
    });
}); };
// A terminal draws no picture worth looking at (a few blurred pixels a cell), so there a picture is a row that is pressed: on the
// Mac the person is at it opens in the Mac's own viewer, as above. In a terminal reached over ssh the person is at another
// device, where nothing here can open a window: the picture is sent to that device, by Tailscale's file sending when both are on
// one tailnet (it lands in its Downloads), else the row gives the one command that fetches and opens it there. Set as the chat
// starts from SSH_CONNECTION: the device the terminal is watched from, and this Mac as that device reaches it
var termFrom = '';
var termHere = '';
var termPort = '';
// What the last press on a picture came to, by its path, said under its row
var pictureSaid = new Map();
var TAILSCALES = ['tailscale', '/Applications/Tailscale.app/Contents/MacOS/Tailscale', 'C:/Program Files/Tailscale/tailscale.exe'];
var shQuoted = function (text) { return "'".concat(text.replaceAll("'", "'\\''"), "'"); };
var sendPicture = function ($, path) { return __awaiter(_this, void 0, void 0, function () {
    var say, _i, TAILSCALES_1, bin, targets, _a, _b, name_1, state, sent, user, _c, port, command;
    var _d, _e;
    return __generator(this, function (_f) {
        switch (_f.label) {
            case 0:
                say = function (text, copy) { return (pictureSaid.size > 100 && pictureSaid.clear(), pictureSaid.set(path, { text: text, copy: copy }), drawAgain($)); };
                // A terminal with no word of where it is watched from: where the picture is, and no more
                if (!termFrom)
                    return [2 /*return*/, say("It\u2019s at ".concat(path, " on ").concat(thisMac(), "."))];
                say('Sending it to your device…');
                _i = 0, TAILSCALES_1 = TAILSCALES;
                _f.label = 1;
            case 1:
                if (!(_i < TAILSCALES_1.length)) return [3 /*break*/, 6];
                bin = TAILSCALES_1[_i];
                return [4 /*yield*/, runOn($, [bin, 'file', 'cp', '--targets'], { timeoutMs: 8000 }).catch(function () { return undefined; })];
            case 2:
                targets = _f.sent();
                if (!targets || targets.exitCode !== 0)
                    return [3 /*break*/, 5];
                _a = (_d = targets.stdout.split('\n').map(function (line) { return line.trim().split(/\s+/); }).find(function (parts) { return parts[0] === termFrom; })) !== null && _d !== void 0 ? _d : [], _b = _a[1], name_1 = _b === void 0 ? '' : _b, state = _a.slice(2);
                if (!name_1 || state.join(' ').startsWith('offline'))
                    return [3 /*break*/, 6];
                return [4 /*yield*/, runOn($, [bin, 'file', 'cp', path, "".concat(termFrom, ":")], { timeoutMs: 60000 }).catch(function (err) { return ({ exitCode: 1, stderr: String(err) }); })];
            case 3:
                sent = _f.sent();
                if (sent.exitCode === 0)
                    return [2 /*return*/, say("\u2713 Codopus sent it to ".concat(name_1, " with Tailscale. It\u2019s in Downloads there."))];
                return [4 /*yield*/, log($, "picture ".concat(path, " not sent to ").concat(termFrom, ": ").concat(sent.stderr))];
            case 4:
                _f.sent();
                return [3 /*break*/, 6];
            case 5:
                _i++;
                return [3 /*break*/, 1];
            case 6:
                if (!isWindows) return [3 /*break*/, 8];
                return [4 /*yield*/, $.env.get('USERNAME')];
            case 7:
                _c = _f.sent();
                return [3 /*break*/, 10];
            case 8: return [4 /*yield*/, $.env.get('USER')];
            case 9:
                _c = _f.sent();
                _f.label = 10;
            case 10:
                user = (_e = (_c)) !== null && _e !== void 0 ? _e : '';
                port = termPort && termPort !== '22' ? "-P ".concat(termPort, " ") : '';
                command = "scp ".concat(port).concat(shQuoted("".concat(user ? "".concat(user, "@") : '').concat(termHere.includes(':') ? "[".concat(termHere, "]") : termHere, ":").concat(path)), " ~/Downloads/ && open ~/Downloads/").concat(shQuoted(fileName(path)));
                say("Run this on ".concat(isWindows ? 'your device' : 'your Mac', " to open it there:"), command);
                return [2 /*return*/];
        }
    });
}); };
// Under a picture's row in the terminal: what its press came to, with the command to copy when there is one
var pictureSaidRow = function ($, ui, key, path) {
    var said = pictureSaid.get(path);
    if (!said)
        return null;
    return (<ui.Box key={key} flexDirection="column" paddingLeft={3}>
      <ui.Text dimColor wrap="wrap">{said.text}</ui.Text>
      {said.copy ? <ui.Text wrap="wrap">{said.copy}</ui.Text> : null}
      {said.copy ? <ui.Button key={"".concat(key, "-copy")} label="Copy the command" plain onPress={function (press) { var _a; return void $.ui.copy({ text: (_a = said.copy) !== null && _a !== void 0 ? _a : '', surface: press.surface }).catch(function (err) { return log($, "copy not made: ".concat(String(err))); }); }}/> : null}
    </ui.Box>);
};
// The picture tab of 0.2.46 to 0.2.50: one still open after an update says that pictures open in Details now
var PICTURE_PANE = 'picture';
var pictureShown = '';
// The picture each Details tab draws large over its Details, by the tab, and the row it was pressed on, which Back brings into view
var pictureIn = new Map();
var showPictureIn = function ($, path, pane, row) { return __awaiter(_this, void 0, void 0, function () {
    var _i, larges_1, _a, id, one;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                pictureIn.set(pane, { path: path, row: row });
                // One that could not be made is tried again on a new press
                for (_i = 0, larges_1 = larges; _i < larges_1.length; _i++) {
                    _a = larges_1[_i], id = _a[0], one = _a[1];
                    if (!one && id.startsWith("".concat(path, ":")))
                        larges.delete(id);
                }
                drawAgain($);
                // To its top, now and again once the picture is likely drawn in place of the Details
                return [4 /*yield*/, $.ui.scroll({ in: pane, to: 'start', block: 'start' }).catch(function () { return undefined; })];
            case 1:
                // To its top, now and again once the picture is likely drawn in place of the Details
                _b.sent();
                $.clock.after(150, function () { return void $.ui.scroll({ in: pane, to: 'start', block: 'start' }).catch(function () { return undefined; }); });
                return [2 /*return*/];
        }
    });
}); };
// Brings a row into view once it is drawn: a redraw over ssh can take a while to reach the app, so a row not drawn yet is tried again
var scrollTo = function ($, pane, key, tries) {
    return $.clock.after(150, function () { return __awaiter(_this, void 0, void 0, function () {
        var moved;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (pictureIn.has(pane))
                        return [2 /*return*/];
                    return [4 /*yield*/, $.ui.scroll({ in: pane, to: { key: key }, block: 'center' }).catch(function (err) { return ({ deny: String(err) }); })];
                case 1:
                    moved = _a.sent();
                    if (moved && 'deny' in moved && moved.deny && tries > 1)
                        scrollTo($, pane, key, tries - 1);
                    return [2 /*return*/];
            }
        });
    }); });
};
var pictureBack = function ($, pane) {
    var was = pictureIn.get(pane);
    pictureIn.delete(pane);
    drawAgain($);
    // Once the Details are drawn again, the picture's row is brought into view, where the person was
    if (was === null || was === void 0 ? void 0 : was.row)
        scrollTo($, pane, was.row, 6);
};
// The large copy the tab draws, as wide as a wide sidebar on a sharp screen. An Svg carries at most 131072 characters, too few for
// a large screenshot to stay readable, so the copy is cut into bands across, each an Svg of its own drawn under the one before.
// The whole copy fits in one drawing the app accepts (262144 characters): a size that needs more gives way to a lower JPEG quality,
// then a narrower one. 0.2.46 to 0.2.55 let it reach 600000, which the app threw away, so the tab stayed on "Making a large copy"
// and went blank once left and come back to. A picture with see-through parts keeps them as PNG, else JPEG
var LARGE_SIZES = [
    [2000, 70],
    [1400, 70],
    [1400, 55],
    [1000, 70],
    [1000, 55],
    [800, 60],
    [600, 60],
];
var LARGE_CHARS = 130000;
var LARGE_TOTAL = 200000;
var larges = new Map();
var making = new Map();
var largeMade = 0;
var makeLarge = function ($, path, size) { return __awaiter(_this, void 0, void 0, function () {
    var text, from, got, width, height, formats, base, _a, _b, _c, _d, sizes, _i, formats_1, format, _e, _f, _g, most, quality, wide, sized, tall, _h, _j, _k, padded, bands, band_1, total, isTooMany, y, rows_1, out, cutTo, _l, _m, _o, read_1, _p, source, whole_1;
    var _q, _r, _s, _t, _u, _v, _w, _x;
    return __generator(this, function (_y) {
        switch (_y.label) {
            case 0:
                if (!/\.svg$/i.test(path)) return [3 /*break*/, 2];
                if (size > LARGE_CHARS * 2)
                    return [2 /*return*/, null];
                return [4 /*yield*/, readOr($, path)];
            case 1:
                text = _y.sent();
                from = text.indexOf('<svg');
                return [2 /*return*/, from >= 0 && text.length - from <= LARGE_CHARS ? { bands: [text.slice(from)], width: 0, height: 0 } : null];
            case 2:
                if (!RASTER.test(path))
                    return [2 /*return*/, null];
                return [4 /*yield*/, runOn($, [sips($), '-g', 'pixelWidth', '-g', 'pixelHeight', '-g', 'hasAlpha', path]).catch(function () { return ({ exitCode: 1, stdout: '' }); })];
            case 3:
                got = _y.sent();
                width = Number((_r = (_q = /pixelWidth:\s*(\d+)/.exec(got.stdout)) === null || _q === void 0 ? void 0 : _q[1]) !== null && _r !== void 0 ? _r : 0);
                height = Number((_t = (_s = /pixelHeight:\s*(\d+)/.exec(got.stdout)) === null || _s === void 0 ? void 0 : _s[1]) !== null && _t !== void 0 ? _t : 0);
                if (!width || !height)
                    return [2 /*return*/, null
                        // A picture with see-through parts is tried as PNG first, which keeps them, then as JPEG, which a window screenshot's shadow
                        // edges need to fit
                    ];
                formats = /hasAlpha:\s*yes/.test(got.stdout) ? ['png', 'jpeg'] : ['jpeg'];
                largeMade += 1;
                _b = (_a = "".concat(dir, "/thumbs/large-")).concat;
                _d = (_c = Math).round;
                return [4 /*yield*/, nowOf($)];
            case 4:
                base = _b.apply(_a, [_d.apply(_c, [_y.sent()]), "-"]).concat(largeMade);
                return [4 /*yield*/, runOn($, ['mkdir', '-p', "".concat(dir, "/thumbs")])];
            case 5:
                _y.sent();
                _y.label = 6;
            case 6:
                _y.trys.push([6, , 23, 25]);
                sizes = __spreadArray([], new Map(LARGE_SIZES.map(function (_a) {
                    var w = _a[0], quality = _a[1];
                    return ["".concat(Math.min(w, width), ":").concat(quality), [Math.min(w, width), quality]];
                })).values(), true);
                _i = 0, formats_1 = formats;
                _y.label = 7;
            case 7:
                if (!(_i < formats_1.length)) return [3 /*break*/, 22];
                format = formats_1[_i];
                _e = 0, _f = format === 'png' ? __spreadArray([], new Map(sizes.map(function (_a) {
                    var w = _a[0];
                    return [w, [w, 0]];
                })).values(), true) : sizes;
                _y.label = 8;
            case 8:
                if (!(_e < _f.length)) return [3 /*break*/, 21];
                _g = _f[_e], most = _g[0], quality = _g[1];
                wide = "".concat(base, "-").concat(most, ".png");
                return [4 /*yield*/, runOn($, [sips($), '--resampleWidth', String(most), '-s', 'format', 'png', path, '--out', wide]).catch(function () { return ({ exitCode: 1 }); })];
            case 9:
                sized = _y.sent();
                if (sized.exitCode !== 0)
                    return [3 /*break*/, 20];
                _h = Number;
                _k = (_j = /pixelHeight:\s*(\d+)/).exec;
                return [4 /*yield*/, runOn($, [sips($), '-g', 'pixelHeight', wide]).catch(function () { return ({ stdout: '' }); })];
            case 10:
                tall = _h.apply(void 0, [(_v = (_u = _k.apply(_j, [(_y.sent()).stdout])) === null || _u === void 0 ? void 0 : _u[1]) !== null && _v !== void 0 ? _v : 0]);
                if (!tall)
                    return [3 /*break*/, 20];
                return [4 /*yield*/, runOn($, [sips($), '--padToHeightWidth', String(tall + 2), String(most), wide]).catch(function () { return ({ exitCode: 1 }); })];
            case 11:
                padded = _y.sent();
                if (padded.exitCode !== 0)
                    return [3 /*break*/, 20];
                bands = [];
                band_1 = Math.min(tall, 400);
                total = 0;
                isTooMany = false;
                y = 0;
                _y.label = 12;
            case 12:
                if (!(y < tall)) return [3 /*break*/, 19];
                rows_1 = Math.min(band_1, tall - y);
                out = "".concat(base, "-band.").concat(format === 'png' ? 'png' : 'jpg');
                return [4 /*yield*/, runOn($, __spreadArray(__spreadArray([sips($), '-c', String(rows_1), String(most), '--cropOffset', String(y + 1), '0', '-s', 'format', format], (format === 'jpeg' ? ['-s', 'formatOptions', String(quality)] : []), true), [wide, '--out', out], false))];
            case 13:
                _y.sent();
                _l = Number;
                _o = (_m = /pixelHeight:\s*(\d+)/).exec;
                return [4 /*yield*/, runOn($, [sips($), '-g', 'pixelHeight', out]).catch(function () { return ({ stdout: '' }); })];
            case 14:
                cutTo = _l.apply(void 0, [(_x = (_w = _o.apply(_m, [(_y.sent()).stdout])) === null || _w === void 0 ? void 0 : _w[1]) !== null && _x !== void 0 ? _x : 0]);
                if (!(cutTo === rows_1)) return [3 /*break*/, 16];
                return [4 /*yield*/, $.fs.read(out, { as: 'bytes' }).catch(function () { return undefined; })];
            case 15:
                _p = (_y.sent());
                return [3 /*break*/, 17];
            case 16:
                _p = undefined;
                _y.label = 17;
            case 17:
                read_1 = _p;
                source = read_1 ? "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"".concat(most, "\" height=\"").concat(rows_1, "\" viewBox=\"0 0 ").concat(most, " ").concat(rows_1, "\"><image href=\"data:image/").concat(format, ";base64,").concat(read_1.base64, "\" width=\"").concat(most, "\" height=\"").concat(rows_1, "\"/></svg>") : '';
                if (!source)
                    return [3 /*break*/, 19];
                if (source.length > LARGE_CHARS) {
                    if (rows_1 <= 16)
                        return [3 /*break*/, 19];
                    band_1 = Math.max(16, Math.floor((rows_1 * LARGE_CHARS * 0.9) / source.length));
                    return [3 /*break*/, 18];
                }
                // The whole copy, this band too, fits in one drawing, else this size is too large
                total += source.length;
                if (total > LARGE_TOTAL) {
                    isTooMany = true;
                    return [3 /*break*/, 19];
                }
                bands.push(source);
                y += rows_1;
                _y.label = 18;
            case 18: return [3 /*break*/, 12];
            case 19:
                if (!isTooMany && bands.length) {
                    whole_1 = bands.reduce(function (sum, one) { var _a, _b; return sum + Number((_b = (_a = /height="(\d+)"/.exec(one)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : 0); }, 0);
                    if (whole_1 >= tall)
                        return [2 /*return*/, { bands: bands, width: width, height: height }];
                }
                _y.label = 20;
            case 20:
                _e++;
                return [3 /*break*/, 8];
            case 21:
                _i++;
                return [3 /*break*/, 7];
            case 22: return [2 /*return*/, null];
            case 23: return [4 /*yield*/, runOn($, ['sh', '-c', 'rm -f "$1"-*', 'sh', base]).catch(function () { return undefined; })];
            case 24:
                _y.sent();
                return [7 /*endfinally*/];
            case 25: return [2 /*return*/];
        }
    });
}); };
// The large copy as made, else nothing yet: it is made once, out of the drawing, which is drawn again when it is ready. One that
// cannot be made is kept as such, so it is not tried again at every drawing, only at the next press of its row
var largeOf = function ($, path, id) {
    var _a;
    if (larges.has(id))
        return (_a = larges.get(id)) !== null && _a !== void 0 ? _a : null;
    if (!making.has(id))
        making.set(id, makeLarge($, path, Number(id.split(':').pop()) || 0)
            .catch(function (err) { return (void log($, "large copy of ".concat(path, " not made: ").concat(String(err))), null); })
            .then(function (one) {
            var _a;
            if (larges.size >= 6)
                larges.delete((_a = larges.keys().next().value) !== null && _a !== void 0 ? _a : '');
            larges.set(id, one);
            making.delete(id);
            drawAgain($);
            return one;
        }));
    return undefined;
};
// What the tab draws: the picture as wide as the tab, its name and size, and how to see it larger
var pictureView = function ($_1, e_1) {
    var args_1 = [];
    for (var _i = 2; _i < arguments.length; _i++) {
        args_1[_i - 2] = arguments[_i];
    }
    return __awaiter(_this, __spreadArray([$_1, e_1], args_1, true), void 0, function ($, e, path) {
        var ui, name, stat, said, large;
        if (path === void 0) { path = pictureShown; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    ui = uiOf($, e);
                    if (!path)
                        return [2 /*return*/, <ui.Text dimColor>Pictures now open in the Details tab where you press them. You can close this tab.</ui.Text>];
                    name = fileName(path);
                    return [4 /*yield*/, $.fs.stat(path).catch(function () { return undefined; })];
                case 1:
                    stat = _a.sent();
                    said = function (text) { return (<ui.Box flexDirection="column" gap={1} width="100%">
      <ui.Text bold wrap="wrap">{name}</ui.Text>
      <ui.Text dimColor wrap="wrap">{text}</ui.Text>
    </ui.Box>); };
                    if (!stat || stat.kind !== 'file')
                        return [2 /*return*/, said('This picture is no longer available.')];
                    if (e.surface === 'terminal') {
                        // The terminal draws no picture: a row that opens it where the person is, and what that came to
                        return [2 /*return*/, (<ui.Box flexDirection="column" width="100%">
        <ui.Button key={"large-open-".concat(path)} label={"Open ".concat(name)} plain hotkey="o" onPress={function (press) { return void showPicture($, path, '', '', press.surface); }}/>
        {pictureSaidRow($, ui, 'large-said', path)}
      </ui.Box>)];
                    }
                    if (!('Svg' in ui))
                        return [2 /*return*/, said("This screen can\u2019t show pictures. It\u2019s at ".concat(path, "."))];
                    large = largeOf($, path, "".concat(path, ":").concat(stat.mtimeMs, ":").concat(stat.size));
                    if (large === undefined)
                        return [2 /*return*/, said('Making a large copy…')];
                    if (!large)
                        return [2 /*return*/, said("Codopus couldn\u2019t show this picture. Press its row to try again. It\u2019s at ".concat(path, "."))];
                    return [2 /*return*/, (<ui.Box flexDirection="column" gap={1} width="100%">
      <ui.Text bold wrap="wrap">{name}</ui.Text>
      <ui.Box flexDirection="column" width="100%">
        {large.bands.map(function (band, n) { return (<ui.Svg key={"large-".concat(n)} source={band} alt={"Picture: ".concat(name).concat(large.bands.length > 1 ? ", part ".concat(n + 1, " of ").concat(large.bands.length) : '')}/>); })}
      </ui.Box>
      <ui.Text dimColor wrap="wrap">{"".concat(large.width ? "".concat(large.width, " \u00D7 ").concat(large.height, " \u00B7 ") : '', "drag the sidebar's edge to make it wider")}</ui.Text>
    </ui.Box>)];
            }
        });
    });
};
var pics = new Map();
var PICS_HELD = 60;
var isThumbsCleared = false;
// Each Details tab's pictures by step number, as last looked for, by the work
var shots = new Map();
// The conversations and pictures of the TALKS_HELD tasks read last are kept: an older one is read again when its tab is next drawn
var TALKS_HELD = 20;
// One picture as the chat shows it: where it is now (the copy a report kept, once the temporary file is gone) and its small copy.
// Nothing for a file a command only named that was there before the work began
var picOf = function ($, given, one, isSeen, kept, isDrawn) { return __awaiter(_this, void 0, void 0, function () {
    var asked, stat, copy, id, thumb, text, from, to, _i, CHAT_THUMB_SIZES_1, size, pic;
    var _a, _b, _c, _d;
    return __generator(this, function (_e) {
        switch (_e.label) {
            case 0:
                asked = isAbsPath(given) ? slashed(given) : "".concat(cwd, "/").concat(given);
                return [4 /*yield*/, $.fs.stat(asked).catch(function () { return undefined; })];
            case 1:
                stat = _e.sent();
                copy = kept.filter(function (r) { return r.agent === one.id; }).flatMap(function (r) { return r.files.filter(function (file) { return fileName(file) === fileName(asked); }).map(function (file) { return "".concat(reportPath(r), "/").concat(file); }); })[0];
                if (!stat || stat.kind !== 'file')
                    return [2 /*return*/, copy && !isSeen ? picOf($, copy, one, false, [], isDrawn) : isSeen ? null : { name: fileName(asked), path: '', thumb: null, isGone: true }];
                if (isSeen && stat.mtimeMs < one.startedAt - 5000)
                    return [2 /*return*/, null];
                id = "".concat(asked, ":").concat(stat.mtimeMs, ":").concat(isDrawn);
                if (pics.has(id))
                    return [2 /*return*/, (_a = pics.get(id)) !== null && _a !== void 0 ? _a : null];
                thumb = null;
                if (!(isDrawn && /\.svg$/i.test(asked) && stat.size <= SVG_CHARS)) return [3 /*break*/, 3];
                return [4 /*yield*/, readOr($, asked)];
            case 2:
                text = _e.sent();
                from = text.indexOf('<svg');
                if (from >= 0)
                    thumb = { source: text.slice(from), width: 0, height: 0 };
                return [3 /*break*/, 12];
            case 3:
                if (!(isDrawn && RASTER.test(asked))) return [3 /*break*/, 12];
                to = "".concat(dir, "/thumbs/").concat(slug(asked).slice(-60), "-").concat(mark(asked).replace(':', '-'), "-").concat(Math.round(stat.mtimeMs), ".jpg");
                return [4 /*yield*/, $.fs.exists(to)];
            case 4:
                if (!!(_e.sent())) return [3 /*break*/, 10];
                return [4 /*yield*/, runOn($, ['mkdir', '-p', "".concat(dir, "/thumbs")])];
            case 5:
                _e.sent();
                _i = 0, CHAT_THUMB_SIZES_1 = CHAT_THUMB_SIZES;
                _e.label = 6;
            case 6:
                if (!(_i < CHAT_THUMB_SIZES_1.length)) return [3 /*break*/, 10];
                size = CHAT_THUMB_SIZES_1[_i];
                return [4 /*yield*/, runOn($, [sips($), '-Z', size, '-s', 'format', 'jpeg', '-s', 'formatOptions', '60', asked, '--out', to])];
            case 7:
                _e.sent();
                return [4 /*yield*/, $.fs.stat(to).catch(function () { return undefined; })];
            case 8:
                if (((_c = (_b = (_e.sent())) === null || _b === void 0 ? void 0 : _b.size) !== null && _c !== void 0 ? _c : Infinity) <= THUMB_BYTES)
                    return [3 /*break*/, 10];
                _e.label = 9;
            case 9:
                _i++;
                return [3 /*break*/, 6];
            case 10: return [4 /*yield*/, thumbOf($, to)];
            case 11:
                thumb = _e.sent();
                _e.label = 12;
            case 12:
                pic = { name: fileName(asked), path: asked, thumb: thumb };
                // Only the pictures looked at lately are held
                if (pics.size >= PICS_HELD)
                    pics.delete((_d = pics.keys().next().value) !== null && _d !== void 0 ? _d : '');
                pics.set(id, pic);
                return [2 /*return*/, pic];
        }
    });
}); };
// The pictures of a chat's shown lines, each at the last step that made it, by that step's number; the newest few drawn small
var picturesIn = function ($, lines, one, kept, canDraw) { return __awaiter(_this, void 0, void 0, function () {
    var last, uses, _i, _a, line, _b, _c, _d, list, isSeen, _e, list_1, path, was, order, byStep, drawnCount, drawnChars, _f, _g, _h, path, _j, at, isSeen, found, pic;
    var _k, _l, _m, _o;
    return __generator(this, function (_p) {
        switch (_p.label) {
            case 0:
                if (!!isThumbsCleared) return [3 /*break*/, 2];
                isThumbsCleared = true;
                return [4 /*yield*/, runOn($, ['find', "".concat(dir, "/thumbs"), '-name', '*.jpg', '-mtime', '+14', '-delete']).catch(function () { return undefined; })];
            case 1:
                _p.sent();
                _p.label = 2;
            case 2:
                last = new Map();
                uses = 0;
                for (_i = 0, _a = newest(lines.map(function (one) { return (__assign(__assign({}, one), { at: one.isUse ? (uses += 1) : uses })); })); _i < _a.length; _i++) {
                    line = _a[_i];
                    for (_b = 0, _c = [
                        [(_k = line.pictures) !== null && _k !== void 0 ? _k : [], false],
                        [(_l = line.seen) !== null && _l !== void 0 ? _l : [], true],
                    ]; _b < _c.length; _b++) {
                        _d = _c[_b], list = _d[0], isSeen = _d[1];
                        for (_e = 0, list_1 = list; _e < list_1.length; _e++) {
                            path = list_1[_e];
                            was = last.get(path);
                            last.delete(path);
                            last.set(path, { at: (_m = line.at) !== null && _m !== void 0 ? _m : 0, isSeen: isSeen && (was === null || was === void 0 ? void 0 : was.isSeen) !== false });
                        }
                    }
                }
                order = __spreadArray([], last.entries(), true).slice(-PICS_LISTED);
                byStep = new Map();
                drawnCount = 0;
                drawnChars = 0;
                _f = 0, _g = order.reverse();
                _p.label = 3;
            case 3:
                if (!(_f < _g.length)) return [3 /*break*/, 6];
                _h = _g[_f], path = _h[0], _j = _h[1], at = _j.at, isSeen = _j.isSeen;
                return [4 /*yield*/, picOf($, path, one, isSeen, kept, canDraw && drawnCount < CHAT_THUMBS).catch(function () { return null; })];
            case 4:
                found = _p.sent();
                if (!found)
                    return [3 /*break*/, 5];
                pic = found.thumb && drawnChars + found.thumb.source.length > PICTURES_CHARS ? __assign(__assign({}, found), { thumb: null }) : found;
                if (pic.thumb)
                    (drawnCount += 1), (drawnChars += pic.thumb.source.length);
                byStep.set(at, __spreadArray([pic], ((_o = byStep.get(at)) !== null && _o !== void 0 ? _o : []), true));
                _p.label = 5;
            case 5:
                _f++;
                return [3 /*break*/, 3];
            case 6: return [2 /*return*/, byStep];
        }
    });
}); };
// Reads a work's chat, and finds the pictures it made, for its Details tab, then draws the tab again. Called from the drawing, it
// runs after it: the chat is read again when the work has made a step, ended a response, been steered or ended, and its pictures
// looked for again when its chat or the reports change. One read of a work runs at a time; the next drawing reads what came since
var loading = new Set();
// A chat the app would not give is asked for again after this long, at the tab's next drawing, never sooner
var RETRY_READ = 15000;
var TALK_GAP = 2000;
var TALK_LONG = 200;
var talkWaits = new Set();
var loadWork = function ($, id) { return __awaiter(_this, void 0, void 0, function () {
    var isChanged, one, mark_1, key, kept, shotsKey, now, was, wait, rows_2, lines, _a, _b, err_1, _c, _d;
    var _e, _f;
    var _g, _h, _j, _k, _l, _m, _o;
    return __generator(this, function (_p) {
        switch (_p.label) {
            case 0:
                if (loading.has(id))
                    return [2 /*return*/];
                loading.add(id);
                isChanged = false;
                _p.label = 1;
            case 1:
                _p.trys.push([1, 10, 14, 15]);
                return [4 /*yield*/, read($, todos)];
            case 2:
                one = (_p.sent()).find(function (card) { return card.id === id; });
                if (!one)
                    return [2 /*return*/];
                mark_1 = (_g = talkMarks.get(id)) !== null && _g !== void 0 ? _g : 0;
                key = [one.id, one.steps, one.entries.length, one.entries.filter(function (entry) { return entry.readAt; }).length, one.status, mark_1].join(':');
                return [4 /*yield*/, ownReports($)];
            case 3:
                kept = _p.sent();
                shotsKey = "".concat(key, ":").concat(kept.length);
                return [4 /*yield*/, nowOf($)];
            case 4:
                now = _p.sent();
                was = talks.get(id);
                wait = (was === null || was === void 0 ? void 0 : was.key) !== key && one.status === 'working' && ((_j = (_h = was === null || was === void 0 ? void 0 : was.lines) === null || _h === void 0 ? void 0 : _h.length) !== null && _j !== void 0 ? _j : 0) > TALK_LONG ? ((_k = was === null || was === void 0 ? void 0 : was.at) !== null && _k !== void 0 ? _k : 0) + TALK_GAP - now : 0;
                if (!(wait > 0 && wait <= TALK_GAP)) return [3 /*break*/, 5];
                if (!talkWaits.has(id))
                    (talkWaits.add(id), $.clock.after(wait, function () { return (talkWaits.delete(id), void loadWork($, id).catch(function () { return undefined; })); }));
                return [3 /*break*/, 7];
            case 5:
                if (!((was === null || was === void 0 ? void 0 : was.key) !== key || (!was.lines && now - ((_l = was.at) !== null && _l !== void 0 ? _l : 0) >= RETRY_READ))) return [3 /*break*/, 7];
                during('read a task for its Details');
                return [4 /*yield*/, $.session.messages({ agentId: id }).catch(function () { return undefined; })];
            case 6:
                rows_2 = _p.sent();
                heldIn(talks, id, { key: key, lines: Array.isArray(rows_2) ? withSteers(talkOf(rows_2), one.entries) : undefined, at: now }, TALKS_HELD);
                if (Array.isArray(rows_2))
                    liveCaughtUp(id, mark_1, now);
                isChanged = true;
                _p.label = 7;
            case 7:
                lines = (_m = talks.get(id)) === null || _m === void 0 ? void 0 : _m.lines;
                if (!(lines && !(wait > 0 && wait <= TALK_GAP) && ((_o = shots.get(id)) === null || _o === void 0 ? void 0 : _o.key) !== shotsKey)) return [3 /*break*/, 9];
                _a = heldIn;
                _b = [shots, id];
                _e = { key: shotsKey };
                return [4 /*yield*/, picturesIn($, lines, one, kept, true).catch(function () { return new Map(); })];
            case 8:
                _a.apply(void 0, _b.concat([(_e.shots = _p.sent(), _e), TALKS_HELD]));
                isChanged = true;
                _p.label = 9;
            case 9: return [3 /*break*/, 15];
            case 10:
                err_1 = _p.sent();
                if (!!talks.has(id)) return [3 /*break*/, 12];
                _c = heldIn;
                _d = [talks, id];
                _f = { key: '', lines: undefined };
                return [4 /*yield*/, nowOf($)];
            case 11:
                _c.apply(void 0, _d.concat([(_f.at = _p.sent(), _f), TALKS_HELD]));
                _p.label = 12;
            case 12:
                isChanged = true;
                return [4 /*yield*/, log($, "chat of ".concat(id, " not read: ").concat(String(err_1))).catch(function () { return undefined; })];
            case 13:
                _p.sent();
                return [3 /*break*/, 15];
            case 14:
                loading.delete(id);
                return [7 /*endfinally*/];
            case 15:
                // Drawn again only when something new was read, so a drawing that finds nothing new ends there
                if (isChanged)
                    redraw($);
                return [2 /*return*/];
        }
    });
}); };
// Another chat's work keeps its chat in that chat's transcript on this Mac, which the engine gives this chat no rows of: it is read
// from its file, the end of it, in the same rows. A chat on another Mac is not read: its Details says where it is
var THEIR_TAIL = 800000;
var SAFE_ID = /^[A-Za-z0-9_-]{1,80}$/;
// A transcript's lines as the engine's rows: what the work was told, what it wrote, each tool step with what came back
var rowsOfTranscript = function (text) {
    var _a;
    var rows = [];
    var uses = new Map();
    var textOf = function (content) {
        return typeof content === 'string' ? content : Array.isArray(content) ? content.flatMap(function (block) { return (block && typeof block === 'object' && block.type === 'text' && typeof block.text === 'string' ? [block.text] : []); }).join('\n') : '';
    };
    for (var _i = 0, _b = text.split('\n'); _i < _b.length; _i++) {
        var line = _b[_i];
        if (!line.startsWith('{'))
            continue;
        var entry = void 0;
        try {
            entry = JSON.parse(line);
        }
        catch (_c) {
            continue;
        }
        var content = (_a = entry.message) === null || _a === void 0 ? void 0 : _a.content;
        if (entry.type === 'assistant') {
            var toolUses = (Array.isArray(content) ? content : []).flatMap(function (block) {
                var b = block;
                if ((b === null || b === void 0 ? void 0 : b.type) !== 'tool_use' || typeof b.id !== 'string' || typeof b.name !== 'string')
                    return [];
                var use = { tool_use_id: b.id, tool: b.name, input: b.input && typeof b.input === 'object' ? b.input : {} };
                uses.set(b.id, use);
                return [use];
            });
            rows.push({ role: 'assistant', text: textOf(content), toolUses: toolUses });
        }
        else if (entry.type === 'user' && entry.isMeta !== true) {
            // What came back to a tool step goes with that step; the rest is what the work was told
            for (var _d = 0, _e = Array.isArray(content) ? content : []; _d < _e.length; _d++) {
                var block = _e[_d];
                var b = block;
                var use = (b === null || b === void 0 ? void 0 : b.type) === 'tool_result' && typeof b.tool_use_id === 'string' ? uses.get(b.tool_use_id) : undefined;
                if (use)
                    Object.assign(use, __assign({ text: textOf(b.content) }, (b.is_error === true ? { isError: true } : {})));
            }
            var said_1 = textOf(content);
            if (said_1)
                rows.push({ role: 'user', text: said_1, toolUses: [] });
        }
    }
    return rows;
};
var loadTheirs = function ($, one) { return __awaiter(_this, void 0, void 0, function () {
    var c, id, isChanged, key, now, was, projects, _a, _b, slug_1, name_2, r, rows_3, err_2, _c, _d;
    var _e;
    var _f, _g, _h, _j, _k;
    return __generator(this, function (_l) {
        switch (_l.label) {
            case 0:
                c = one.chat;
                id = one.id;
                if (!c || c.host || !SAFE_ID.test(c.id) || !SAFE_ID.test((_f = c.agent) !== null && _f !== void 0 ? _f : '') || loading.has(id))
                    return [2 /*return*/];
                loading.add(id);
                isChanged = false;
                _l.label = 1;
            case 1:
                _l.trys.push([1, 6, 10, 11]);
                key = [(_g = one.steps) !== null && _g !== void 0 ? _g : 0, (_j = (_h = one.entries.at(-1)) === null || _h === void 0 ? void 0 : _h.text) !== null && _j !== void 0 ? _j : '', one.entries.filter(function (entry) { return entry.readAt; }).length, one.status, one.items.length, one.endedAt].join(':');
                return [4 /*yield*/, nowOf($)];
            case 2:
                now = _l.sent();
                was = talks.get(id);
                if ((was === null || was === void 0 ? void 0 : was.key) === key && (was.lines || now - ((_k = was.at) !== null && _k !== void 0 ? _k : 0) < RETRY_READ))
                    return [2 /*return*/];
                _a = "".concat;
                _b = claudeDir;
                if (_b) return [3 /*break*/, 4];
                return [4 /*yield*/, configDir($)];
            case 3:
                _b = (_l.sent());
                _l.label = 4;
            case 4:
                projects = _a.apply("", [_b, "/projects"]);
                slug_1 = c.folder.replace(/[^A-Za-z0-9]/g, '-');
                name_2 = "".concat(c.id, "/subagents/agent-").concat(c.agent, ".jsonl");
                during("read another chat's task");
                return [4 /*yield*/, runOn($, ['sh', '-c', 'for f in "$1/$2/$3" "$1"/*/"$3"; do [ -f "$f" ] && { tail -c "$4" "$f"; exit 0; }; done; exit 1', 'sh', projects, slug_1, name_2, String(THEIR_TAIL)], { timeoutMs: 5000 })
                        .catch(function () { return undefined; })];
            case 5:
                r = _l.sent();
                rows_3 = (r === null || r === void 0 ? void 0 : r.exitCode) === 0 ? rowsOfTranscript(r.stdout) : undefined;
                heldIn(talks, id, { key: key, lines: (rows_3 === null || rows_3 === void 0 ? void 0 : rows_3.length) ? withSteers(talkOf(rows_3), one.entries) : undefined, at: now }, TALKS_HELD);
                isChanged = true;
                return [3 /*break*/, 11];
            case 6:
                err_2 = _l.sent();
                if (!!talks.has(id)) return [3 /*break*/, 8];
                _c = heldIn;
                _d = [talks, id];
                _e = { key: '', lines: undefined };
                return [4 /*yield*/, nowOf($)];
            case 7:
                _c.apply(void 0, _d.concat([(_e.at = _l.sent(), _e), TALKS_HELD]));
                _l.label = 8;
            case 8:
                isChanged = true;
                return [4 /*yield*/, log($, "chat of ".concat(id, " not read: ").concat(String(err_2))).catch(function () { return undefined; })];
            case 9:
                _l.sent();
                return [3 /*break*/, 11];
            case 10:
                loading.delete(id);
                return [7 /*endfinally*/];
            case 11:
                if (isChanged)
                    redraw($);
                return [2 /*return*/];
        }
    });
}); };
// The pictures an ask is about, drawn small on its card under what it is about, so the person decides there without waiting for
// the chat to send them (14 Nov: a card asked to pick one of four designs, and the designs came only later, in the chat). Each
// small copy is smaller than a chat's: a card's pictures are drawn in the list, beside every other card, and the list is one drawing
// Each is made twice as wide as it is drawn, so its words stay readable on a sharp screen: smaller files first by a lower quality,
// then by a narrower copy
var ASK_THUMB_SIZES = [
    ['600', '45'],
    ['600', '35'],
    ['480', '40'],
    ['360', '40'],
];
var ASK_THUMB_BYTES = 25000;
// How wide an ask's small picture is drawn at most, and how tall, in the panel's pixels
var ASK_PIC_WIDE = 300;
var ASK_PIC_TALL = 240;
var sizedAskPic = function (width, height) {
    var scale = Math.min(1, ASK_PIC_WIDE / width, ASK_PIC_TALL / height);
    return { width: Math.round(width * scale), height: Math.round(height * scale) };
};
// The most characters every ask's small pictures together take in one drawing; one past that is a row that opens it
var ASK_PICS_CHARS = 140000;
// Each ask's pictures as last made, by the work, its ask and its pictures; made out of the drawing, which is drawn again once they are
var askPics = new Map();
var askLoading = new Set();
var askPicsKey = function (one) { var _a, _b, _c, _d; return "".concat(one.id, ":").concat((_b = (_a = one.ask) === null || _a === void 0 ? void 0 : _a.at) !== null && _b !== void 0 ? _b : 0, ":").concat(((_d = (_c = one.ask) === null || _c === void 0 ? void 0 : _c.pictures) !== null && _d !== void 0 ? _d : []).join('|')); };
var askPicOf = function ($, path) { return __awaiter(_this, void 0, void 0, function () {
    var stat, thumb, text, from, head, box, given, _a, width, height, to, _i, ASK_THUMB_SIZES_1, _b, size, quality;
    var _c, _d, _e, _f, _g, _h;
    return __generator(this, function (_j) {
        switch (_j.label) {
            case 0: return [4 /*yield*/, $.fs.stat(path).catch(function () { return undefined; })
                // A picture not on this Mac (an ask of a chat on another Mac names its own files) is left out
            ];
            case 1:
                stat = _j.sent();
                // A picture not on this Mac (an ask of a chat on another Mac names its own files) is left out
                if (!stat || stat.kind !== 'file')
                    return [2 /*return*/, null];
                thumb = null;
                if (!(/\.svg$/i.test(path) && stat.size <= SVG_CHARS)) return [3 /*break*/, 3];
                return [4 /*yield*/, readOr($, path)];
            case 2:
                text = _j.sent();
                from = text.indexOf('<svg');
                if (from >= 0) {
                    head = (_d = (_c = /<svg[^>]*>/i.exec(text.slice(from))) === null || _c === void 0 ? void 0 : _c[0]) !== null && _d !== void 0 ? _d : '';
                    box = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(head);
                    given = [(_e = /\swidth="([\d.]+)(px)?"/i.exec(head)) === null || _e === void 0 ? void 0 : _e[1], (_f = /\sheight="([\d.]+)(px)?"/i.exec(head)) === null || _f === void 0 ? void 0 : _f[1]];
                    _a = (given[0] && given[1] ? given : [box === null || box === void 0 ? void 0 : box[1], box === null || box === void 0 ? void 0 : box[2]]).map(function (one) { return Number(one !== null && one !== void 0 ? one : 0); }), width = _a[0], height = _a[1];
                    thumb = { source: text.slice(from), width: width && height ? width : 0, height: width && height ? height : 0 };
                }
                return [3 /*break*/, 12];
            case 3:
                if (!RASTER.test(path)) return [3 /*break*/, 12];
                to = "".concat(dir, "/thumbs/ask-").concat(slug(path).slice(-60), "-").concat(mark(path).replace(':', '-'), "-").concat(Math.round(stat.mtimeMs), ".jpg");
                return [4 /*yield*/, $.fs.exists(to)];
            case 4:
                if (!!(_j.sent())) return [3 /*break*/, 10];
                return [4 /*yield*/, runOn($, ['mkdir', '-p', "".concat(dir, "/thumbs")])];
            case 5:
                _j.sent();
                _i = 0, ASK_THUMB_SIZES_1 = ASK_THUMB_SIZES;
                _j.label = 6;
            case 6:
                if (!(_i < ASK_THUMB_SIZES_1.length)) return [3 /*break*/, 10];
                _b = ASK_THUMB_SIZES_1[_i], size = _b[0], quality = _b[1];
                return [4 /*yield*/, runOn($, [sips($), '-Z', size, '-s', 'format', 'jpeg', '-s', 'formatOptions', quality, path, '--out', to])];
            case 7:
                _j.sent();
                return [4 /*yield*/, $.fs.stat(to).catch(function () { return undefined; })];
            case 8:
                if (((_h = (_g = (_j.sent())) === null || _g === void 0 ? void 0 : _g.size) !== null && _h !== void 0 ? _h : Infinity) <= ASK_THUMB_BYTES)
                    return [3 /*break*/, 10];
                _j.label = 9;
            case 9:
                _i++;
                return [3 /*break*/, 6];
            case 10: return [4 /*yield*/, thumbOf($, to)];
            case 11:
                thumb = _j.sent();
                _j.label = 12;
            case 12: return [2 /*return*/, { name: fileName(path), path: path, thumb: thumb }];
        }
    });
}); };
// What a card draws: its ask's pictures as made, or nothing yet while they are made
var askPicturesOf = function ($, one) {
    var _a, _b;
    if (!((_b = (_a = one.ask) === null || _a === void 0 ? void 0 : _a.pictures) === null || _b === void 0 ? void 0 : _b.length))
        return [];
    var key = askPicsKey(one);
    if (askPics.has(key))
        return askPics.get(key);
    if (!askLoading.has(key)) {
        askLoading.add(key);
        var paths_1 = __spreadArray([], one.ask.pictures, true);
        void (function () { return __awaiter(_this, void 0, void 0, function () {
            var made, _i, paths_2, path, pic;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        made = [];
                        _i = 0, paths_2 = paths_1;
                        _b.label = 1;
                    case 1:
                        if (!(_i < paths_2.length)) return [3 /*break*/, 4];
                        path = paths_2[_i];
                        return [4 /*yield*/, askPicOf($, path).catch(function () { return null; })];
                    case 2:
                        pic = _b.sent();
                        if (pic)
                            made.push(pic);
                        _b.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 1];
                    case 4:
                        if (askPics.size >= 60)
                            askPics.delete((_a = askPics.keys().next().value) !== null && _a !== void 0 ? _a : '');
                        askPics.set(key, made);
                        return [2 /*return*/];
                }
            });
        }); })()
            .catch(function (err) { return log($, "pictures of an ask not made: ".concat(String(err))); })
            .finally(function () { return (askLoading.delete(key), redraw($)); });
    }
    return undefined;
};
// ---- A picture of each question with buttons (Config's Pictures of questions, off as it comes) ----
// A task's question with buttons is drawn by Codopus as one picture: the question, what it is about, and each button as a box of
// its own with what the task said of it. It is made once, as the question comes, opened on the person's screen, and kept with the
// question, so the card and the chat show it with the question (24 Nov, the person: "a picture for every question that has options
// ... built in, ideally as a setting"; tasks were left to remember it). A question for a key or password has none, and one whose
// picture can't be made is asked as text alone
// (the picture itself is put together in ../../mods/codopus/hooks/question-svg.ts, which touches nothing of the engine)
// Where the pictures of questions are kept: the person's own memory folder
var questionsDir = function () { return "".concat(dir, "/questions"); };
// Whether the person wants them: Config's Pictures of questions, off as it comes (25 Nov, the person: "off by default")
var wantsQuestionPictures = function ($) { return __awaiter(_this, void 0, void 0, function () { var _a; return __generator(this, function (_b) {
    switch (_b.label) {
        case 0:
            _a = Boolean(dir);
            if (!_a) return [3 /*break*/, 2];
            return [4 /*yield*/, readConfig($, dir)];
        case 1:
            _a = (_b.sent()).askPictures === true;
            _b.label = 2;
        case 2: return [2 /*return*/, _a];
    }
}); }); };
// Makes the picture of one question, as a PNG; nothing when it can't be made, and the question goes as text alone
var questionPicture = function ($, id, title, text, details, choices, at) { return __awaiter(_this, void 0, void 0, function () {
    var base, r, _a, err_3;
    var _b, _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                if (!dir || !choices.length)
                    return [2 /*return*/, ''];
                base = "".concat(questionsDir(), "/").concat(id.replace(/[^A-Za-z0-9_-]/g, '-'), "-").concat(at);
                _d.label = 1;
            case 1:
                _d.trys.push([1, 10, , 12]);
                return [4 /*yield*/, runOn($, ['mkdir', '-p', questionsDir()])];
            case 2:
                _d.sent();
                return [4 /*yield*/, $.fs.write("".concat(base, ".svg"), questionSvg(title, text, details, choices))];
            case 3:
                _d.sent();
                return [4 /*yield*/, runOn($, [sips($), '-s', 'format', 'png', "".concat(base, ".svg"), '--out', "".concat(base, ".png")], { timeoutMs: 20000 })];
            case 4:
                r = _d.sent();
                return [4 /*yield*/, runOn($, ['rm', '-f', "".concat(base, ".svg")]).catch(function () { return undefined; })];
            case 5:
                _d.sent();
                _a = r.exitCode !== 0;
                if (_a) return [3 /*break*/, 7];
                return [4 /*yield*/, $.fs.stat("".concat(base, ".png")).catch(function () { return undefined; })];
            case 6:
                _a = ((_b = (_d.sent())) === null || _b === void 0 ? void 0 : _b.kind) !== 'file';
                _d.label = 7;
            case 7:
                if (!_a) return [3 /*break*/, 9];
                return [4 /*yield*/, log($, "picture of a question not made: ".concat(oneLine((_c = r.stderr) !== null && _c !== void 0 ? _c : '').slice(0, 160)))];
            case 8: return [2 /*return*/, (void (_d.sent()), '')];
            case 9: return [2 /*return*/, "".concat(base, ".png")];
            case 10:
                err_3 = _d.sent();
                return [4 /*yield*/, log($, "picture of a question not made: ".concat(String(err_3)))];
            case 11:
                _d.sent();
                return [2 /*return*/, ''];
            case 12: return [2 /*return*/];
        }
    });
}); };
// The question's picture opened on the person's screen, once, as it comes: nowhere when the chat is run from another device
var openQuestionPicture = function ($, path) { return __awaiter(_this, void 0, void 0, function () {
    var r;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                if (isRunFromAfar || !path)
                    return [2 /*return*/];
                return [4 /*yield*/, openOn($, path)];
            case 1:
                r = _b.sent();
                if (!(r.exitCode !== 0)) return [3 /*break*/, 3];
                return [4 /*yield*/, log($, "picture of a question not opened: ".concat(oneLine((_a = r.stderr) !== null && _a !== void 0 ? _a : '').slice(0, 160)))];
            case 2:
                _b.sent();
                _b.label = 3;
            case 3: return [2 /*return*/];
        }
    });
}); };
