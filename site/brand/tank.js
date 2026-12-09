/* Codopus · the tank. One small script and plain SVG: no library, no network.
   A flat glass tank in which the creatures swim: one for each task. A creature is the mark, Tile, in its parts
   (the geometry below is written by build.py from ../brand-book/marks.py; it is never redrawn by hand).

   One animal at every size. A creature is the one drawing scaled: the head, the four arms, their width, the hooks and
   the eyes keep their proportions. An arm is its centre line drawn with the mark's round pen. It bends, curls and
   trails, and it never changes its length or its width.

   Size. Every task is the same size. Only the one that needs you is larger: it has come to the glass.

   How a creature moves
     working      swims by pulses: the arms open, close in one push, the body stretches a hair, then a long glide with
                  the arms streaming behind and settling. The head leans first into a turn, the arms follow late.
                  At the place it swam to it stops and works: the mark's own wave of the four arms, eyes lowered.
     waiting      comes to the glass (larger), amber, waves (the mark's own wave), and its eyes follow the pointer
     delivered    rises to the surface and floats there, its crown above the water, blue
     done         the mark's own cheer of four, green, then it sinks and settles on the floor
     stopped      grey, sinks to the floor, eyes shut, quite still
     failed       red, sinks askew, one eye taller, quite still
     interrupted  orange, hangs where it was, quite still
     idle         ink, rests on the floor, blinks, shifts an arm now and then
   The whole creature takes its state's colour, and the colour glides. The eyes are plain cut-outs.

   The tank: flat fills only. The surface moves slowly, the plants sway, a push leaves a few fine bubbles.
   Far plants are lighter and behind the creatures, near plants darker and in front. A state's colour is the only colour.

   Use:  <div data-tank data-count="5" data-states="working working waiting working working"></div>
         a button with data-tank-set="waiting" (and data-tank-for="ID" when there are several tanks) puts the chosen
         creature in that state; an element with data-tank-says="ID" is told which one is chosen and what it does.
         A creature is chosen by pressing it, or with the arrow keys when the tank has the focus.
   It stops drawing when it is off the screen or the tab is hidden, and it is a still picture under "reduce motion". */
