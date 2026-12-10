/* Codopus · Tile in three dimensions. One small script, no library: it draws the mark as a solid with WebGL.

   It is the same drawing, given depth, never another octopus. The geometry below is written by build.py from
   ../brand-book/marks.py, the very numbers mark.js draws from:
     the head   the flat mark's outline, as the widest section of a soft cushion. Every section in front of it and
                behind it is that outline, smaller, so the silhouette seen from the front is the flat head exactly.
     the eyes   two plain cut-outs on the front: the page shows through them, as it does in the flat mark.
     the arms   each a round tube of the pen's width along its own centre line, with a round end. Eight of them: the
                flat mark's four in front and the same four behind. A hooked arm leans its hook away from the middle
                in depth, sheared so that from the front its centre line is still the flat one.
   Seen straight from the front (turn 0, tilt 0) it is the flat mark.

   Matte and flat: one fill colour, one light and ambient, a soft shadow on the floor. No gloss, no outline.
   The colour is the state's, read from the page's tokens (idle is the text colour), on the whole creature. It follows
   the theme, and a change of colour glides.

   Moods, with the flat mark's meaning and lengths (mark.src.js):
     idle      still; an eased blink every 5.6 s; a very slow turn from side to side and a breath
     working   the arms lift and fall in turn as one travelling wave, 1 s a round; eyes a little lower
     waiting   the right arm in front uncurls upward, waves twice and comes down, 1.8 s, once; then holds, eyes raised
     wave      the same wave
     finished  (also done, happy) the hooked arms sweep up and the body rises and settles, four times in 2 s
     updated   the same cheer, slower: four times in 5 s
   A change of mood glides from wherever it was. Drag to turn it; let go and it eases back.
   It stops drawing off screen and in a hidden tab. With "reduce motion", or inside .b-still, it is one still picture
   from the front three-quarter. Without WebGL it shows the flat mark (mark.js moves it when it is on the page).

   Use: <div data-tile3d data-state="working" data-mood="working"></div>, sized by CSS.
        data-turn and data-tilt are the view it rests at, in degrees (0 and 8). data-at fixes the time, for a picture.
        Tile3D.mount(el, { state, mood, turn, tilt }) returns { set(o), replay(), destroy() }.
        A button with data-tile3d-set="waiting" (and data-tile3d-for="ID") gives it that state and its mood. */
