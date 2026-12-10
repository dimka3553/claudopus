/* Codopus · Graphite 3 · the mark, the icon set, and the few lines that replay motion. All looks and motion live in ui.css. */
(() => {
  // ---- The mark: Tile. A squircle head, two plain eyes, two hooked outer arms, two straight inner legs, at every size.
  // Written by brand-book/graphite.py from brand-book/marks.py; the files are in brand-book/assets.
  // Used everywhere as <span class="mark" data-mood="…"><svg><use href="#mark"/></svg></span>. The symbol is the flat drawing;
  // drawMarks() then draws each one in its parts, with the drawing fitted to its size (14, 16, 20, 24, 32 px, or the full one),
  // so that the whole creature can take the state's colour and move smoothly. Moods: idle, working, waiting, finished, updated, wave.
  // There is no state dot: the whole mark's colour says the state.
  const MARK = '<symbol id="mark" viewBox="0 0 96 96"><path fill="currentColor" stroke="none" d="M18 34C18 23.19 17.69 16.96 22.2 13.36C26.7 9.75 34.49 10 48 10C61.51 10 69.3 9.75 73.8 13.36C78.31 16.96 78 23.19 78 34C78 42.61 78.2 48.31 76 52.1V64A6 6 0 0 0 80.45 69.8A6 6 0 0 0 87.2 67A4 4 0 0 1 92.66 65.54A4 4 0 0 1 94.12 71A14 14 0 0 1 78.38 77.52A14 14 0 0 1 68 64V57.14C65.77 57.6 63.13 57.82 60 57.92V82A4 4 0 0 1 56 86A4 4 0 0 1 52 82V58C50.73 58 49.39 58 48 58C46.61 58 45.27 58 44 58V82A4 4 0 0 1 40 86A4 4 0 0 1 36 82V57.92C32.87 57.82 30.23 57.6 28 57.14V64A14 14 0 0 1 17.62 77.52A14 14 0 0 1 1.88 71A4 4 0 0 1 3.34 65.54A4 4 0 0 1 8.8 67A6 6 0 0 0 15.55 69.8A6 6 0 0 0 20 64V52.1C17.8 48.31 18 42.61 18 34ZM38 28A4 4 0 0 0 34 32V40A4 4 0 0 0 38 44A4 4 0 0 0 42 40V32A4 4 0 0 0 38 28ZM58 28A4 4 0 0 0 54 32V40A4 4 0 0 0 58 44A4 4 0 0 0 62 40V32A4 4 0 0 0 58 28Z"/></symbol>'
  // The moving mark: brand-book-2/mark.src.js, written in here by brand-book-2/build.py. It draws the mark in its parts and moves it smoothly.
/*MARK-ENGINE*/
;/* Codopus · the mark alive. One small script: it draws Tile in its parts and moves it, smoothly.
   Every movement glides with easing. Nothing swaps between two drawings and nothing jumps.

   The geometry below is written by build.py from ../brand-book/marks.py and is never drawn by hand. It is one drawing, on
   a 96 grid, used at every size: a small mark is the same mark scaled, never another drawing. Each arm is kept as
   its centre line and drawn with a round pen of the arm's width, which is how marks.py builds it too, so an arm keeps its
   width and its round end while it changes shape. An outer arm goes from hanging (straight, then the hook) to raised
   (straight, a half turn, straight up) by blending the direction of the pen along its length, so every shape between
   the two is a real arm.

   Moods (data-mood on the svg or on its parent):
     idle      still; the eyes blink, eased, every 5.6 s
     working   the four arms lift and fall one after another as one travelling wave; 1 s a round (1.2 s at 20 px and under); eyes lower
     waiting   the right arm rises in one movement, waves twice with a soft swing and comes down; 1.8 s, once; then holds, eyes raised
     wave      the same wave, in the resting colour
     finished  both hooked arms sweep up and down while the body rises and settles, four times in 2 s; four specks grow in and fade (large sizes)
     updated   the same cheer, slower: four times in 5 s
   The colour is the page's: this script sets none. With "reduce motion", or inside .b-still, the mark is still.

   Use: CodopusMark.draw(svg) for one svg; svg[data-mk] elements are found and drawn without a call. */
(function () {
  if (window.CodopusMark) return   // written into more than one script of a page: the first one runs
  var SPECS = {"96":{"vb":"0 0 96 96","s":96,"k":1.0,"w":8.0,"head":"M18 34C18 23.19 17.69 16.96 22.2 13.36C26.7 9.75 34.49 10 48 10C61.51 10 69.3 9.75 73.8 13.36C78.31 16.96 78 23.19 78 34C78 44.81 78.31 51.04 73.8 54.64C69.3 58.25 61.51 58 48 58C34.49 58 26.7 58.25 22.2 54.64C17.69 51.04 18 44.81 18 34Z","eyes":[[34,28,8,16,4],[54,28,8,16,4]],"arms":[{"x":24.0,"top":46.0,"hang":[18.0,10.0,150.0],"up":[19.0,9.0,12.0]},{"x":40.0,"top":46.0,"end":82.0},{"x":56.0,"top":46.0,"end":82.0},{"x":72.0,"top":46.0,"hang":[18.0,10.0,150.0],"up":[19.0,9.0,12.0]}],"specks":[[91.5,3.5],[5.5,7.5],[1.5,41.5],[94.5,45.5]]}}
  var NS = 'http://www.w3.org/2000/svg'
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var PI = Math.PI
  var el = function (name, attrs, parent) { var n = document.createElementNS(NS, name); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n }
  var inout = function (t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }
  var hump = function (t) { return (1 - Math.cos(2 * PI * t)) / 2 }   // 0 at the ends, 1 in the middle, eased both ways
  var fx = function (v) { return (Math.round(v * 100) / 100).toString() }
  /* One drawing at every size. Only the whole mark is placed on the pixel grid, by one uniform scale and one shift:
     from 12 to 47 px it is the largest multiple of 6 px that fits (an arm and a gap are then whole half pixels), centred and
     moved by under half a pixel so the arms' sides lie on the grid. From 48 px, and under 12, it fills its square.
     The same rule as fit() in common.py. Returns the viewBox for a square of z px. */
  var fit = function (z) {
    if (!(z < 48) || z < 12) return '0 0 96 96'
    var W = 6 * Math.floor(z / 6), s = W / 96, g = (W / 6) % 2 === 0 ? 1 : 0.5, c = (z - W) / 2
    var ox = Math.floor((c + 20 * s) / g + 0.5) * g - 20 * s
    if (ox < -1.339 * s || ox > z - 94.661 * s) ox = Math.floor((c + 20 * s) / 0.5 + 0.5) * 0.5 - 20 * s   // a hook would leave the square: half pixels
    var oy = Math.floor((c + 10 * s) / g + 0.5) * g - 10 * s
    return fx(-ox / s) + ' ' + fx(-oy / s) + ' ' + fx(z / s) + ' ' + fx(z / s)
  }

  /* The centre line of outer arm a (side -1 the right one, +1 the left), raised by `raise` (0 hanging, 1 up), swung by `swing` radians. */
  function armD(a, side, raise, swing) {
    var hang = a.hang, up = a.up
    if (!raise && !swing) {   // at rest: the exact drawing, a line and one arc
      var th = hang[2] * PI / 180, cx = a.x - side * hang[1], cy = a.top + hang[0]
      return 'M' + fx(a.x) + ' ' + fx(a.top) + 'V' + fx(cy) + 'A' + hang[1] + ' ' + hang[1] + ' 0 0 ' + (side > 0 ? 1 : 0) + ' ' + fx(cx + side * hang[1] * Math.cos(th)) + ' ' + fx(cy + hang[1] * Math.sin(th))
    }
    var thA = hang[2] * PI / 180, lenA = hang[0] + hang[1] * thA, lenB = up[0] + PI * up[1] + up[2], len = lenA + (lenB - lenA) * raise
    var N = 32, x = a.x, y = a.top, d = 'M' + fx(x) + ' ' + fx(y), ds = len / N
    for (var j = 0; j < N; j++) {
      var u = (j + 0.5) / N, sA = u * lenA, sB = u * lenB
      var tA = sA < hang[0] ? 0 : Math.min(thA, (sA - hang[0]) / hang[1])
      var tB = sB < up[0] ? 0 : Math.min(PI, (sB - up[0]) / up[1])
      var h = PI / 2 + side * (tA + (tB - tA) * raise + swing * u * u * (3 - 2 * u))
      x += ds * Math.cos(h); y += ds * Math.sin(h)
      d += 'L' + fx(x) + ' ' + fx(y)
    }
    return d
  }
  /* The wave of Asking, t seconds in: the arm rises, swings twice, comes down. 1.8 s. */
  function wave(t) {
    if (t <= 0 || t >= 1.8) return { raise: 0, swing: 0 }
    if (t < 0.45) return { raise: inout(t / 0.45), swing: 0 }
    if (t < 1.35) { var u = (t - 0.45) / 0.9; return { raise: 1, swing: 0.28 * Math.sin(4 * PI * u) * Math.sin(PI * u) } }
    return { raise: 1 - inout((t - 1.35) / 0.45), swing: 0 }
  }
  /* One cheer of `period` seconds, `n` times: 0 to 1 and back, eased. */
  function cheer(t, period, n) { return t <= 0 || t >= period * n ? 0 : hump(t / period) }

  function pose(mood, t, sp, still) {
    var p = { lift: [0, 0, 0, 0], raiseL: 0, raiseR: 0, swing: 0, body: 0, speck: 0, eye: 0, tall: 1 }
    if (mood === 'working') {
      p.eye = 2.5 * sp.k
      if (!still) { var T = sp.s <= 20 ? 1.2 : 1; for (var i = 0; i < 4; i++) { var c = hump(t / T - i / 4); p.lift[i] = c * c } }
    } else if (mood === 'waiting' || mood === 'wave') {
      if (mood === 'waiting') { p.eye = -2 * sp.k; p.tall = 1.15 }
      if (!still) { var w = wave(t); p.raiseR = w.raise; p.swing = w.swing }
    } else if (mood === 'finished' || mood === 'updated') {
      if (!still) { var ch = mood === 'finished' ? cheer(t, 0.5, 4) : cheer(t, 1.25, 4); p.raiseL = p.raiseR = ch; p.body = -ch; p.speck = ch; p.eye = -2 * sp.k * ch }
    }
    return p
  }
  var mix = function (a, b, t) {
    if (t >= 1) return b
    var o = {}, k
    for (k in b) o[k] = k === 'lift' ? b.lift.map(function (v, i) { return a.lift[i] + (v - a.lift[i]) * t }) : a[k] + (b[k] - a[k]) * t
    return o
  }

  var marks = [], uid = 0, running = false
  var moodOf = function (svg) {
    var m = svg.getAttribute('data-mood') || (svg.parentNode && svg.parentNode.getAttribute && svg.parentNode.getAttribute('data-mood')) || 'idle'
    return m === 'done' ? 'finished' : m
  }
  function set(n, name, v, cache, key) { if (cache[key] !== v) { cache[key] = v; n.setAttribute(name, v) } }

  function draw(svg, key) {
    if (svg.__mk) { svg.__mk.t0 = performance.now(); svg.__mk.from = null; return }
    var px = svg.clientWidth || svg.getBoundingClientRect().width || +svg.getAttribute('width') || 16   // its own size, before any scaling of the page around it
    px = Math.round(px * 100) / 100
    var base = SPECS[96], sp = Object.create(base)   // the one drawing; only its size, its placing and its specks differ
    sp.s = px; sp.vb = fit(px); sp.specks = px > 40 ? base.specks : null
    var id = 'mk-eyes-' + (++uid), S = 96
    svg.setAttribute('viewBox', sp.vb)
    while (svg.firstChild) svg.removeChild(svg.firstChild)
    // The eyes are cut out of the whole body, not only the head, so an arm that lifts never shows inside an eye.
    // The mask covers three times the drawing each way, so a raised or swinging arm is never cut off by it.
    var body = el('g', { 'class': 'mk-body', mask: 'url(#' + id + ')' }, svg)
    var arms = sp.arms.map(function (a) { return el('path', { 'class': 'mk-a', fill: 'none', stroke: 'currentColor', 'stroke-width': sp.w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, body) })
    el('path', { 'class': 'mk-h', fill: 'currentColor', stroke: 'none', d: sp.head }, body)
    var mask = el('mask', { id: id, maskUnits: 'userSpaceOnUse', x: -S, y: -S, width: 3 * S, height: 3 * S }, svg)
    el('rect', { x: -S, y: -S, width: 3 * S, height: 3 * S, fill: '#fff', stroke: 'none' }, mask)
    var eyesG = el('g', { 'class': 'mk-eyes' }, mask)
    var eyes = sp.eyes.map(function (e) { return el('rect', { x: e[0], y: e[1], width: e[2], height: e[3], rx: e[4], fill: '#000', stroke: 'none' }, eyesG) })
    var specks = sp.specks ? sp.specks.map(function (c) { return el('rect', { 'class': 'mk-s', x: -1.75, y: -1.75, width: 3.5, height: 3.5, fill: 'currentColor', stroke: 'none', opacity: 0 }, svg) }) : []
    var m = { svg: svg, sp: sp, body: body, arms: arms, eyesG: eyesG, eyes: eyes, specks: specks, mood: null, t0: 0, from: null, last: null, cache: {}, off: Math.random() * 5, seen: true,
              still: calm || !!(svg.closest && svg.closest('.b-still')) }
    svg.__mk = m; marks.push(m)
    if (io) io.observe(svg)
    frame(m, performance.now())
    start()
  }

  function frame(m, now) {
    var sp = m.sp, mood = moodOf(m.svg), i
    if (mood !== m.mood) { m.from = m.last; m.mood = mood; m.t0 = now }
    var t = (now - m.t0) / 1000
    var at = m.svg.getAttribute('data-mk-at'), fixed = at != null   // for a picture of one moment: the time is given
    if (fixed) { t = +at; m.from = null }
    var p = pose(mood, t, sp, m.still && !fixed)
    if (m.from && !m.still) p = mix(m.from, p, inout(t / 0.28))   // a change of mood glides from where it was
    m.last = p
    var c = m.cache, amp = sp.w
    for (i = 0; i < 4; i++) {
      var a = sp.arms[i], d
      if (a.hang) { var r = i === 0 ? p.raiseL : p.raiseR, sw = i === 3 ? p.swing : 0; d = armD(a, i === 0 ? 1 : -1, r < 0.002 ? 0 : r, r < 0.002 ? 0 : sw) }
      else d = 'M' + fx(a.x) + ' ' + fx(a.top) + 'V' + fx(a.end)
      set(m.arms[i], 'd', d, c, 'd' + i)
      set(m.arms[i], 'transform', p.lift[i] > 0.002 ? 'translate(0 ' + fx(-p.lift[i] * amp) + ')' : '', c, 't' + i)
    }
    set(m.body, 'transform', p.body ? 'translate(0 ' + fx(p.body * sp.w * 0.6) + ')' : '', c, 'b')
    // the blink: eased shut and open
    var per = mood === 'waiting' ? 4.4 : 5.6, bu = (fixed ? (mood === 'idle' ? t : 9) : (now / 1000 + m.off) % per) / 0.26, bl = (m.still && !fixed) || bu > 1 ? 0 : Math.pow(Math.sin(PI * bu), 2)
    var sy = p.tall * (1 - 0.86 * bl)
    set(m.eyesG, 'transform', Math.abs(p.eye) > 0.002 ? 'translate(0 ' + fx(p.eye) + ')' : '', c, 'e')
    for (i = 0; i < 2; i++) {
      var e = sp.eyes[i], hh = e[3] * sy
      set(m.eyes[i], 'height', fx(hh), c, 'h' + i); set(m.eyes[i], 'y', fx(e[1] + (e[3] - hh) / 2), c, 'y' + i); set(m.eyes[i], 'rx', fx(Math.min(e[4], hh / 2)), c, 'r' + i)
    }
    for (i = 0; i < m.specks.length; i++) {
      var s = sp.specks[i]
      set(m.specks[i], 'opacity', fx(p.speck), c, 'so' + i)
      set(m.specks[i], 'transform', 'translate(' + s[0] + ' ' + fx(s[1] - 3 * p.speck) + ') scale(' + fx(0.2 + 0.8 * p.speck) + ')', c, 'st' + i)
    }
  }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.target.__mk) e.target.__mk.seen = e.isIntersecting }); start() }, { rootMargin: '80px' }) : null
  function tick(now) {
    var live = 0
    for (var i = marks.length - 1; i >= 0; i--) {
      var m = marks[i]
      if (!m.svg.isConnected) { marks.splice(i, 1); if (io) io.unobserve(m.svg); continue }
      if (!m.seen) continue
      if (m.still) { if (moodOf(m.svg) !== m.mood) frame(m, now); continue }
      live++; frame(m, now)
    }
    if (live && !document.hidden) requestAnimationFrame(tick); else running = false
  }
  function start() { if (!running && !document.hidden && marks.length) { running = true; requestAnimationFrame(tick) } }
  document.addEventListener('visibilitychange', start)

  var scan = function (root) { if (root.querySelectorAll) root.querySelectorAll('svg[data-mk]').forEach(function (s) { if (!s.__mk) draw(s) }) }
  var boot = function () {
    scan(document)
    if ('MutationObserver' in window) new MutationObserver(function (rs) {
      rs.forEach(function (r) {
        if (r.type === 'attributes') { if (calm) marks.forEach(function (m) { if (m.svg === r.target || m.svg.parentNode === r.target) frame(m, performance.now()) }); return }
        r.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches && n.matches('svg[data-mk]') && !n.__mk) draw(n); scan(n) } })
      })
      start()
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-mood'] })
  }
  window.CodopusMark = { draw: draw, specs: SPECS, fit: fit, arm: armD, wave: wave, cheer: cheer, hump: hump, inout: inout }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot()
})()
/*END-MARK-ENGINE*/
  const drawMarks = (root = document) => root.querySelectorAll('.mark > svg').forEach(svg => window.CodopusMark.draw(svg))
  window.drawMarks = drawMarks

  // ---- Icons: 16px grid, 1.5 stroke, round caps and joins, 1.75 corner radius on boxes. Used as <svg class="ic"><use href="#star"/></svg>
  const icons = {
    // arrows and marks
    up: '<path d="M8 12.75v-9.5M3.75 7.5 8 3.25l4.25 4.25"/>',
    arrow: '<path d="M3 8h10M9 4l4 4-4 4"/>',
    down: '<path d="M4.25 6.25 8 10l3.75-3.75"/>',
    right: '<path d="M6.25 4.25 10 8l-3.75 3.75"/>',
    left: '<path d="M9.75 4.25 6 8l3.75 3.75"/>',
    check: '<path d="M3.5 8.5 6.5 11.5l6-7"/>',
    x: '<path d="M4.25 4.25l7.5 7.5M11.75 4.25l-7.5 7.5"/>',
    plus: '<path d="M8 3.5v9M3.5 8h9"/>',
    out: '<path d="M5.25 10.75 10.75 5.25M6 5.25h4.75V10"/>',
    reply: '<path d="M3.5 3v4.5a2 2 0 0 0 2 2h7M9.75 6.75 12.5 9.5l-2.75 2.75"/>',
    undo: '<path d="M3.25 6.5h6.25a3.25 3.25 0 0 1 0 6.5H6.5M5.75 4 3.25 6.5 5.750 9"/>',
    refresh: '<path d="M13 8a5 5 0 1 1-1.5-3.57M13 2.5v2.75h-2.75"/>',
    more: '<circle cx="3.5" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="12.5" cy="8" r=".9" fill="currentColor" stroke="none"/>',
    // states
    half: '<circle cx="8" cy="8" r="5.25"/><path d="M8 2.75a5.250 5.250 0 0 0 0 10.500z" fill="currentColor" stroke="none"/>',
    done: '<circle cx="8" cy="8" r="5.25"/><path d="M5.75 8.25 7.25 9.75l3-3.5"/>',
    stop: '<rect x="4.25" y="4.25" width="7.5" height="7.5" rx="1.75"/>',
    pause: '<path d="M5.75 4v8M10.25 4v8"/>',
    failed: '<circle cx="8" cy="8" r="5.25"/><path d="M6.25 6.25l3.5 3.5M9.75 6.25l-3.500 3.5"/>',
    alert: '<path d="M8 2.5 14 13H2zM8 6.75v2.75M8 11.25v.01"/>',
    clock: '<circle cx="8" cy="8" r="5.25"/><path d="M8 5.25V8l1.75 1.25"/>',
    play: '<path d="M5.250 3.5v9l7.250-4.500z"/>',
    // the header and the panel
    star: '<path d="M8 2.250l1.750 3.650 4 .550-2.900 2.800.700 3.950L8 11.300l-3.550 1.900.700-3.950-2.900-2.800 4-.550z"/>',
    search: '<circle cx="7" cy="7" r="4.25"/><path d="M10.250 10.250 13.250 13.250"/>',
    inbox: '<path d="M2.500 9 4.250 3.750a1 1 0 0 1 .950-.700h5.600a1 1 0 0 1 .950.700L13.500 9v2.750a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z"/><path d="M2.500 9h3l.750 1.500h3.500L10.500 9h3"/>',
    chart: '<path d="M2.750 13.250h10.500M4.750 10.750V8M8 10.750V3.750M11.250 10.750V6"/>',
    sliders: '<path d="M2.500 5h5M11 5h2.500M2.500 11H5M8.500 11h5"/><circle cx="9.250" cy="5" r="1.750"/><circle cx="6.750" cy="11" r="1.750"/>',
    info: '<circle cx="8" cy="8" r="5.500"/><path d="M8 7.250v3.500M8 5.250v.01"/>',
    archive: '<rect x="2" y="3" width="12" height="3.250" rx="1"/><path d="M3.250 6.250v5.500a1 1 0 0 0 1 1h7.500a1 1 0 0 0 1-1v-5.500M6.500 9h3"/>',
    folder: '<path d="M2 4.500a1 1 0 0 1 1-1h3l1.500 1.500H13a1 1 0 0 1 1 1v5.750a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z"/>',
    terminal: '<rect x="2" y="2.750" width="12" height="10.500" rx="1.750"/><path d="M5 6.500 6.750 8 5 9.500M8.500 9.750H11"/>',
    globe: '<circle cx="8" cy="8" r="5.500"/><path d="M2.500 8h11M8 2.500c1.700 1.700 2.250 3.500 2.250 5.500S9.700 11.800 8 13.500C6.300 11.800 5.750 10 5.750 8S6.300 4.200 8 2.500z"/>',
    panel: '<rect x="2" y="2.750" width="12" height="10.500" rx="1.750"/><path d="M10 2.750v10.500"/>',
    message: '<path d="M2.500 4.500a1.750 1.750 0 0 1 1.750-1.750h7.500A1.750 1.750 0 0 1 13.500 4.500v4.750A1.750 1.750 0 0 1 11.750 11H7.500l-3 2.500V11h-.250A1.750 1.750 0 0 1 2.500 9.250z"/>',
    // the message box
    clip: '<path d="M13.250 7.500 8.250 12.500a3.200 3.200 0 0 1-4.500-4.500l5.250-5.250a2.100 2.100 0 0 1 3 3L6.750 11a1.050 1.050 0 0 1-1.500-1.500l4.500-4.500"/>',
    mic: '<rect x="6" y="2" width="4" height="7.250" rx="2"/><path d="M3.500 7.500a4.500 4.500 0 0 0 9 0M8 12v2"/>',
    paste: '<rect x="3.500" y="3" width="9" height="10.750" rx="1.500"/><path d="M6 3V2.250h4V3M6 7.500h4M6 10h2.500"/>',
    // files
    file: '<path d="M4.500 2h4.250L12.500 5.750v7.250a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/><path d="M8.500 2.250V6h3.750"/>',
    pdf: '<path d="M4.500 2h4.250L12.500 5.750v7.250a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z"/><path d="M8.500 2.250V6h3.750M5.750 9h4.500M5.750 11.250h3"/>',
    code: '<path d="M5.750 5 2.750 8l3 3M10.250 5l3 3-3 3"/>',
    image: '<rect x="2" y="2.750" width="12" height="10.500" rx="1.750"/><circle cx="5.750" cy="6.250" r="1"/><path d="M2.500 11.500 6 8.500l2.500 2.250 2-1.750 3 2.750"/>',
    video: '<rect x="2" y="3.500" width="8.500" height="9" rx="1.750"/><path d="M10.500 7 14 5v6l-3.500-2"/>',
    diff: '<rect x="2" y="2.750" width="12" height="10.500" rx="1.750"/><path d="M8 2.750v10.500M4.250 8h1.500M10.250 8h1.500M11 7.250v1.500"/>',
    copy: '<rect x="5.500" y="5.500" width="8" height="8" rx="1.500"/><path d="M10.500 5.500v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/>',
    finder: '<rect x="2" y="2.500" width="12" height="11" rx="2"/><path d="M5.500 6v1M10.500 6v1M5.500 10c1.500 1.150 3.500 1.150 5 0"/>',
    share: '<path d="M8 9.750V2.250M5 5l3-3 3 3M3.500 8.500v4a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-4"/>',
    link: '<path d="M6.750 9.250a2.750 2.750 0 0 0 3.900 0l2-2a2.750 2.750 0 0 0-3.900-3.900l-.750.750M9.250 6.750a2.750 2.750 0 0 0-3.900 0l-2 2a2.750 2.750 0 0 0 3.900 3.900l.750-.750"/>',
    apps: '<rect x="2.500" y="2.500" width="4.500" height="4.500" rx="1.250"/><rect x="9" y="2.500" width="4.500" height="4.500" rx="1.250"/><rect x="2.500" y="9" width="4.500" height="4.500" rx="1.250"/><rect x="9" y="9" width="4.500" height="4.500" rx="1.250"/>',
    // the machine
    memory: '<rect x="2" y="4.500" width="12" height="6.500" rx="1.250"/><path d="M5.250 7v1.500M8 7v1.500M10.750 7v1.500M4.500 11v1.750M11.500 11v1.750"/>',
    cpu: '<rect x="4" y="4" width="8" height="8" rx="1.500"/><path d="M6.500 2v2M9.500 2v2M6.500 12v2M9.500 12v2M2 6.500h2M2 9.500h2M12 6.500h2M12 9.500h2"/>',
    gpu: '<rect x="2" y="4" width="12" height="7" rx="1.250"/><circle cx="6" cy="7.500" r="1.600"/><path d="M10 6.500h1.750M10 8.500h1.750M4.500 11v1.750M8 11v1.750"/>',
    battery: '<rect x="1.750" y="5" width="11" height="6" rx="1.600"/><path d="M14.500 7.250v1.500M4.250 7.250v1.500M6.500 7.250v1.500M8.750 7.250v1.500"/>',
    disk: '<ellipse cx="8" cy="4.500" rx="5" ry="2"/><path d="M3 4.500v7c0 1.100 2.240 2 5 2s5-.900 5-2v-7M3 8c0 1.100 2.240 2 5 2s5-.900 5-2"/>',
    network: '<path d="M5 12.500v-9M2.750 5.750 5 3.500l2.250 2.250M11 3.500v9M8.750 10.250 11 12.500l2.250-2.250"/>',
    helper: '<rect x="3" y="5.750" width="10" height="7.250" rx="2"/><path d="M8 5.750V3.500M6.250 9.250v.01M9.750 9.250v.01"/><circle cx="8" cy="2.750" r=".750"/>',
    screen: '<rect x="2" y="2.750" width="12" height="8.500" rx="1.500"/><path d="M6 13.750h4M8 11.250v2.500"/>',
    download: '<path d="M8 2.500v7.500M4.750 7 8 10.250 11.250 7M3 13.250h10"/>',
    server: '<rect x="2.500" y="2.750" width="11" height="4.250" rx="1.250"/><rect x="2.500" y="9" width="11" height="4.250" rx="1.250"/><path d="M5 4.900v.01M5 11.150v.01"/>',
    eye: '<path d="M1.750 8S4 3.750 8 3.750 14.250 8 14.250 8 12 12.250 8 12.250 1.750 8 1.750 8z"/><circle cx="8" cy="8" r="1.750"/>',
    // blocks that wait
    question: '<circle cx="8" cy="8" r="5.500"/><path d="M6.350 6.500a1.700 1.700 0 1 1 2.500 1.500c-.500.300-.850.650-.850 1.150M8 11.100v.01"/>',
    shield: '<path d="M8 2 12.750 3.750v4c0 2.900-2 4.900-4.750 6.250-2.750-1.350-4.750-3.350-4.750-6.250v-4z"/>',
    release: '<path d="M8 10.250v-7.500M4.750 5.750 8 2.500l3.250 3.250M3 13.250h10"/>',
    card: '<rect x="1.750" y="3.500" width="12.500" height="9" rx="1.500"/><path d="M1.750 6.750h12.500M4.500 10h2"/>',
    lock: '<rect x="3.250" y="7" width="9.500" height="6.750" rx="1.500"/><path d="M5.500 7V5a2.500 2.500 0 0 1 5 0v2"/>',
    key: '<circle cx="5.250" cy="10.750" r="2.750"/><path d="M7.250 8.750 13 3M11 5l1.750 1.750M9.250 6.750l1.250 1.250"/>',
    user: '<circle cx="8" cy="5.500" r="2.750"/><path d="M2.750 13.500c.600-2.300 2.700-3.500 5.250-3.500s4.650 1.200 5.250 3.500"/>',
    spark: '<path d="M8 2.250 9.400 6.600 13.750 8 9.400 9.400 8 13.750 6.600 9.400 2.250 8 6.600 6.600z"/>',
    sun: '<circle cx="8" cy="8" r="2.750"/><path d="M8 1.750v1.500M8 12.750v1.500M1.750 8h1.500M12.750 8h1.500M3.600 3.600l1.050 1.050M11.350 11.350l1.050 1.050M3.600 12.400l1.050-1.050M11.350 4.650l1.050-1.050"/>',
    trash: '<path d="M3 4.500h10M6.250 4.500V3a.750.750 0 0 1 .750-.750h2a.750.750 0 0 1 .750.750v1.500M4.250 4.500l.500 8a1 1 0 0 0 1 .950h4.500a1 1 0 0 0 1-.950l.500-8"/>',
    book: '<path d="M3 3.250h3.500A1.500 1.500 0 0 1 8 4.750v8.500a1.250 1.250 0 0 0-1.250-1.250H3zM13 3.250H9.500A1.500 1.500 0 0 0 8 4.750v8.500a1.250 1.250 0 0 1 1.250-1.250H13z"/>',
  }
  const sprite = MARK + Object.entries(icons).map(([n, d]) => `<symbol id="${n}" viewBox="0 0 16 16">${d}</symbol>`).join('')
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${sprite}</svg>`)
  drawMarks()

  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)]
  const replay = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls) }
  window.replay = replay

  // ---- A sliding bar under the picked tab, and a sliding thumb in a segmented choice
  const place = (picked, bar) => {
    if (!picked || !bar) return
    const inset = bar.classList.contains('tab-bar') ? 9 : 0
    bar.style.setProperty('--x', `${picked.offsetLeft + inset}px`)
    bar.style.setProperty('--w', `${picked.offsetWidth - inset * 2}px`)
  }
  const still = (bar, fn) => { if (!bar) return fn(); bar.style.transition = 'none'; fn(); void bar.offsetWidth; bar.style.transition = '' }
  $$('.tabs').forEach(tabs => {
    const bar = tabs.querySelector('.tab-bar')
    const pick = (tab, quiet) => {
      if (!tab) return
      $$('.tab', tabs).forEach(t => t.setAttribute('aria-selected', t === tab))
      tabs.dataset.state = tab.dataset.state || 'all'
      place(tab, bar)
      const list = document.getElementById(tabs.dataset.list || '')
      if (!list || quiet) return
      const want = tab.dataset.state
      $$('[data-view]', list).forEach(v => { v.hidden = v.dataset.view !== (['planned', 'done'].includes(want) ? want : 'cards') })
      $$('.slot', list).forEach(s => { s.classList.remove('is-arriving'); s.hidden = want !== 'all' && s.dataset.state !== want })
      $$('.view', list).forEach(v => replay(v, 'is-switching'))
    }
    tabs.pick = pick
    $$('.tab', tabs).forEach(t => t.addEventListener('click', () => pick(t)))
    still(bar, () => pick(tabs.querySelector('[aria-selected="true"]'), true))
  })
  $$('.seg').forEach(seg => {
    const thumb = seg.querySelector('.seg-thumb')
    const pick = b => { $$('button', seg).forEach(x => x.setAttribute('aria-pressed', x === b)); place(b, thumb) }
    seg.pick = pick
    $$('button', seg).forEach(b => b.addEventListener('click', () => pick(b)))
    still(thumb, () => pick(seg.querySelector('[aria-pressed="true"]')))
  })
  $$('.switch').forEach(s => s.addEventListener('click', () => s.setAttribute('aria-checked', s.getAttribute('aria-checked') !== 'true')))
  $$('.paneltabs').forEach(g => $$('.paneltab', g).forEach(t => t.addEventListener('click', e => { if (!e.target.closest('.x')) $$('.paneltab', g).forEach(x => x.setAttribute('aria-selected', x === t)) })))
  $$('.cmd-head').forEach(h => h.addEventListener('click', e => { if (!e.target.closest('.btn')) h.parentElement.classList.toggle('is-open') }))
  $$('[data-star]').forEach(b => b.addEventListener('click', () => b.classList.toggle('is-on')))

  // ---- Menus: a press opens, a press anywhere else closes
  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-menu]')
    $$('.menu.is-open:not(.is-kept)').forEach(m => { if (!opener || m.id !== opener.dataset.menu) m.classList.remove('is-open') })
    if (opener) document.getElementById(opener.dataset.menu).classList.toggle('is-open')
  })

  document.addEventListener('click', e => {
    // ---- A block that waits, answered: on its card it folds to two grey rows (the question, then what you pressed, with Take back);
    // in the chat it stays, quiet, with what you answered. A question shows on its card and once in the chat: both carry the same
    // data-ask, so an answer in one place answers the other. A card is always open: a press on it opens or closes nothing.
    const yes = e.target.closest('[data-answer]'), back = e.target.closest('[data-take-back]')
    const verbs = { 'Push it': ['Pushing…', 'Pushed'], 'Merge it': ['Merging…', 'Merged'], 'Release it': ['Releasing…', 'Released'], 'Put it live': ['Putting it live…', 'Live'], 'Send it': ['Sending…', 'Sent'] }
    const follows = w => verbs[w] || (/^Send /.test(w) ? verbs['Send it'] : null)
    const places = host => host.dataset.ask ? $$('.zone, .chat-ask').filter(x => x.dataset.ask === host.dataset.ask) : [host]
    const settle = (host, word, on) => {
      const then = on && follows(word), tail = then ? ' · ' + then[0] : ''
      clearTimeout(host.thenTimer)
      const later = said => { if (then) host.thenTimer = setTimeout(() => { said.textContent = said.textContent.replace(then[0], then[1]) }, 1600) }
      if (host.classList.contains('chat-ask')) {
        const said = host.querySelector('.chat-answer .said')
        host.classList.toggle('is-answered', on); host.dataset.state = on ? 'working' : 'waiting'
        if (on && said) { said.textContent = 'You answered “' + word + '”' + tail; later(said) }
        if (!on) replay(host.querySelector('.wait-solo'), 'is-appearing')
        return
      }
      const [ask, row] = host.querySelectorAll(':scope > .fold'), card = host.closest('.card')
      if (!ask || !row) return
      ask.classList.toggle('is-closed', on); row.classList.toggle('is-closed', !on)
      if (on) { const said = row.querySelector('.said'); said.textContent = 'You pressed “' + word + '”' + tail; later(said) }
      else replay(ask.querySelector('.wait'), 'is-appearing')
      // answered, the task works on and its status line shows again; taken back, it waits again
      if (card && (on ? card.dataset.state === 'waiting' : card.dataset.was === 'waiting')) { card.dataset.was = on ? 'waiting' : ''; card.dataset.state = on ? 'working' : 'waiting' }
    }
    if (yes) {
      const host = yes.closest('.zone, .chat-ask')
      if (host) places(host).forEach(h => settle(h, yes.dataset.answer, true))
      else {   // a block drawn alone, with its answered line in the fold after it
        const fold = yes.closest('.fold'), row = fold && fold.nextElementSibling, said = row && row.querySelector('.said')
        if (said) { said.textContent = 'You pressed “' + yes.dataset.answer + '”'; fold.classList.add('is-closed'); row.classList.remove('is-closed') }
      }
    }
    if (back) {
      const host = back.closest('.zone')
      if (host) places(host).forEach(h => settle(h, '', false))
      else {
        const row = back.closest('.fold'), fold = row && row.previousElementSibling
        if (fold) { row.classList.add('is-closed'); fold.classList.remove('is-closed'); replay(fold.querySelector('.wait, .wait-solo'), 'is-appearing') }
      }
    }
    // ---- Mark as done: the card turns green for its two seconds, then leaves the list
    const done = e.target.closest('[data-done]')
    if (done) {
      const card = done.closest('.card'), slot = card.closest('.slot')
      card.dataset.state = 'done'; replay(card, 'is-moment')
      if (slot && slot.dataset.leaves !== undefined) setTimeout(() => slot.classList.add('is-closed'), 2000)
    }
  })

  // ---- A list reorders: change() moves the children; each one then slides from where it was to where it is (240ms, glide)
  window.reorder = (list, change) => {
    const kids = [...list.children], was = new Map(kids.map(k => [k, k.getBoundingClientRect().top]))
    change()
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || list.closest('.no-anim')
    ;[...list.children].forEach(k => {
      const d = (was.get(k) ?? k.getBoundingClientRect().top) - k.getBoundingClientRect().top
      if (!d || calm) return
      k.classList.remove('is-moving'); k.style.translate = `0 ${d}px`; void k.offsetWidth
      k.classList.add('is-moving'); k.classList.toggle('is-rising', d > 0); k.style.translate = ''
      k.addEventListener('transitionend', () => k.classList.remove('is-moving', 'is-rising'), { once: true })
    })
  }

  // ---- Progress that moves while the page is open
  $$('[data-creep]').forEach(row => {
    const [from, total] = row.dataset.creep.split('/').map(Number), bar = row.querySelector('.bar > i'), txt = row.querySelector('.meta'), unit = row.dataset.unit || 'pages'
    let n = from
    setInterval(() => {
      n = n >= total ? from : n + 1
      const pct = Math.round(n / total * 100)
      bar.style.setProperty('--v', `${pct}%`); bar.parentElement.style.setProperty('--v', `${pct}%`); txt.textContent = `${n} of ${total} ${unit} · ${pct}%`
    }, 1700)
  })
})()