(function () {
  var G = {"head":"M18 34C18 23.19 17.69 16.96 22.2 13.36C26.7 9.75 34.49 10 48 10C61.51 10 69.3 9.75 73.8 13.36C78.31 16.96 78 23.19 78 34C78 44.81 78.31 51.04 73.8 54.64C69.3 58.25 61.51 58 48 58C34.49 58 26.7 58.25 22.2 54.64C17.69 51.04 18 44.81 18 34Z","eyes":[[34,28,8,16,4],[54,28,8,16,4]],"o":[[24,50],[40,50],[56,50],[72,50]]}
  var MK = window.CodopusMark, SP = MK.specs[96]   // mark.js comes first: the arms' centre lines, the wave and the cheer are its own
  var NS = 'http://www.w3.org/2000/svg', PI = Math.PI
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var STATES = ['idle', 'working', 'waiting', 'delivered', 'done', 'stopped', 'failed', 'interrupted']
  var NAME = { idle: 'Idle', working: 'Working', waiting: 'Waiting', delivered: 'Delivered', done: 'Done', stopped: 'Stopped', failed: 'Failed', interrupted: 'Interrupted' }
  var COLOUR = { idle: 'var(--text-1)', working: 'var(--working)', waiting: 'var(--waiting)', delivered: 'var(--delivered)', done: 'var(--done)', stopped: 'var(--stopped)', failed: 'var(--failed)', interrupted: 'var(--interrupted)' }
  var PLACE = { waiting: 'glass', delivered: 'surface', idle: 'floor', done: 'floor', stopped: 'floor', failed: 'floor' }
  var SAYS = {
    idle: 'Nothing to do. It rests on the floor in ink, and blinks.',
    working: 'It swims: a push, a long glide, a turn. Where it arrives, it stops and works.',
    waiting: 'It needs you. It comes to the glass, turns amber, waves, and its eyes follow you.',
    delivered: 'A result is ready to read. It rises to the surface and floats there, in blue.',
    done: 'Finished. It cheers four times in green, then settles on the floor.',
    stopped: 'You stopped it. It sinks to the floor in grey, eyes shut.',
    failed: 'It failed. It sinks askew in red, one eye taller.',
    interrupted: 'It was cut off. It hangs where it was, in orange, quite still.'
  }
  var el = function (name, attrs, parent) { var n = document.createElementNS(NS, name); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n }
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v }
  var ease = function (cur, to, rate, dt) { return cur + (to - cur) * (1 - Math.exp(-rate * dt)) }
  var inout = MK.inout, hump = MK.hump
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }
  var fx = function (v) { return (Math.round(v * 100) / 100).toString() }
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString() }
  var seeded = function (a) { return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  /* Comes to rest on `to` with no jolt at either end: p[k] is the value, p[vk] its speed, tc about the time it takes. */
  var glide = function (p, k, vk, to, tc, dt) {
    var w = 2 / tc, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), ch = p[k] - to, tmp = (p[vk] + w * ch) * dt
    p[vk] = (p[vk] - w * tmp) * e; p[k] = to + (ch + tmp) * e
  }
  var uid = 0

  /* The four arms as the mark keeps them: a centre line. Outer arms hang straight and end in the hook; raised, they are the mark's raised arm. */
  var ARMS = SP.arms.map(function (a, i) {
    var outer = !!a.hang, th = outer ? a.hang[2] * PI / 180 : 0
    return { x: a.x, top: a.top, outer: outer, side: i < 2 ? -1 : 1, s0: outer ? a.hang[0] : 0, r: outer ? a.hang[1] : 1, th: th,
             lenA: outer ? a.hang[0] + a.hang[1] * th : a.end - a.top, up: a.up, lenB: outer ? a.up[0] + PI * a.up[1] + a.up[2] : 0, n: outer ? 26 : 14 }
  })
  var OUT = [-1, -0.4, 0.4, 1]                                    // how far each arm opens when the four spread
  var FEET = [[-8, 52], [8, 52], [-34, 44], [34, 44]]               // the lowest points of the drawing, from the head's centre
  var SPOTS = [[0.22, 0.34], [0.78, 0.3], [0.5, 0.6], [0.35, 0.74], [0.67, 0.7]]   // where each starts, and stays under "reduce motion"
  var LEAN = [0.13, -0.16, 0.08, -0.1, 0.14]
  var CX = 48, CY = 34                                              // the head's centre: a creature turns and grows about it

  function Creature(tank, i) {
    var id = 'tk-eyes-' + (++uid)
    this.tank = tank; this.i = i
    this.g = el('g', { 'class': 'tk-oc' }, tank.layer); this.g.__c = this
    el('rect', { 'class': 'tk-hit', x: 6, y: 2, width: 84, height: 90 }, this.g)
    // The eyes are cut out of the whole creature, not only the head, so an arm never shows inside an eye.
    var mask = el('mask', { id: id, maskUnits: 'userSpaceOnUse', x: -48, y: -48, width: 192, height: 192 }, this.g)
    el('rect', { x: -48, y: -48, width: 192, height: 192, fill: '#fff' }, mask)
    this.eyesG = el('g', {}, mask)
    this.eyes = G.eyes.map(function (e) { return el('rect', { x: e[0], y: e[1], width: e[2], height: e[3], rx: e[4], fill: '#000' }, this.eyesG) }, this)
    this.body = el('g', { mask: 'url(#' + id + ')' }, this.g)
    this.arms = ARMS.map(function () { return el('path', { 'class': 'tk-a' }, this.body) }, this)
    el('path', { 'class': 'tk-f', d: G.head }, this.body)
    this.cfp = [[91.75, 1.75], [4.75, 6.75], [-1.25, 41.75], [97.75, 45.75]]
    this.cf = this.cfp.map(function () { return el('rect', { 'class': 'tk-f', x: -1.75, y: -1.75, width: 3.5, height: 3.5, opacity: 0 }, this.g) }, this)
    this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.h = 0; this.hv = 0; this._h = 0; this.gy = 0
    this.scale = 1; this.scaleV = 0; this.sq = 0
    this.A = [0, 0, 0, 0]; this.B = [0, 0, 0, 0]; this.lift = [0, 0, 0, 0]; this.curl = 1; this.lifeA = 1; this.tendA = 0
    this.raise = [0, 0]; this.swing = 0; this.up = 0
    this.ex = 0; this.ey = 0; this.shut = 0; this.tall = 0; this.hurt = 0
    this.t = tank.rnd() * 20; this.since = 9; this.blink = 1.5 + tank.rnd() * 4
    this.per = 1.7 + (i % 5) * 0.1 + tank.rnd() * 0.15; this.ph = 0; this.go = true; this.aim = null; this.tend = 0; this.age = 0
    this.wt = -1; this.nextWave = 1; this.fid = 3 + tank.rnd() * 4; this.fidT = -1; this.fidI = 0
    this.mode = null; this.kind = null; this.slotX = null; this.d = []
  }
  Creature.prototype.setMode = function (m) {
    var T = this.tank
    if (m === this.mode) return
    this.mode = m; this.since = 0
    this.g.style.color = COLOUR[m]
    var kind = PLACE[m] || null
    if (kind !== this.kind) { this.kind = kind; this.slotX = kind ? T.slot(this, kind) : null }
    var home = kind === 'glass' ? T.front : T.layer
    if (this.g.parentNode !== home) home.appendChild(this.g)
    if (m === 'working') { this.tend = 0; this.ph = 0; this.aim = null; this.pick() }
    if (m === 'waiting') { this.wt = -1; this.nextWave = 0.25 }
    if (m === 'idle') { this.fid = 2.5 + T.rnd() * 3; this.fidT = -1 }
  }
  /* The next place to swim to: clear of the others, and about three body lengths away. */
  Creature.prototype.pick = function () {
    var T = this.tank, s = T.sz, lo = s * 0.72, hi = T.W - s * 0.72, top = T.wy + s * 0.62, bot = Math.max(top + 4, T.fy - s * 0.84), best = null, bs = -1e9
    for (var n = 0; n < 14; n++) {
      var x = lo + T.rnd() * Math.max(1, hi - lo), y = top + T.rnd() * (bot - top), sc = 1e9
      for (var j = 0; j < T.cs.length; j++) {
        var o = T.cs[j]; if (o === this) continue
        var ox = o.mode === 'working' && o.tx != null ? o.tx : o.kind ? o.slotX : o.x, oy = o.mode === 'working' && o.ty != null ? o.ty : o.kind ? o.gy : o.y
        sc = Math.min(sc, Math.sqrt((x - ox) * (x - ox) + (y - oy) * (y - oy)) - 0.6 * s * (o.mode === 'waiting' ? T.near : 1))
      }
      sc = Math.min(sc, 2 * s) - Math.abs(Math.sqrt((x - this.x) * (x - this.x) + (y - this.y) * (y - this.y)) / s - 3.2) * 0.22 * s
      if (sc > bs) { bs = sc; best = [x, y] }
    }
    this.tx = best[0]; this.ty = best[1]; this.age = 0
  }
  /* How far it lies inside the others' room: one that hangs or works in place drifts out of the way by this, slowly. */
  Creature.prototype.crowd = function (all) {
    var T = this.tank, s = T.sz, px = 0, py = 0
    for (var j = 0; j < T.cs.length; j++) {
      var o = T.cs[j]; if (o === this || (o.mode === 'working' && o.tend <= 0)) continue
      var ax = this.x - o.x, ay = this.y - o.y, d = Math.sqrt(ax * ax + ay * ay) || 1, R = 0.62 * s * (this.scale + o.scale)
      if (d < R && (all || o.kind || o.i < this.i)) { px += ax / d * (R - d); py += ay / d * (R - d) }
    }
    return [px, py]
  }
  /* Is the place it swims to now another's? */
  Creature.prototype.taken = function () {
    var T = this.tank, s = T.sz
    for (var j = 0; j < T.cs.length; j++) {
      var o = T.cs[j]; if (o === this || o.mode === 'working') continue
      var ox = o.kind ? o.slotX : o.x, oy = o.kind ? o.gy : o.y, R = 0.7 * s * (1 + (o.mode === 'waiting' ? T.near : 1))
      if ((this.tx - ox) * (this.tx - ox) + (this.ty - oy) * (this.ty - oy) < R * R) return true
    }
    return false
  }
  /* A turn of the push away from one that is in the way ahead. */
  Creature.prototype.round = function (dx, dy) {
    var T = this.tank, s = T.sz, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, turn = 0
    for (var j = 0; j < T.cs.length; j++) {
      var o = T.cs[j]; if (o === this) continue
      var ax = o.x - this.x, ay = o.y - this.y, along = ax * ux + ay * uy, side = ax * uy - ay * ux, R = 0.8 * s * (1 + o.scale)
      if (along > 0 && along < Math.min(L, 2.6 * s) + R * 0.5 && Math.abs(side) < R) turn += (side >= 0 ? 1 : -1) * (1 - Math.abs(side) / R) * 0.9
    }
    return clamp(turn, -0.9, 0.9)
  }
  Creature.prototype.floorY = function (x, lean) {
    var low = 0, sn = Math.sin(lean), cs = Math.cos(lean)
    for (var i = 0; i < 4; i++) low = Math.max(low, FEET[i][0] * sn + FEET[i][1] * cs)
    return this.tank.floorAt(x) - low * this.tank.sz / 96
  }
  Creature.prototype.step = function (dt) {
    var T = this.tank, s = T.sz, m = this.mode, i, q
    this.t += dt; this.since += dt
    var splay = 0, curl = 1, life = 1, wantH = 0, eyeX = 0, eyeY = 0, wantScale = 1, sq = 0, tend = 0, free = false
    var gx = this.x, gy = this.y, tc = 0.8, ch = 0, wv = null, blinks = true
    if (m === 'working' && this.tend <= 0) {
      // swimming: open, push, glide
      var dx = this.tx - this.x, dy = this.ty - this.y, dist = Math.sqrt(dx * dx + dy * dy)
      this.age += dt
      if (dist < 0.42 * s) this.tend = 1.8 + T.rnd() * 1.8
      else if (this.age > 16) this.pick()
      var ang = Math.atan2(dx, -(dy - 0.6 * s)), down = Math.abs(ang) > 1.7   // it sinks a little in each glide, so it aims a little high
      var p0 = this.ph; this.ph += dt / this.per
      if (this.ph >= 1 || this.aim == null) {
        if (this.ph >= 1) this.ph -= 1
        if (this.taken()) { this.pick(); dx = this.tx - this.x; dy = this.ty - this.y; ang = Math.atan2(dx, -(dy - 0.6 * s)); down = Math.abs(ang) > 1.7 }
        p0 = -1; this.go = !down; this.aim = clamp(ang + this.round(dx, dy), -1.12, 1.12)
      }
      var p = this.ph
      if (this.go) {
        if (p < 0.2) { q = inout(p / 0.2); splay = 0.46 * q; curl = 1 + 0.12 * q; sq = -0.02 * q }
        else if (p < 0.34) {
          q = (p - 0.2) / 0.14; splay = 0.46 - 0.62 * inout(q); curl = 1.12 - 0.5 * inout(q); sq = -0.02 + 0.05 * inout(q)
          var F = 2.6 / (0.637 * 0.14 * this.per) * Math.sin(PI * q) * s
          this.vx += Math.sin(this.aim) * F * dt; this.vy -= Math.cos(this.aim) * F * dt
        } else { q = (p - 0.34) / 0.66; splay = -0.16 * (1 - inout(Math.min(1, q / 0.55))); curl = 0.62 + 0.38 * inout(Math.min(1, q / 0.7)); sq = 0.03 * (1 - inout(Math.min(1, q / 0.3))) }
        if (p0 < 0.25 && p >= 0.25) T.puff(this)
        wantH = this.aim * (0.1 + 0.2 * (p < 0.2 ? inout(p / 0.2) : p < 0.34 ? 1 : 1 - inout((p - 0.34) / 0.66)))
      } else { splay = 0.1; wantH = clamp(dx / (4 * s), -0.14, 0.14); this.vx += clamp(dx / s, -1, 1) * 0.5 * s * dt }
      this.vy += (this.go ? 0.4 : 0.55) * s * dt
      free = true; this.gy = this.y
    } else if (m === 'working') {
      // at work, in place: the mark's own wave of the four arms
      this.tend -= dt; tend = 1; life = 0.4; eyeY = 2.2
      var cw = this.crowd(); this.tx += cw[0] * dt; this.ty += cw[1] * dt
      gx = this.tx; gy = this.ty + Math.sin(this.t * 1.5) * 0.035 * s; tc = 0.7
      if (this.tend <= 0) { this.pick(); this.ph = 0; this.aim = null }
    } else if (m === 'waiting') {
      wantScale = T.near; gx = this.slotX; gy = T.wy + (T.fy - T.wy) * 0.5 + Math.sin(this.t * 1.1) * 0.03 * s; tc = 0.9; life = 0.8
      if (T.inside) { eyeX = clamp((T.px - this.x) / (T.W * 0.5) * 3.4, -2.8, 2.8); eyeY = clamp((T.py - (this.y - 0.06 * s * T.near)) / (T.H * 0.5) * 2.8, -2.6, 1.6) } else eyeY = -1.2
      var there = Math.abs(this.scale - T.near) < 0.05 * T.near && Math.abs(this.x - gx) + Math.abs(this.y - gy) < 0.25 * s
      if (this.wt >= 0) { this.wt += dt; if (this.wt > 1.8) { this.wt = -1; this.nextWave = 6 + T.rnd() * 3 } }
      else if (there) { this.nextWave -= dt; if (this.nextWave <= 0) this.wt = 0 }
      if (this.wt >= 0) wv = MK.wave(this.wt)
    } else if (m === 'delivered') {
      gx = this.slotX; gy = T.surf(this.x) + 14 * s / 96; tc = 1; life = 0.5; splay = 0.05; eyeY = -1.2
    } else if (m === 'interrupted') {
      var cr = this.crowd(), pushed = cr[0] || cr[1]
      gx = this.x + cr[0]; gy = this.y + cr[1]; tc = pushed ? 1.2 : 0.35; life = 0; blinks = false
    } else if (m === 'done' && this.since < 2) {
      var cd = this.crowd()
      ch = MK.cheer(this.since, 0.5, 4); gx = this.x + cd[0]; gy = this.y + cd[1]; tc = cd[0] || cd[1] ? 1.2 : 0.4; life = 0.6; eyeY = -2 * ch
    } else {   // idle, stopped, failed, done: on the floor
      var lean = m === 'failed' ? -0.24 : 0
      gx = this.slotX; gy = this.floorY(gx, lean); tc = m === 'failed' ? 0.8 : 1.05
      var down2 = clamp((gy - this.y) / s, 0, 1)
      if (m === 'failed') { wantH = lean + 0.09 * Math.sin(this.since * 5.2) * Math.exp(-this.since * 1.1); life = 0; splay = -0.04; blinks = false }
      else if (m === 'stopped') { life = 0; curl = 1.06; blinks = false }
      else if (m === 'idle') {
        life = 0.55; eyeY = 0.6; sq = 0.006 * Math.sin(this.t * 1.2) * (1 - down2)
        if (this.fidT < 0) { this.fid -= dt; if (this.fid <= 0 && down2 < 0.05) { this.fidT = 0; this.fidI = Math.floor(T.rnd() * 4) } }
        else { this.fidT += dt; if (this.fidT > 2) { this.fidT = -1; this.fid = 4 + T.rnd() * 5 } }
      } else { life = 0.45; eyeY = -0.6 }
    }
    if (free) {
      // clear of the others, softly, and of the glass, the surface and the floor
      for (i = 0; i < T.cs.length; i++) {
        var o = T.cs[i]; if (o === this) continue
        var ax = this.x - o.x, ay = this.y - o.y, d = Math.sqrt(ax * ax + ay * ay) || 1, R = 0.66 * s * (1 + o.scale)
        if (d < R) { var push = (1 - d / R) * 30 * s * dt; this.vx += ax / d * push; this.vy += ay / d * push }
      }
      var lo = 0.62 * s, top = T.wy + 0.44 * s, bot = this.floorY(this.x, 0) - 0.12 * s
      if (this.x < lo) this.vx += (lo - this.x) / s * 8 * s * dt
      if (this.x > T.W - lo) this.vx -= (this.x - T.W + lo) / s * 8 * s * dt
      if (this.y < top) this.vy += (top - this.y) / s * 8 * s * dt
      if (this.y > bot) this.vy -= (this.y - bot) / s * 8 * s * dt
      var drag = Math.exp(-1.5 * dt); this.vx *= drag; this.vy *= drag
      this.x += this.vx * dt; this.y += this.vy * dt
    } else {
      this.gy = gy
      if (this.kind && Math.abs(gx - this.x) + Math.abs(gy - this.y) > 0.5 * s) { var by = this.crowd(true); gx += by[0] * 2; gy += by[1] * 2 }   // on its way it goes round the others
      glide(this, 'x', 'vx', gx, tc, dt); glide(this, 'y', 'vy', gy, tc, dt)
    }
    glide(this, 'scale', 'scaleV', wantScale, 0.75, dt)
    this.h = ease(this.h, wantH, 4.5, dt)
    this.hv = ease(this.hv, (this.h - this._h) / Math.max(dt, 0.001), 8, dt); this._h = this.h
    // the water on the arms: they trail behind a movement, stream behind a push, open against a fall, and follow a turn late
    var S = s * this.scale, cs = Math.cos(this.h), sn = Math.sin(this.h)
    var vl = (this.vx * cs + this.vy * sn) / S, va = (this.vx * sn - this.vy * cs) / S
    var trail = -clamp(vl * 0.42, -0.5, 0.5) - clamp(this.hv * 0.25, -0.2, 0.2)
    if (va > 0) { splay -= 0.1 * Math.min(1, va); curl *= 1 - 0.3 * Math.min(1, va / 1.4) } else splay += 0.3 * Math.min(1, -va / 0.5)
    this.lifeA = ease(this.lifeA, life, 3, dt)
    var fid = this.fidT >= 0 && m === 'idle' ? hump(this.fidT / 2) : 0
    for (i = 0; i < 4; i++) {
      var tg = trail + OUT[i] * splay + this.lifeA * (0.045 * Math.sin(this.t * 0.9 + i * 2.1) + 0.03 * Math.sin(this.t * 0.53 + i * 4.4)) + (i === this.fidI ? fid * 0.32 * (OUT[i] < 0 ? -1 : 1) : 0)
      this.A[i] = ease(this.A[i], tg, 9 - (ARMS[i].outer ? 1.5 : 0), dt)
      this.B[i] = ease(this.B[i], tg * 1.6 + (i === this.fidI ? fid * 0.5 * (OUT[i] < 0 ? -1 : 1) : 0), 4.2 - (ARMS[i].outer ? 0.7 : 0) - i * 0.12, dt)
    }
    this.curl = ease(this.curl, curl, 7, dt)
    this.sq = ease(this.sq, sq, 12, dt)
    this.tendA = ease(this.tendA, tend, 4, dt)
    for (i = 0; i < 4; i++) { var c = hump(this.t / 1.0 - i / 4); this.lift[i] = this.tendA * c * c * 6 }
    this.raise[0] = ease(this.raise[0], ch, 30, dt); this.raise[1] = ease(this.raise[1], Math.max(ch, wv ? wv.raise : 0), 30, dt)
    this.swing = ease(this.swing, wv ? wv.swing : 0, 30, dt); this.up = ease(this.up, ch, 30, dt)
    if (free) { eyeX = clamp(vl * 1.7, -2.4, 2.4); eyeY = clamp(-va, -1.6, 0.6) + 0.4 }
    this.ex = ease(this.ex, eyeX, 6, dt); this.ey = ease(this.ey, eyeY, 6, dt)
    if (blinks) { this.blink -= dt; if (this.blink < -0.26) this.blink = 2.5 + T.rnd() * 4.5 } else if (this.blink < 0) this.blink -= dt
    this.shut = ease(this.shut, m === 'stopped' ? 1 : 0, 7, dt)
    this.tall = ease(this.tall, m === 'waiting' ? 1 : 0, 6, dt); this.hurt = ease(this.hurt, m === 'failed' ? 1 : 0, 6, dt)
  }
  /* Where its state brings it, at once: the first picture, and every picture under "reduce motion". */
  Creature.prototype.settle = function () {
    var T = this.tank, s = T.sz, m = this.mode, i = this.i % 5, j
    this.vx = this.vy = this.scaleV = this.hv = 0; this.scale = m === 'waiting' ? T.near : 1; this.h = 0
    this.A = [0, 0, 0, 0]; this.B = [0, 0, 0, 0]; this.lift = [0, 0, 0, 0]; this.curl = 1; this.sq = 0; this.tendA = 0
    this.raise = [0, 0]; this.swing = 0; this.up = 0; this.since = 9; this.wt = -1; this.nextWave = 1.2; this.blink = 1.5 + T.rnd() * 4; this.fidT = -1
    this.ex = 0; this.ey = m === 'waiting' ? -1.2 : m === 'delivered' ? -1.2 : 0
    this.shut = m === 'stopped' ? 1 : 0; this.tall = m === 'waiting' ? 1 : 0; this.hurt = m === 'failed' ? 1 : 0
    if (m === 'working' || m === 'interrupted') {
      this.x = T.W * SPOTS[i][0]; this.y = T.wy + (T.fy - T.wy) * SPOTS[i][1]; this.h = LEAN[i]; this.curl = 0.8
      for (j = 0; j < 4; j++) { this.A[j] = -LEAN[i] * 1.1 - OUT[j] * 0.07; this.B[j] = this.A[j] * 1.6 }
      this.ex = LEAN[i] * 9; this.ey = -0.4; this.tend = 0; this.ph = (0.35 + i * 0.37) % 1; this.aim = null
      if (m === 'working') { this.pick(); this.aim = LEAN[i] * 4; this.go = true }
    } else if (m === 'waiting') { this.x = this.slotX; this.y = T.wy + (T.fy - T.wy) * 0.5 }
    else if (m === 'delivered') { this.x = this.slotX; this.y = T.surf(this.x) + 14 * s / 96 }
    else { this.h = m === 'failed' ? -0.24 : 0; this.x = this.slotX; this.y = this.floorY(this.x, this.h) }
    this._h = this.h; this.gy = this.y
  }
  /* One arm's centre line. At rest it is the mark's own; the bends are added along its length, never to its length. */
  Creature.prototype.arm = function (i) {
    var a = ARMS[i], r = a.outer ? this.raise[i === 0 ? 0 : 1] : 0, sw = i === 3 ? this.swing : 0
    var len = a.lenA + (a.lenB - a.lenA) * r, N = a.n, ds = len / N, A = this.A[i], B = this.B[i], cu = this.curl, keep = 1 - 0.85 * r
    var x = a.x, y = a.top - this.lift[i], d = 'M' + fx(x) + ' ' + fx(y), la = this.lifeA * 0.06, ph = this.t * 1.7 + i * 1.9
    for (var j = 0; j < N; j++) {
      var u = (j + 0.5) / N, phi = 0
      if (a.outer) {
        var sA = u * a.lenA, sB = u * a.lenB
        var tA = sA < a.s0 ? 0 : Math.min(a.th * cu, (sA - a.s0) / a.r * cu), tB = sB < a.up[0] ? 0 : Math.min(PI, (sB - a.up[0]) / a.up[1])
        phi = a.side * (tA + (tB - tA) * r + sw * u * u * (3 - 2 * u))
      }
      var wr = smooth((u * len - 6) / 16)
      phi += (A * wr + (B - A) * u * u + la * Math.sin(ph - u * 3.2) * u * wr) * keep
      x += ds * Math.sin(phi); y += ds * Math.cos(phi)
      d += 'L' + fx(x) + ' ' + fx(y)
    }
    return d
  }
  Creature.prototype.draw = function () {
    var T = this.tank, k = T.sz / 96 * this.scale, m = this.mode, i, d
    d = 'translate(' + fx(this.x) + ' ' + fx(this.y - 5 * this.up * k) + ') rotate(' + fx(this.h * 180 / PI) + ') scale(' + (k * (1 - this.sq * 0.6)).toFixed(4) + ' ' + (k * (1 + this.sq)).toFixed(4) + ') translate(' + (-CX) + ' ' + (-CY) + ')'
    if (this.d.g !== d) { this.d.g = d; this.g.setAttribute('transform', d) }
    for (i = 0; i < 4; i++) { d = this.arm(i); if (this.d[i] !== d) { this.d[i] = d; this.arms[i].setAttribute('d', d) } }
    var sp = this.up > 0.004 && T.sz * this.scale >= 56 ? this.up : 0
    if (this.d.sp !== sp) {
      this.d.sp = sp
      for (i = 0; i < 4; i++) {
        this.cf[i].setAttribute('opacity', fx(sp))
        this.cf[i].setAttribute('transform', 'translate(' + this.cfp[i][0] + ' ' + fx(this.cfp[i][1] - 3 * sp) + ') scale(' + fx(0.2 + 0.8 * sp) + ')')
      }
    }
    // the eyes close and open with easing: a blink, or shut for good when stopped
    var bl = this.blink < 0 ? Math.pow(Math.sin(PI * Math.min(1, -this.blink / 0.26)), 2) : 0
    var closed = Math.max(this.shut, bl), tall = 1 + 0.15 * this.tall
    d = fx(this.ex) + ' ' + fx(this.ey) + ' ' + fx(closed) + ' ' + fx(tall) + ' ' + fx(this.hurt)
    if (this.d.e === d) return
    this.d.e = d
    this.eyesG.setAttribute('transform', 'translate(' + fx(this.ex) + ' ' + fx(this.ey) + ')')
    for (i = 0; i < 2; i++) {
      var e = G.eyes[i], sy = (i === 1 ? 1 + 0.25 * this.hurt : 1) * tall * (1 - 0.86 * closed), hh = e[3] * sy
      this.eyes[i].setAttribute('height', fx(hh)); this.eyes[i].setAttribute('y', fx(e[1] + (e[3] - hh) / 2 - (i === 1 ? e[3] * 0.125 * this.hurt : 0)))
      this.eyes[i].setAttribute('rx', fx(Math.min(e[4], hh / 2)))
    }
  }

  function Tank(root) {
    var self = this, i
    this.root = root; this.count = clamp(+root.getAttribute('data-count') || 3, 1, 5)
    this.rnd = seeded(+root.getAttribute('data-seed') || 11)
    root.classList.add('tk')
    if (!root.hasAttribute('tabindex')) root.setAttribute('tabindex', '0')
    root.setAttribute('role', 'group')
    this.svg = el('svg', { 'class': 'tk-svg', 'aria-hidden': 'true' }, root)
    this.water = el('path', { 'class': 'tk-water' }, this.svg)
    this.far = el('g', { 'class': 'tk-far' }, this.svg)
    this.line = el('path', { 'class': 'tk-line' }, this.svg)
    this.bub = el('g', { 'class': 'tk-bubbles' }, this.svg)
    this.layer = el('g', {}, this.svg)
    this.nearG = el('g', { 'class': 'tk-near' }, this.svg)
    this.sand = el('path', { 'class': 'tk-sand' }, this.svg)
    this.front = el('g', {}, this.svg)
    this.pin = el('path', { 'class': 'tk-pin' }, this.svg)
    this.bubbles = []; this.px = 0; this.py = 0; this.inside = false; this.t = 0; this.plants = []
    for (i = 0; i < 24; i++) this.bubbles.push({ n: el('circle', { r: 2, visibility: 'hidden' }, this.bub), life: 0, x: 0, y: 0, r: 2, v: 0, w: 0, age: 0 })
    var at = function (e) { var r = root.getBoundingClientRect(); self.px = e.clientX - r.left; self.py = e.clientY - r.top; self.inside = true }
    root.addEventListener('pointermove', at)
    root.addEventListener('pointerdown', at)
    root.addEventListener('pointerenter', function (e) { at(e); self.cs.forEach(function (c) { if (c.mode === 'waiting' && c.wt < 0 && c.nextWave < 5) c.nextWave = 0 }) })
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') self.inside = false })
    root.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('.tk-oc'); if (g && g.__c) self.choose(g.__c.i) })
    root.addEventListener('keydown', function (e) {
      var by = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
      if (by) { e.preventDefault(); self.choose((self.chosen + by + self.cs.length) % self.cs.length) }
    })
    this.measure(true)
    this.cs = []
    for (i = 0; i < this.count; i++) this.cs.push(new Creature(this, i))
    var all = root.getAttribute('data-state') || 'working', each = (root.getAttribute('data-states') || '').split(/\s+/)
    this.cs.forEach(function (c, n) { c.setMode(STATES.indexOf(each[n]) >= 0 ? each[n] : STATES.indexOf(all) >= 0 ? all : 'working') })
    this.cs.forEach(function (c) { c.settle() })
    this.chosen = -1; this.pinX = null
    var first = root.hasAttribute('data-chosen') ? +root.getAttribute('data-chosen') : -1; if (!(first >= 0 && first < this.count)) { first = 0; this.cs.forEach(function (c, n) { if (!first && c.mode === 'waiting') first = n }) }
    this.choose(first)
    this.on = false; this.held = false; this.last = 0; this.ms = 0
    this.tick = function (now) {
      if (!self.on) return
      var dt = Math.min(0.05, (now - self.last) / 1000 || 0.016), t0 = performance.now(); self.last = now
      self.step(dt); self.draw()
      self.ms += (performance.now() - t0 - self.ms) * 0.05
      self.raf = requestAnimationFrame(self.tick)
    }
    if ('ResizeObserver' in window) new ResizeObserver(function () { self.measure(false) }).observe(root)
    this.draw()
    if (calm) return
    if (!('IntersectionObserver' in window)) { this.seen = true; this.play(true); return }
    new IntersectionObserver(function (es) { self.seen = es[0].isIntersecting; self.play(self.seen && !document.hidden) }, { threshold: 0.02 }).observe(root)
    document.addEventListener('visibilitychange', function () { self.play(self.seen && !document.hidden) })
  }
  Tank.prototype.play = function (yes) {
    yes = !!yes && !this.held && !calm
    if (yes === this.on) return
    this.on = yes
    if (yes) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick) } else cancelAnimationFrame(this.raf)
  }
  /* For a picture of one moment: hold() stops the clock, run(seconds) moves it on by hand. */
  Tank.prototype.hold = function () { this.held = true; this.play(false) }
  Tank.prototype.run = function (sec) { for (var n = Math.round(sec * 60); n > 0; n--) this.step(1 / 60); this.draw() }
  Tank.prototype.surf = function (x) { return this.wy + this.wa * (0.6 * Math.sin(x * this.wk + this.t * 0.55) + 0.4 * Math.sin(x * this.wk * 2.3 - this.t * 0.8 + 1.3)) }
  Tank.prototype.floorAt = function (x) { var u = x / this.W * 2 * PI; return this.fy + this.fa * (0.6 * Math.sin(u * 1.3 + 0.7) + 0.4 * Math.sin(u * 2.9 + 2)) }
  Tank.prototype.measure = function (first) {
    var r = this.root.getBoundingClientRect(), W = Math.max(120, r.width), H = Math.max(80, r.height), ow = this.W || W, oh = this.H || H, self = this, x
    if (!first && W === this.W && H === this.H) return
    this.W = W; this.H = H
    this.sz = +this.root.getAttribute('data-size') || clamp(Math.min(W * 0.14, H * 0.21), 34, 132)
    this.near = +this.root.getAttribute('data-near') || 1.6
    this.wy = Math.round(Math.max(16, H * 0.1)); this.fy = Math.round(H - Math.max(14, H * 0.085))
    this.wa = clamp(H * 0.006, 1, 3.2); this.wk = 2 * PI / clamp(W * 0.45, 200, 620); this.fa = H * 0.011
    var D = this.fy - this.wy, s = this.sz, fy = this.fy, PD = Math.min(D, W * 0.42)   // the plants keep to a wide tank's measure in a narrow one
    this.svg.setAttribute('viewBox', '0 0 ' + f1(W) + ' ' + f1(H))
    // the floor: sand in front; behind it a far rise and a few stones, all flat
    var d = 'M0 ' + f1(this.floorAt(0)); for (x = 8; x < W + 8; x += 8) d += 'L' + f1(Math.min(x, W)) + ' ' + f1(this.floorAt(Math.min(x, W)))
    this.sand.setAttribute('d', d + 'V' + f1(H) + 'H0Z')
    var rise = 'M0 ' + f1(H); for (x = 0; x < W + 8; x += 8) { var u = Math.min(x, W) / W; rise += 'L' + f1(u * W) + ' ' + f1(fy - D * (0.035 + 0.05 * Math.pow(Math.sin(u * PI * 1.15 + 0.5), 2) + 0.03 * Math.pow(Math.sin(u * PI * 2.7 + 2.2), 2))) }
    var stone = function (u, w) { var px = u * W, py = self.floorAt(px) + 3, h = w * 0.5; return '<path class="tk-stone" d="M' + f1(px - w / 2) + ' ' + f1(py) + 'C' + f1(px - w / 2) + ' ' + f1(py - h * 1.3) + ' ' + f1(px + w / 2) + ' ' + f1(py - h * 1.3) + ' ' + f1(px + w / 2) + ' ' + f1(py) + 'Z"/>' }
    this.far.innerHTML = '<path class="tk-rise" d="' + rise + 'V' + f1(H) + 'Z"/>' + stone(0.3, PD * 0.2) + stone(0.352, PD * 0.1) + stone(0.86, PD * 0.14)
    // the plants: blades that stand on the floor and sway. Far ones are lighter and behind, near ones darker and in front.
    this.plants.forEach(function (p) { p.n.parentNode.removeChild(p.n) }); this.plants = []
    var w0 = clamp(PD * 0.03, 4, 12)
    var clump = function (parent, u, lens, turn) {
      lens.forEach(function (L, j) {
        var o = j - (lens.length - 1) / 2, px = u * W + o * w0 * 3.6
        self.plants.push({ n: el('path', {}, parent), x: px, y: self.floorAt(px) + 4, L: L * PD, w: w0 * 2.1 + L * PD * 0.075, lean: o * 0.07, bend: (j % 2 ? -0.3 : 0.34) * turn + o * 0.1, ph: u * 9 + j * 1.3, amp: 0.07 + 0.03 * (j % 3), sp: 0.62 + 0.09 * (j % 3) })
      })
    }
    clump(this.far, 0.2, [0.22, 0.36], 1); clump(this.far, 0.745, [0.34, 0.5, 0.2], -1)
    clump(this.nearG, 0.052, [0.46, 0.72, 0.3], 1); clump(this.nearG, 0.948, [0.26, 0.44], -1)
    this.fl = 0.052 * W + w0 * 6 + s * 0.55; this.fr = 0.948 * W - w0 * 4 - s * 0.55
    if (this.fr < this.fl) { this.fl = s * 0.6; this.fr = W - s * 0.6 }
    if (first) { this.px = W / 2; this.py = H * 0.45; return }
    this.cs.forEach(function (c) { c.x *= W / ow; c.y *= H / oh; if (c.tx != null) { c.tx *= W / ow; c.ty *= H / oh } })
    this.cs.forEach(function (c) { if (c.kind) c.slotX = null }); this.cs.forEach(function (c) { if (c.kind) c.slotX = self.slot(c, c.kind) })
    if (calm || !this.on) { this.cs.forEach(function (c) { c.settle() }); this.pinX = null; this.draw() }
  }
  /* A place of its own at the glass, at the surface or on the floor: the nearest one that is free. */
  Tank.prototype.slot = function (c, kind) {
    var s = this.sz, W = this.W, gap = kind === 'glass' ? s * this.near * 1.12 : s * 1.2
    var lo = kind === 'floor' ? this.fl : kind === 'glass' ? s * this.near * 0.6 : s * 0.7, hi = kind === 'floor' ? this.fr : W - lo
    var start = kind === 'glass' ? W * 0.5 : clamp(c.x || W * SPOTS[c.i % 5][0], lo, hi), cs = this.cs || []
    for (var n = 0; n < 400; n++) {
      for (var sg = -1; sg <= 1; sg += 2) {
        var x = start + sg * n * 0.1 * s, ok = x >= lo && x <= hi
        for (var j = 0; ok && j < cs.length; j++) if (cs[j] !== c && cs[j].kind === kind && cs[j].slotX != null && Math.abs(cs[j].slotX - x) < gap) ok = false
        if (ok) return x
      }
    }
    return start
  }
  Tank.prototype.puff = function (c) {
    var n = 2 + (this.rnd() < 0.5 ? 1 : 0), s = this.sz * c.scale
    for (var i = 0; i < this.bubbles.length && n; i++) {
      var b = this.bubbles[i]
      if (b.life <= 0) {
        b.life = 1; b.age = -n * 0.14; b.x = c.x + (n - 2 + this.rnd() * 0.6) * s * 0.17; b.y = c.y + s * (0.36 + this.rnd() * 0.12)
        b.r = (0.012 + this.rnd() * 0.02) * this.sz + 0.9; b.v = (0.3 + this.rnd() * 0.25) * this.sz + 10; b.span = 1.5 + this.rnd() * 0.9; b.w = this.rnd() * 6; n--
      }
    }
  }
  /* Choose a creature: the state buttons act on it. */
  Tank.prototype.choose = function (i) {
    if (i === this.chosen) return
    this.chosen = i; this.sync()
    if (calm || !this.on) { this.pinX = null; this.draw() }
  }
  /* Put the chosen creature in a state. */
  Tank.prototype.set = function (state) {
    if (STATES.indexOf(state) < 0) return
    var c = this.cs[this.chosen]
    c.setMode(state); this.sync()
    if (calm) { c.settle(); this.pinX = null; this.draw() }
  }
  Tank.prototype.sync = function () {
    var self = this, c = this.cs[this.chosen], state = c.mode, n = this.cs.length
    this.root.setAttribute('data-state', state)
    this.root.setAttribute('aria-label', 'The tank. ' + n + (n > 1 ? ' tasks. Task ' + (this.chosen + 1) + ' is chosen: ' : ' task: ') + NAME[state] + '. Arrow keys choose another.')
    document.querySelectorAll('[data-tank-says]').forEach(function (p) {
      var f = p.getAttribute('data-tank-says'); if (f && f !== self.root.id) return
      p.innerHTML = '<b><i style="background:' + COLOUR[state] + '"></i>' + (n > 1 ? 'Task ' + (self.chosen + 1) + ' of ' + n + ' · ' : '') + NAME[state] + '</b> ' + SAYS[state]
    })
    document.querySelectorAll('[data-tank-set]').forEach(function (b) {
      var f = b.getAttribute('data-tank-for'); if (f && f !== self.root.id) return
      b.setAttribute('aria-pressed', b.getAttribute('data-tank-set') === state)
    })
  }
  Tank.prototype.step = function (dt) {
    var i
    this.t += dt
    for (i = 0; i < this.cs.length; i++) this.cs[i].step(dt)
    for (i = 0; i < this.bubbles.length; i++) {
      var b = this.bubbles[i]
      if (b.life > 0) { b.age += dt; if (b.age > 0) { b.y -= b.v * dt; b.w += dt * 2.6 } if (b.age > b.span || b.y < this.surf(b.x) + b.r) b.life = 0 }
    }
  }
  Tank.prototype.draw = function () {
    var i, x, W = this.W, H = this.H, t = this.t
    // the surface: one slow line
    var d = 'M0 ' + f1(this.surf(0)), st = W / Math.ceil(W / 14)
    for (x = st; x < W + 1; x += st) d += 'L' + f1(x) + ' ' + f1(this.surf(x))
    this.line.setAttribute('d', d); this.water.setAttribute('d', d + 'V' + f1(H) + 'H0Z')
    // the plants: each blade leans, bends and sways from its foot; the sway runs up the blade
    for (i = 0; i < this.plants.length; i++) {
      var p = this.plants[i], N = 10, ds = p.L / N, px = p.x, py = p.y, L = '', R = '', hw = 0, nx = 1, ny = 0
      for (var j = 0; j <= N; j++) {
        var u = j / N, phi = p.lean + p.bend * u + (calm ? 0 : p.amp * (Math.sin(t * p.sp + p.ph - u * 1.8) + 0.4 * Math.sin(t * p.sp * 0.37 + p.ph * 2)) * u)
        var tt = 0.1 + 0.9 * u; hw = p.w / 2 * Math.pow(4 * tt * (1 - tt), 0.6); nx = Math.cos(phi); ny = Math.sin(phi)
        L += (j ? 'L' : 'M') + f1(px - nx * hw) + ' ' + f1(py - ny * hw); R = 'L' + f1(px + nx * hw) + ' ' + f1(py + ny * hw) + R
        px += ds * Math.sin(phi); py -= ds * Math.cos(phi)
      }
      p.n.setAttribute('d', L + R + 'Z')
    }
    for (i = 0; i < this.cs.length; i++) this.cs[i].draw()
    for (i = 0; i < this.bubbles.length; i++) {
      var b = this.bubbles[i], vis = b.life > 0 && b.age > 0
      if (b.vis !== vis) { b.vis = vis; b.n.setAttribute('visibility', vis ? 'visible' : 'hidden'); if (vis) b.n.setAttribute('r', f1(b.r)) }
      if (vis) {
        b.n.setAttribute('cx', f1(b.x + Math.sin(b.w) * b.r * 0.9)); b.n.setAttribute('cy', f1(b.y))
        b.n.setAttribute('opacity', fx(clamp(Math.min(b.age / 0.2, (b.span - b.age) / 0.7, (b.y - this.wy) / (this.sz * 0.3)), 0, 1)))
      }
    }
    // the mark over the chosen one
    var c = this.cs[this.chosen], show = this.cs.length > 1
    if (show) {
      var S = this.sz * c.scale, m = clamp(this.sz * 0.075, 4, 8), tx = c.x - Math.sin(c.h) * S * 0.25, ty = c.y - S * 0.25 * (1 + c.sq) - 5 * c.up * S / 96 - m * 1.9
      if (this.pinX == null || calm || !this.on) { this.pinX = tx; this.pinY = ty } else { this.pinX += (tx - this.pinX) * 0.22; this.pinY += (ty - this.pinY) * 0.22 }
      this.pin.setAttribute('d', 'M' + f1(-m) + ' ' + f1(-m * 1.05) + 'H' + f1(m) + 'L0 0Z')
      this.pin.setAttribute('transform', 'translate(' + fx(this.pinX) + ' ' + fx(Math.max(m * 1.6, this.pinY)) + ')')
    }
    this.pin.setAttribute('visibility', show ? 'visible' : 'hidden')
  }

  var tanks = []
  var mount = function () {
    document.querySelectorAll('[data-tank]').forEach(function (n) { if (!n.tank) { n.tank = new Tank(n); tanks.push(n.tank) } })
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tank-set]')
    if (!b) return
    var f = b.getAttribute('data-tank-for')
    tanks.forEach(function (t) { if (!f || t.root.id === f) t.set(b.getAttribute('data-tank-set')) })
  })
  window.CodopusTank = { mount: mount, tanks: tanks }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount()
})()