(function () {
  if (window.Tile3D) return
  var G = {"head":"M18 34C18 23.19 17.69 16.96 22.2 13.36C26.7 9.75 34.49 10 48 10C61.51 10 69.3 9.75 73.8 13.36C78.31 16.96 78 23.19 78 34C78 44.81 78.31 51.04 73.8 54.64C69.3 58.25 61.51 58 48 58C34.49 58 26.7 58.25 22.2 54.64C17.69 51.04 18 44.81 18 34Z","eyes":[[34,28,8,16,4],[54,28,8,16,4]],"arms":[{"x":24.0,"top":46.0,"hang":[18.0,10.0,150.0],"up":[19.0,9.0,12.0]},{"x":40.0,"top":46.0,"end":82.0},{"x":56.0,"top":46.0,"end":82.0},{"x":72.0,"top":46.0,"hang":[18.0,10.0,150.0],"up":[19.0,9.0,12.0]}],"w":8.0}
  var PI = Math.PI, RAD = PI / 180
  var calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  var inout = function (t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }
  var hump = function (t) { return (1 - Math.cos(2 * PI * t)) / 2 }
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v }

  // ---------------------------------------------------------------- the solid
  var CX = 48, CY = 48                      // the middle of the mark's 96 square: what it turns about
  var HX = 48, HY = 34                      // the middle of the head
  var DEPTH = 22                            // half the head's depth
  var POWER = 3.4                           // how square the cushion's side view is (2 a ball, more a block)
  var ARMZ = [8, 15.5, 15.5, 8]             // how far in front of the middle each arm of the front row hangs
  var LEAN = Math.tan(30 * RAD)             // a hook leans this much into depth
  var FLOOR = 86.6                          // where the straight arms end: the floor of the shadow
  var SEG = 40, SIDES = 20, CAP = 5         // an arm: rings along it, points round it, rings in its round end
  var STATES = { idle: '--text-1', working: '--working', waiting: '--waiting', delivered: '--delivered', done: '--done', stopped: '--stopped', failed: '--failed', interrupted: '--interrupted' }
  var MOOD_OF = { working: 'working', waiting: 'waiting', done: 'finished' }
  var NAMES = { done: 'finished', happy: 'finished', rest: 'idle', asking: 'waiting' }

  /* The head's outline: the flat path (M and C only), as points. */
  function outline(d, per) {
    var n = d.match(/-?\d*\.?\d+/g).map(Number), pts = [], x = n[0], y = n[1]
    for (var i = 2; i + 5 < n.length; i += 6) {
      for (var k = 0; k < per; k++) {
        var t = k / per, u = 1 - t
        pts.push([u * u * u * x + 3 * u * u * t * n[i] + 3 * u * t * t * n[i + 2] + t * t * t * n[i + 4],
                  u * u * u * y + 3 * u * u * t * n[i + 1] + 3 * u * t * t * n[i + 3] + t * t * t * n[i + 5]])
      }
      x = n[i + 4]; y = n[i + 5]
    }
    return pts
  }
  /* The head: rings of the outline from the back pole to the front pole. Positions and smooth normals, x y z nx ny nz. */
  function headMesh() {
    var O = outline(G.head, 14), M = O.length, J = 64, P = [], I = [], j, i
    P.push(HX, HY, -DEPTH)
    for (j = 1; j < J; j++) {
      var a = -PI / 2 + PI * j / J, c = Math.cos(a), s = Math.sin(a)
      var k = Math.pow(Math.pow(Math.abs(c), POWER) + Math.pow(Math.abs(s), POWER), -1 / POWER)
      for (i = 0; i < M; i++) P.push(HX + (O[i][0] - HX) * c * k, HY + (O[i][1] - HY) * c * k, DEPTH * s * k)
    }
    P.push(HX, HY, DEPTH)
    var ring = function (jj, ii) { return 1 + (jj - 1) * M + (ii % M) }, last = 1 + (J - 1) * M
    for (i = 0; i < M; i++) { I.push(0, ring(1, i), ring(1, i + 1)); I.push(last, ring(J - 1, i + 1), ring(J - 1, i)) }
    for (j = 1; j < J - 1; j++) for (i = 0; i < M; i++) { I.push(ring(j, i), ring(j + 1, i), ring(j + 1, i + 1)); I.push(ring(j, i), ring(j + 1, i + 1), ring(j, i + 1)) }
    var nv = P.length / 3, N = new Float32Array(nv * 3), V = new Float32Array(nv * 6)
    for (i = 0; i < I.length; i += 3) {
      var p = I[i] * 3, q = I[i + 1] * 3, r = I[i + 2] * 3
      var ux = P[q] - P[p], uy = P[q + 1] - P[p + 1], uz = P[q + 2] - P[p + 2], vx = P[r] - P[p], vy = P[r + 1] - P[p + 1], vz = P[r + 2] - P[p + 2]
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
      for (var e = 0; e < 3; e++) { var o = I[i + e] * 3; N[o] += nx; N[o + 1] += ny; N[o + 2] += nz }
    }
    for (i = 0; i < nv; i++) {
      var x = N[i * 3], y = N[i * 3 + 1], z = N[i * 3 + 2], l = Math.sqrt(x * x + y * y + z * z) || 1
      if (x * (P[i * 3] - HX) + y * (P[i * 3 + 1] - HY) + z * P[i * 3 + 2] < 0) l = -l
      V[i * 6] = P[i * 3]; V[i * 6 + 1] = P[i * 3 + 1]; V[i * 6 + 2] = P[i * 3 + 2]; V[i * 6 + 3] = x / l; V[i * 6 + 4] = y / l; V[i * 6 + 5] = z / l
    }
    return { v: V, i: new Uint16Array(I) }
  }
  var ARM_VERTS = (SEG + 1 + CAP - 1) * SIDES + 1   // the rings along it, the rings of the round end, its tip
  function armIndex(count) {
    var I = [], rings = SEG + CAP
    for (var a = 0; a < count; a++) {
      var base = a * ARM_VERTS
      for (var k = 0; k < rings - 1; k++) for (var s = 0; s < SIDES; s++) {
        var p = base + k * SIDES + s, q = base + k * SIDES + (s + 1) % SIDES
        I.push(p, p + SIDES, q + SIDES, p, q + SIDES, q)
      }
      var tip = base + ARM_VERTS - 1, lastRing = base + (rings - 1) * SIDES
      for (s = 0; s < SIDES; s++) I.push(lastRing + s, tip, lastRing + (s + 1) % SIDES)
    }
    return new Uint16Array(I)
  }
  var COS = [], SIN = []
  for (var si = 0; si < SIDES; si++) { COS.push(Math.cos(2 * PI * si / SIDES)); SIN.push(Math.sin(2 * PI * si / SIDES)) }

  /* One arm as a tube, written into V at vertex `at`. a: the arm of the flat mark; side: +1 the left hook, -1 the right, 0 a
     straight arm; zs: +1 the front row, -1 the back; raise 0 hanging to 1 up; swing in radians; lift in units, upward.
     The centre line is the flat mark's (the same blend of the pen's direction as armD in mark.src.js), sheared into depth. */
  function armTube(V, at, a, side, zs, z0, raise, swing, lift) {
    var R = G.w / 2, o = at * 6, k, s
    var lenA, lenB, thA = 0, hang = a.hang, up = a.up
    if (hang) { thA = hang[2] * RAD; lenA = hang[0] + hang[1] * thA; lenB = up[0] + PI * up[1] + up[2] } else { lenA = lenB = a.end - a.top }
    var len = lenA + (lenB - lenA) * raise, ds = len / SEG
    var head = function (u) {
      if (!hang) return PI / 2
      var sA = u * lenA, sB = u * lenB
      var tA = sA < hang[0] ? 0 : Math.min(thA, (sA - hang[0]) / hang[1])
      var tB = sB < up[0] ? 0 : Math.min(PI, (sB - up[0]) / up[1])
      return PI / 2 + side * (tA + (tB - tA) * raise + swing * u * u * (3 - 2 * u))
    }
    var kz = -zs * side * LEAN * (1 - raise)         // depth gained for each unit the centre line goes sideways; a raised arm stands straight beside the head
    var bl = Math.sqrt(kz * kz + 1), bx = -kz / bl, bz = 1 / bl   // the normal of the arm's plane (its y is 0)
    var x = a.x, y = a.top - lift, tx, ty, tz, nx, ny, nz, cx, cy, cz
    var frame = function (h) {
      var c = Math.cos(h), sn = Math.sin(h), l = Math.sqrt(c * c * (1 + kz * kz) + sn * sn)
      tx = c / l; ty = sn / l; tz = kz * c / l
      nx = ty * bz; ny = tz * bx - tx * bz; nz = -ty * bx      // T x B
    }
    for (k = 0; k <= SEG; k++) {
      frame(head(k / SEG))
      cx = x; cy = y; cz = zs * z0 + kz * (x - a.x)
      for (s = 0; s < SIDES; s++) {
        var ex = COS[s] * nx + SIN[s] * bx, ey = COS[s] * ny, ez = COS[s] * nz + SIN[s] * bz
        V[o++] = cx + R * ex; V[o++] = cy + R * ey; V[o++] = cz + R * ez; V[o++] = ex; V[o++] = ey; V[o++] = ez
      }
      if (k < SEG) { var hm = head((k + 0.5) / SEG); x += ds * Math.cos(hm); y += ds * Math.sin(hm) }
    }
    for (k = 1; k < CAP; k++) {                      // the round end
      var b = k / CAP * PI / 2, cb = Math.cos(b), sb = Math.sin(b)
      for (s = 0; s < SIDES; s++) {
        ex = cb * (COS[s] * nx + SIN[s] * bx) + sb * tx; ey = cb * COS[s] * ny + sb * ty; ez = cb * (COS[s] * nz + SIN[s] * bz) + sb * tz
        V[o++] = cx + R * ex; V[o++] = cy + R * ey; V[o++] = cz + R * ez; V[o++] = ex; V[o++] = ey; V[o++] = ez
      }
    }
    V[o++] = cx + R * tx; V[o++] = cy + R * ty; V[o++] = cz + R * tz; V[o++] = tx; V[o++] = ty; V[o++] = tz
  }

  // ---------------------------------------------------------------- the moods (the flat mark's, mark.src.js)
  function wave(t) {
    if (t <= 0 || t >= 1.8) return { raise: 0, swing: 0 }
    if (t < 0.45) return { raise: inout(t / 0.45), swing: 0 }
    if (t < 1.35) { var u = (t - 0.45) / 0.9; return { raise: 1, swing: 0.28 * Math.sin(4 * PI * u) * Math.sin(PI * u) } }
    return { raise: 1 - inout((t - 1.35) / 0.45), swing: 0 }
  }
  function cheer(t, period, n) { return t <= 0 || t >= period * n ? 0 : hump(t / period) }
  /* lift: the four arms of a row; raise: the two hooks of the front row; back: how far the back row's hooks follow them. */
  function pose(mood, t, still) {
    var p = { l0: 0, l1: 0, l2: 0, l3: 0, raiseL: 0, raiseR: 0, back: 0, swing: 0, body: 0, eye: 0, tall: 1 }
    if (mood === 'working') {
      p.eye = 2.5
      if (!still) for (var i = 0; i < 4; i++) { var c = hump(t - i / 4); p['l' + i] = c * c }
    } else if (mood === 'waiting' || mood === 'wave') {
      if (mood === 'waiting') { p.eye = -2; p.tall = 1.15 }
      if (!still) { var w = wave(t); p.raiseR = w.raise; p.swing = w.swing }
    } else if (mood === 'finished' || mood === 'updated') {
      if (!still) { var ch = mood === 'finished' ? cheer(t, 0.5, 4) : cheer(t, 1.25, 4); p.raiseL = p.raiseR = ch; p.back = 1; p.body = -ch; p.eye = -2 * ch }
      else p.back = 1
    }
    return p
  }
  function mix(a, b, t) {
    if (t >= 1) return b
    var o = {}
    for (var k in b) o[k] = a[k] + (b[k] - a[k]) * t
    // the back row follows by what it shows, so a cheer never pops the back arms up or down
    var ra = a.back * Math.max(a.raiseL, a.raiseR), rb = b.back * Math.max(b.raiseL, b.raiseR), r = Math.max(o.raiseL, o.raiseR)
    o.back = r > 0.001 ? clamp((ra + (rb - ra) * t) / r, 0, 1) : b.back
    return o
  }

  // ---------------------------------------------------------------- colour
  function parse(c) {
    var m = /rgba?\(([^)]+)\)/.exec(c)
    if (m) { var p = m[1].split(/[\s,\/]+/).map(parseFloat); return [p[0] / 255, p[1] / 255, p[2] / 255] }
    m = /color\(srgb\s+([^)]+)\)/.exec(c)
    if (m) { p = m[1].split(/[\s\/]+/).map(parseFloat); return [p[0], p[1], p[2]] }
    return null
  }

  // ---------------------------------------------------------------- drawing
  var VS = 'attribute vec3 aP; attribute vec3 aN; uniform mat3 uR; uniform vec3 uOff; uniform vec2 uS; varying vec3 vN; varying vec3 vM;' +
           'void main() { vM = aP; vec3 p = uR * ((aP + uOff) * vec3(1., -1., 1.)); vN = uR * (aN * vec3(1., -1., 1.)); gl_Position = vec4(p.xy * uS, -p.z / 400., 1.); }'
  var FS = 'precision highp float; varying vec3 vN; varying vec3 vM; uniform vec3 uCol; uniform vec3 uL; uniform float uHead; uniform float uPx; uniform vec4 uE0; uniform vec4 uE1; uniform float uER; uniform float uGlow;' +
           'float box(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }' +
           'void main() {' +
           '  vec3 n = normalize(vN);' +
           '  float d = dot(n, uL) * 0.5 + 0.5;' +                                 // one light, wrapped round the form so no side goes hard
           '  d = d * d * (3. - 2. * d);' +
           '  float under = mix(1., smoothstep(50., 72., vM.y) * 0.16 + 0.84, 1. - uHead);' +   // the arms are a little darker close under the head
           '  vec3 c = uCol * mix(0.56, 1.0, d) * under + vec3(uGlow * d);' +
           '  float a = 1.;' +
           '  if (uHead > 0.5 && vM.z > 0.) {' +                                   // the eyes: plain cut-outs in the front
           '    float s = min(box(vM.xy - uE0.xy, uE0.zw, min(uER, min(uE0.z, uE0.w))), box(vM.xy - uE1.xy, uE1.zw, min(uER, min(uE1.z, uE1.w))));' +
           '    float w = uPx / max(0.3, abs(n.z));' +
           '    a = clamp(s / w + 0.5, 0., 1.);' +
           '  }' +
           '  gl_FragColor = vec4(c * a, a);' +
           '}'
  var SVS = 'attribute vec2 aQ; uniform mat3 uR; uniform vec3 uOff; uniform vec2 uS; uniform vec2 uSize; varying vec2 vQ;' +
            'void main() { vQ = aQ; vec3 p = uR * ((vec3(aQ.x * uSize.x, 0., aQ.y * uSize.y) + uOff) * vec3(1., -1., 1.)); gl_Position = vec4(p.xy * uS, -p.z / 400., 1.); }'
  var SFS = 'precision highp float; varying vec2 vQ; uniform float uA;' +
            'void main() { float r = dot(vQ, vQ); float a = uA * exp(-r * 4.2) * smoothstep(1., 0.7, r); gl_FragColor = vec4(0., 0., 0., a); }'

  function program(gl, vs, fs, attrs) {
    var p = gl.createProgram()
    ;[[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) {
      var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader')
      gl.attachShader(p, sh)
    })
    attrs.forEach(function (a, i) { gl.bindAttribLocation(p, i, a) })
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link')
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
    for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm) }
    return { p: p, u: u }
  }
  var HEAD = null, ARMI = null
  function setup(t) {
    var gl = t.gl
    HEAD = HEAD || headMesh(); ARMI = ARMI || armIndex(8)
    t.prog = program(gl, VS, FS, ['aP', 'aN']); t.sprog = program(gl, SVS, SFS, ['aQ'])
    t.headV = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, t.headV); gl.bufferData(gl.ARRAY_BUFFER, HEAD.v, gl.STATIC_DRAW)
    t.headI = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t.headI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, HEAD.i, gl.STATIC_DRAW)
    t.armData = new Float32Array(8 * ARM_VERTS * 6)
    t.armV = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, t.armV); gl.bufferData(gl.ARRAY_BUFFER, t.armData, gl.DYNAMIC_DRAW)
    t.armI = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t.armI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ARMI, gl.STATIC_DRAW)
    t.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, t.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE)
    gl.clearColor(0, 0, 0, 0)
  }

  var tiles = [], running = false, lastNow = 0
  var view = { turn: 32, tilt: 12 }   // the still picture: front three-quarter

  function size(t) {
    var r = t.el.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 3)
    var w = Math.max(1, Math.round(t.el.clientWidth * dpr)), h = Math.max(1, Math.round(t.el.clientHeight * dpr))
    if (!r.width) return false
    if (t.cv.width !== w || t.cv.height !== h) { t.cv.width = w; t.cv.height = h }
    return true
  }
  function attr(t, name, fallback) { var v = t.el.getAttribute('data-' + name); return v == null || v === '' ? fallback : v }
  function moodOf(t) {
    var st = attr(t, 'state', 'idle'), m = attr(t, 'mood', null)
    m = m ? (NAMES[m] || m) : (MOOD_OF[st] || 'idle')
    return m
  }
  function readColour(t) {
    var st = attr(t, 'state', 'idle'), v = STATES[st] || STATES.idle
    if (t.colVar !== v) { t.colVar = v; t.el.style.color = 'var(' + v + ')' }
    var cs = getComputedStyle(t.el), c = parse(cs.color) || [0.07, 0.07, 0.08]
    t.probe.style.color = 'var(--text-1)'
    var ink = parse(getComputedStyle(t.probe).color) || c
    t.dark = 0.2126 * ink[0] + 0.7152 * ink[1] + 0.0722 * ink[2] > 0.5   // light text: a dark ground
    return c
  }
  function colour(t, now) {
    if (!t.colTo || now - t.colRead > 250) {
      t.colRead = now
      var c = readColour(t)
      if (!t.colTo) { t.col = c; t.colTo = c; t.colFrom = c; t.colT0 = -1e9 }
      else if (Math.abs(c[0] - t.colTo[0]) + Math.abs(c[1] - t.colTo[1]) + Math.abs(c[2] - t.colTo[2]) > 0.004) { t.colFrom = t.col; t.colTo = c; t.colT0 = t.still ? -1e9 : now }
    }
    var k = inout((now - t.colT0) / 420)
    t.col = [0, 1, 2].map(function (i) { return t.colFrom[i] + (t.colTo[i] - t.colFrom[i]) * k })
    return k < 1
  }

  function frame(t, now, dt) {
    if (!t.gl || t.lost) return false
    if (!size(t)) return false
    var gl = t.gl, mood = moodOf(t), i
    if (mood !== t.mood) { t.from = t.last; t.mood = mood; t.t0 = now }
    var s = (now - t.t0) / 1000, at = t.el.getAttribute('data-at'), fixed = at != null && at !== ''
    if (fixed) { s = +at; t.from = null }
    var still = t.still && !fixed
    var p = pose(mood, s, still)
    if (t.from && !t.still) p = mix(t.from, p, inout(s / 0.28))
    t.last = p
    var gliding = colour(t, now)

    // the view: where it rests, where the hand left it, and the slow turn of rest
    var homeYaw = +attr(t, 'turn', t.still ? view.turn : 0) * RAD, homePitch = +attr(t, 'tilt', t.still ? view.tilt : 8) * RAD
    if (t.yaw == null || still || fixed) { t.yaw = homeYaw; t.pitch = homePitch; t.vy = t.vp = 0 }
    else if (!t.drag) {
      var target = homeYaw + 2 * PI * Math.round((t.yaw - homeYaw) / (2 * PI))
      var steps = Math.max(1, Math.ceil(dt / 0.008)), h = dt / steps
      for (i = 0; i < steps; i++) {   // it coasts on, then eases home: a spring that never swings past
        t.vy += (-7 * (t.yaw - target) - 5.3 * t.vy) * h; t.yaw += t.vy * h
        t.vp += (-7 * (t.pitch - homePitch) - 5.3 * t.vp) * h; t.pitch += t.vp * h
      }
    }
    t.ease += ((t.drag ? 0 : 1) - t.ease) * Math.min(1, dt * 2.5)
    var live = !still && !fixed, tt = now / 1000 + t.off
    var yaw = t.yaw + (live ? t.ease * 0.14 * Math.sin(2 * PI * tt / 11) : 0), pitch = t.pitch
    var breath = live ? 0.45 * t.ease * (1 - Math.cos(2 * PI * tt / 4.6)) / 2 : 0
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
    var R = [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]   // columns: tilt after turn

    var w = t.cv.width, hgt = t.cv.height, unit = Math.min(w, hgt) / +attr(t, 'span', 124)   // device pixels to one unit of the mark
    var S = [2 * unit / w, 2 * unit / hgt]
    gl.viewport(0, 0, w, hgt)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    // the shadow on the floor
    var sh = t.sprog, rise = -p.body * G.w * 0.6 + breath
    gl.useProgram(sh.p)
    gl.uniformMatrix3fv(sh.u.uR, false, R); gl.uniform2fv(sh.u.uS, S); gl.uniform3f(sh.u.uOff, 0, FLOOR - CY, 0); gl.uniform2f(sh.u.uSize, 62, 44)
    gl.uniform1f(sh.u.uA, (t.dark ? 0.5 : 0.17) * clamp(sp / 0.1, 0, 1) * (1 - 0.05 * rise))
    gl.bindBuffer(gl.ARRAY_BUFFER, t.quad)
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disableVertexAttribArray(1)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.disable(gl.BLEND); gl.depthMask(true)

    // the creature
    var pr = t.prog, u = pr.u, lum = 0.2126 * t.col[0] + 0.7152 * t.col[1] + 0.0722 * t.col[2]
    gl.useProgram(pr.p)
    gl.uniformMatrix3fv(u.uR, false, R); gl.uniform2fv(u.uS, S); gl.uniform3f(u.uOff, -CX, -CY - rise, 0)
    gl.uniform3fv(u.uCol, t.col); gl.uniform3f(u.uL, -0.39, 0.72, 0.57); gl.uniform1f(u.uGlow, 0.17 * (1 - lum) * (1 - lum)); gl.uniform1f(u.uPx, 1 / unit)
    // the blink, eased shut and open, as the flat mark's
    var per = mood === 'waiting' ? 4.4 : 5.6, bu = (fixed ? (mood === 'idle' ? s : 9) : (now / 1000 + t.off) % per) / 0.26
    var bl = still || bu > 1 ? 0 : Math.pow(Math.sin(PI * bu), 2), tall = p.tall * (1 - 0.86 * bl)
    for (i = 0; i < 2; i++) { var e = G.eyes[i]; gl.uniform4f(i ? u.uE1 : u.uE0, e[0] + e[2] / 2, e[1] + e[3] / 2 + p.eye, e[2] / 2, e[3] * tall / 2) }
    gl.uniform1f(u.uER, G.eyes[0][4])
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1)
    gl.uniform1f(u.uHead, 1)
    gl.bindBuffer(gl.ARRAY_BUFFER, t.headV); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t.headI); gl.drawElements(gl.TRIANGLES, HEAD.i.length, gl.UNSIGNED_SHORT, 0)
    var lifts = [p.l0, p.l1, p.l2, p.l3]
    for (i = 0; i < 8; i++) {
      var j = i % 4, front = i < 4, a = G.arms[j], side = a.hang ? (j === 0 ? 1 : -1) : 0
      var r = side ? (j === 0 ? p.raiseL : p.raiseR) * (front ? 1 : p.back) : 0
      armTube(t.armData, i * ARM_VERTS, a, side, front ? 1 : -1, ARMZ[j], r < 0.002 ? 0 : r, front && j === 3 && r >= 0.002 ? p.swing : 0, lifts[j] * G.w)
    }
    gl.uniform1f(u.uHead, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, t.armV); gl.bufferSubData(gl.ARRAY_BUFFER, 0, t.armData)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t.armI); gl.drawElements(gl.TRIANGLES, ARMI.length, gl.UNSIGNED_SHORT, 0)
    t.drawn = true
    return gliding
  }

  // ---------------------------------------------------------------- one loop for every Tile on the page
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.target.__tile3d) { e.target.__tile3d.seen = e.isIntersecting; e.target.__tile3d.dirty = true } }); start() }, { rootMargin: '80px' }) : null
  function tick(now) {
    var live = 0, dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000)); lastNow = now
    for (var i = tiles.length - 1; i >= 0; i--) {
      var t = tiles[i]
      if (!t.el.isConnected) { drop(t); continue }
      if (!t.seen || !t.gl || t.lost) continue
      var fixed = t.el.getAttribute('data-at')
      if (t.still || (fixed != null && fixed !== '')) {   // a still picture: drawn again only when something changed
        if (t.dirty) { t.dirty = frame(t, now, dt); if (t.dirty) live++ }
        continue
      }
      live++; frame(t, now, dt)
    }
    if (live && !document.hidden) requestAnimationFrame(tick); else running = false
  }
  function start() { if (!running && !document.hidden && tiles.length) { running = true; lastNow = performance.now(); requestAnimationFrame(tick) } }
  document.addEventListener('visibilitychange', start)
  if (window.matchMedia) { var mq = window.matchMedia('(prefers-color-scheme: dark)'), again = function () { tiles.forEach(function (t) { t.colRead = -1e9; t.dirty = true }); start() }; if (mq.addEventListener) mq.addEventListener('change', again) }
  document.addEventListener('b-theme', function () { tiles.forEach(function (t) { t.colRead = -1e9; t.dirty = true }); start() })

  function drop(t) {
    var i = tiles.indexOf(t); if (i >= 0) tiles.splice(i, 1)
    if (io) io.unobserve(t.el)
    if (t.ro) t.ro.disconnect()
    if (t.mo) t.mo.disconnect()
    if (t.cv && t.cv.parentNode) t.cv.parentNode.removeChild(t.cv)
    if (t.probe && t.probe.parentNode) t.probe.parentNode.removeChild(t.probe)
    delete t.el.__tile3d
  }

  /* Without WebGL: the flat mark, from the same geometry. mark.js moves it when it is on the page. */
  function flat(el) {
    var NS = 'http://www.w3.org/2000/svg', id = 't3d-eyes-' + Math.random().toString(36).slice(2, 8)
    var mk = function (name, at, parent) { var n = document.createElementNS(NS, name); for (var k in at) n.setAttribute(k, at[k]); if (parent) parent.appendChild(n); return n }
    var svg = mk('svg', { viewBox: '0 0 96 96', 'data-mk': '96', 'aria-hidden': 'true' })
    svg.style.cssText = 'position:absolute;left:50%;top:50%;height:' + Math.round(96 / 124 * 100) + '%;aspect-ratio:1;max-width:100%;transform:translate(-50%,-50%);transition:color 420ms'
    var mask = mk('mask', { id: id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 96, height: 96 }, svg)
    mk('rect', { width: 96, height: 96, fill: '#fff' }, mask)
    G.eyes.forEach(function (e) { mk('rect', { x: e[0], y: e[1], width: e[2], height: e[3], rx: e[4], fill: '#000' }, mask) })
    var g = mk('g', { mask: 'url(#' + id + ')' }, svg)
    G.arms.forEach(function (a, i) {
      var d = 'M' + a.x + ' ' + a.top
      if (a.hang) { var sd = i === 0 ? 1 : -1, th = a.hang[2] * RAD, cx = a.x - sd * a.hang[1], cy = a.top + a.hang[0]; d += 'V' + cy + 'A' + a.hang[1] + ' ' + a.hang[1] + ' 0 0 ' + (sd > 0 ? 1 : 0) + ' ' + (cx + sd * a.hang[1] * Math.cos(th)).toFixed(2) + ' ' + (cy + a.hang[1] * Math.sin(th)).toFixed(2) }
      else d += 'V' + a.end
      mk('path', { d: d, fill: 'none', stroke: 'currentColor', 'stroke-width': G.w, 'stroke-linecap': 'round' }, g)
    })
    mk('path', { d: G.head, fill: 'currentColor' }, g)
    var sync = function () {
      var st = el.getAttribute('data-state') || 'idle', m = el.getAttribute('data-mood')
      m = m ? (NAMES[m] || m) : (MOOD_OF[st] || 'idle')
      el.style.color = 'var(' + (STATES[st] || STATES.idle) + ')'
      if (svg.getAttribute('data-mood') !== m) svg.setAttribute('data-mood', m)
    }
    sync(); el.appendChild(svg)
    if (window.CodopusMark) window.CodopusMark.draw(svg)
    var mo = 'MutationObserver' in window ? new MutationObserver(sync) : null
    if (mo) mo.observe(el, { attributes: true, attributeFilter: ['data-state', 'data-mood'] })
    return { svg: svg, mo: mo, replay: function () { if (window.CodopusMark) window.CodopusMark.draw(svg) } }
  }

  function mount(el, o) {
    o = o || {}
    if (el.__tile3d) { el.__tile3d.api.set(o); return el.__tile3d.api }
    ;['state', 'mood', 'turn', 'tilt'].forEach(function (k) { if (o[k] != null) el.setAttribute('data-' + k, o[k]) })
    var cs = getComputedStyle(el)
    if (cs.position === 'static') el.style.position = 'relative'
    if (cs.display === 'inline') el.style.display = 'block'
    if (!el.clientHeight) el.style.aspectRatio = '1'
    if (!el.getAttribute('role')) { el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Tile, the Codopus mark, in three dimensions') }
    var t = { el: el, seen: true, dirty: true, mood: null, t0: performance.now(), from: null, last: null, yaw: null, pitch: 0, vy: 0, vp: 0, ease: 1, drag: null, off: Math.random() * 5,
              col: null, colTo: null, colRead: -1e9, still: calm || !!(el.closest && el.closest('.b-still')) }
    var api = {
      set: function (n) { ['state', 'mood', 'turn', 'tilt'].forEach(function (k) { if (n[k] != null) el.setAttribute('data-' + k, n[k]); else if (k in n) el.removeAttribute('data-' + k) }); t.dirty = true; start(); return api },
      replay: function () { if (t.flat) t.flat.replay(); else { t.from = t.last; t.t0 = performance.now() } t.dirty = true; start(); return api },
      destroy: function () { if (t.flat) { if (t.flat.mo) t.flat.mo.disconnect(); if (t.flat.svg.parentNode) el.removeChild(t.flat.svg) } drop(t) },
      webgl: false
    }
    t.api = api; el.__tile3d = t
    var cv = document.createElement('canvas'), gl = null
    cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;touch-action:pan-y;outline:none'
    try {
      var opt = { alpha: true, antialias: true, premultipliedAlpha: true, depth: true, stencil: false, powerPreference: 'low-power' }
      gl = cv.getContext('webgl', opt) || cv.getContext('experimental-webgl', opt)
      if (gl) { t.gl = gl; t.cv = cv; setup(t) }
    } catch (err) { gl = null }
    if (!gl) { t.gl = null; t.flat = flat(el); tiles.push(t); return api }
    api.webgl = true
    t.probe = document.createElement('i'); t.probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden;pointer-events:none'
    el.appendChild(t.probe); el.appendChild(cv)
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); t.lost = true })
    cv.addEventListener('webglcontextrestored', function () { try { setup(t); t.lost = false; t.dirty = true; start() } catch (err) {} })

    // drag to turn it
    if (!t.still) {
      cv.style.cursor = 'grab'
      var move = function (e) {
        if (!t.drag || e.pointerId !== t.drag.id) return
        var now = performance.now(), k = 3.4 / Math.max(120, Math.min(el.clientWidth, el.clientHeight))
        var dy = (e.clientX - t.drag.x) * k, dp = (e.clientY - t.drag.y) * k, dt = Math.max(0.004, (now - t.drag.t) / 1000)
        t.yaw += dy; t.pitch = clamp(t.pitch + dp, -14 * RAD, 50 * RAD)
        t.vy = clamp(0.6 * t.vy + 0.4 * dy / dt, -14, 14); t.vp = clamp(0.6 * t.vp + 0.4 * dp / dt, -6, 6)
        t.drag.x = e.clientX; t.drag.y = e.clientY; t.drag.t = now
      }
      var up = function (e) {
        if (!t.drag || e.pointerId !== t.drag.id) return
        if (performance.now() - t.drag.t > 90) t.vy = t.vp = 0   // held still before letting go: no coasting
        t.drag = null; cv.style.cursor = 'grab'
        try { cv.releasePointerCapture(e.pointerId) } catch (err) {}
      }
      cv.addEventListener('pointerdown', function (e) {
        if (e.button) return
        t.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; t.vy = t.vp = 0
        cv.style.cursor = 'grabbing'
        try { cv.setPointerCapture(e.pointerId) } catch (err) {}
        e.preventDefault()
      })
      cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
    }
    if ('ResizeObserver' in window) { t.ro = new ResizeObserver(function () { t.dirty = true; start() }); t.ro.observe(el) }
    if ('MutationObserver' in window) {
      t.mo = new MutationObserver(function () { t.dirty = true; t.colRead = -1e9; start() })
      t.mo.observe(el, { attributes: true, attributeFilter: ['data-state', 'data-mood', 'data-turn', 'data-tilt', 'data-at', 'data-span'] })
    }
    if (io) io.observe(el)
    tiles.push(t)
    frame(t, performance.now(), 0.016)
    start()
    return api
  }

  // buttons: data-tile3d-set="waiting" gives the Tile that state and its mood; pressed again, the mood plays again
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tile3d-set]')
    if (!b) return
    var f = b.getAttribute('data-tile3d-for'), st = b.getAttribute('data-tile3d-set'), mood = b.getAttribute('data-tile3d-mood')
    tiles.forEach(function (t) {
      if (f && t.el.id !== f) return
      var same = (t.el.getAttribute('data-state') || 'idle') === st
      t.api.set({ state: st, mood: mood || null })
      if (same) t.api.replay()
      document.querySelectorAll('[data-tile3d-set]').forEach(function (x) {
        var xf = x.getAttribute('data-tile3d-for'); if (xf && xf !== t.el.id) return
        x.setAttribute('aria-pressed', x.getAttribute('data-tile3d-set') === st ? 'true' : 'false')
      })
    })
  })

  var scan = function () { document.querySelectorAll('[data-tile3d]').forEach(function (el) { if (!el.__tile3d) mount(el) }) }
  window.Tile3D = { mount: mount, scan: scan, view: view, geometry: G }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan()
})()
