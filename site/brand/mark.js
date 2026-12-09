/* Codopus · the mark alive. One small script: it draws Tile in its parts and moves it, smoothly.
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
