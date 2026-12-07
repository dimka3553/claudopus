// The octopus and the marks of work under way where the terminal draws them: it has no Svg, so each is a Raster, a box of cells,
// each a glyph in one colour. Its moving ones are repainted in place a few times a second ($.ui.blit), so nothing else is drawn
// again; the app's own drawing never comes here. Pictures are not drawn in a terminal: a press opens them (pictures)
var lives = new Map();
// How often the moving ones are looked at; each is repainted only when its picture changes, a few times a second at most
var LIVE_TICK = 100;
var stopLives;
var frameOf = function (one) {
    if (one.frames.length < 2 || !one.frameMs)
        return 0;
    var i = Math.floor(one.elapsed / one.frameMs);
    return i >= one.frames.length * one.loops ? one.frames.length - 1 : i % one.frames.length;
};
var isOver = function (one) {
    return one.frames.length < 2 || !one.frameMs || one.elapsed >= one.frames.length * one.loops * one.frameMs;
};
var tickLives = function ($) {
    var _a;
    var _loop_1 = function (id, one) {
        one.elapsed += LIVE_TICK;
        var frame = frameOf(one);
        var over = isOver(one);
        if (frame === one.shown) {
            if (over)
                lives.delete(id);
            return "continue";
        }
        one.shown = frame;
        void $.ui
            .blit({ requestId: one.requestId, key: one.key, cells: (_a = one.frames[frame]) !== null && _a !== void 0 ? _a : '' })
            .then(function (said) {
            var denied = Boolean(said && 'deny' in said && said.deny);
            one.misses = denied ? one.misses + 1 : 0;
            if ((denied && one.misses >= 3) || over)
                lives.get(id) === one && lives.delete(id);
        })
            .catch(function () { return lives.get(id) === one && lives.delete(id); });
    };
    for (var _i = 0, lives_1 = lives; _i < lives_1.length; _i++) {
        var _b = lives_1[_i], id = _b[0], one = _b[1];
        _loop_1(id, one);
    }
    if (!lives.size && stopLives)
        stopLives = (stopLives.cancel(), undefined);
};
// A Raster that plays its pictures from the moment given: drawn at the picture of now, then repainted in place as it moves on
var liveRaster = function (ui, $, requestId, key, frames, frameMs, loops, elapsed) {
    var _a;
    var table = ui;
    if (!table.Raster || !frames.length)
        return null;
    var one = { frames: frames, frameMs: frameMs, loops: loops, elapsed: Math.max(0, elapsed) };
    var frame = frameOf(one);
    var id = "".concat(requestId, "\n").concat(key);
    // A site is given only with the engine that repaints it
    if (requestId && !isOver(one)) {
        lives.set(id, { requestId: requestId, key: key, frames: frames.map(function (f) { return f.cells; }), frameMs: frameMs, loops: loops, elapsed: one.elapsed, shown: frame, misses: 0 });
        if (!stopLives)
            stopLives = $.clock.every(LIVE_TICK, function () { return tickLives($); });
    }
    else
        lives.delete(id);
    var cells = (_a = frames[frame]) !== null && _a !== void 0 ? _a : frames[0];
    if (!cells)
        return null;
    return <table.Raster key={key} columns={cells.columns} rows={cells.rows} cells={cells.cells}/>;
};
// ---- The octopus in the terminal ----
// Where each moment of the octopus began, by its mark, so a redraw draws the picture of now and the animation goes on from there
var momentStarts = new Map();
// At work it paddles on; something waiting raises a hand in amber; finished, it cheers in green four times; About waves; just
// updated, it jumps in blue
var TERM_PLAYS = {
    mark: { frames: ['rest'], color: 'live', frameMs: 0, loops: 1 },
    working: { frames: ['rest', 'paddle'], color: 'live', frameMs: 400, loops: Infinity },
    workingSmall: { frames: ['rest', 'paddle'], color: 'live', frameMs: 400, loops: Infinity },
    asking: { frames: ['hand', 'rest'], color: NEEDS, frameMs: 600, loops: Infinity },
    happy: { frames: ['cheer', 'rest'], color: '#4EBA65', frameMs: 250, loops: 4 },
    happySmall: { frames: ['cheer', 'rest'], color: '#4EBA65', frameMs: 250, loops: 4 },
    wave: { frames: ['wave', 'rest'], color: 'live', frameMs: 400, loops: 4 },
    updated: { frames: ['jump', 'rest'], color: '#4E93EF', frameMs: 300, loops: 6 },
};
// Which drawing the terminal draws in a place: the band's is the tiny one, every other the small one above
var termOctopus = function (ui, key, art, size, alt, $, requestId) {
    var _a, _b;
    if (!('Raster' in ui))
        return null;
    var Box = ui.Box;
    var mark = momentOf(key, art);
    var now = Date.now();
    if (!momentStarts.has(mark)) {
        if (momentStarts.size > 200)
            momentStarts.clear();
        momentStarts.set(mark, now);
    }
    var elapsed = now - ((_a = momentStarts.get(mark)) !== null && _a !== void 0 ? _a : now);
    if (size <= BAND_MARK) {
        var tiny = art === 'happySmall' || art === 'happy' ? TINY.happy : TINY.working;
        var color_1 = art === 'happySmall' || art === 'happy' ? colorOf('#4EBA65') : colorOf(art === 'asking' ? NEEDS : LIVE);
        var frames_1 = tiny.map(function (rows) { return glyphCells(brailleOf(rows), color_1); });
        // Happy lifts its arms four times over the finish's two seconds, then rests; at work it paddles on
        var loops = tiny === TINY.happy ? 4 : Infinity;
        return (<Box key={key} flexShrink={0}>
        {liveRaster(ui, $, requestId, "".concat(key, "-").concat(art, "-").concat(mark), frames_1, tiny === TINY.happy ? 250 : 300, loops, elapsed)}
      </Box>);
    }
    // Everywhere else the small octopus, three rows tall beside the header's three lines, as big as Claude Code's own mark; on the
    // update screen the same drawing twice as large
    var play = (_b = TERM_PLAYS[art]) !== null && _b !== void 0 ? _b : { frames: ['rest'], color: 'live', frameMs: 0, loops: 1 };
    var color = colorOf(play.color === 'live' ? LIVE : play.color);
    var frames = play.frames.map(function (name) { var _a; return (size > HEAD_MARK ? doubledCells : quadCells)((_a = TERM_OCTO[name]) !== null && _a !== void 0 ? _a : TERM_OCTO_HEAD, color); });
    return (<Box key={key} flexShrink={0}>
      {liveRaster(ui, $, requestId, "".concat(key, "-").concat(art, "-").concat(mark), frames, play.frameMs, play.loops, elapsed)}
    </Box>);
};
// ---- The marks of work under way, in the terminal ----
// A card's three dots, a brighter one passing along them as the app's pulse does; still once the work is not at work
var DOT_FRAMES = ['●•·', '•●•', '·•●', '•·•'];
var termDots = function (ui, $, requestId, key, color) {
    if (color === void 0) { color = LIVE; }
    return liveRaster(ui, $, requestId, key, DOT_FRAMES.map(function (one) { return glyphCells(one, colorOf(color)); }), 300, Infinity, Date.now() % 1200);
};
// A helper at work: its dot with a ring that grows out of it and fades
var RING_FRAMES = ['●', '◉', '◎', '○'];
var termRing = function (ui, $, requestId, key) {
    return liveRaster(ui, $, requestId, key, RING_FRAMES.map(function (one) { return glyphCells(one, colorOf(LIVE)); }), 350, Infinity, Date.now() % 1400);
};
