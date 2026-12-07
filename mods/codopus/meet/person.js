// Codopus as a person in its tile of the meeting room, played from a fixed set of recordings of her (person/, served by
// meet.py) in place of the 3D octopus, which tile.js shows as before where the set can't load or the browser can't draw it:
// window.roomPerson tells it which, and tells room.js how much later to play the voice so her lips meet it ({ lag }, ms).
// It follows room.js's roomBus: 'doing' picks what plays, 'voice' is the sound her mouth follows.
//
// The set, person/manifest.json:
//   { "width": 640, "height": 800, "fps": 25, "rest": <still shown until the rest has loaded>,
//     "talk": { "loop": <clip of her listening, her head moving a little, which runs on while she speaks>,
//               "place": [[a, b, x, c, d, y], ...] for each frame of the loop, where the still's pixels lie in that frame,
//               "gain": [[r, g, b], ...] for each frame of the loop, how its light differs from the still's,
//               "shapes": <picture of her mouth shapes side by side, "cols" in a row, each "patch" [x, y, w, h] of the still
//                         with "pad" pixels around it>, "mask": <picture: how much of a patch covers her face>,
//               "names": [<one for each shape, the mouth at rest first>],
//               "verts": [[[x, y], ...], ...] for each shape, where the points of her face lie in its patch,
//               "tris": [[i, j, k], ...] the triangles between those points,
//               "hear": <what mouth.js needs to tell the shapes from the voice's sound> },
//     "states": { "thinking", "working", "reading", "showing", "waving": [<units>] or { "loop": false, "units": [<units>] } } }
// A unit is a still (.webp) or a clip (.webm, .mp4). A missing state shows the one nearest it, else her listening; a unit that
// fails to load is left out.
//
// What plays: joining and gone wave; thinking, working (typing), reading and showing play their own clips (a state's stills
// change every 0.8 to 1.5 s, cross-fading in 160 ms; its clips play through and on to the next, or, with "loop": false, play
// once in order and hold). Listening and speaking are one picture: the loop of her listening, and on it her mouth.
//
// Her mouth: about fifteen real shapes of it, one for each group of sounds that look alike on the lips, cut from her recorded
// speech. mouth.js hears in the voice's own sound, a hundred times a second, how much of each shape the moment is, and the
// tile draws that mix: the points of her face moved to where the mix puts them, and the strongest shapes' pictures
// stretched onto those points and blended, most of it the strongest one, so one shape turns into the next as a mouth
// does rather than one picture fading into another. It is laid onto the loop where her face is in that frame, in that frame's light, only while she
// speaks and a moment after; while she listens the loop shows as it was recorded.
//
// Light: one small WebGL canvas, drawn only while it shows and only when the loop's frame or the mouth changes; the hearing
// is a few thousand multiplications a hundredth of a second, on the processor. Nothing runs while the window is hidden, and
// nothing after the call ends. With reduced motion her head keeps still and only her mouth moves, with no fades between
// states, and stills change half as often.
;(function () {
  'use strict'
  const tile = document.getElementById('octo')
  const stage = tile && tile.querySelector('.stage')
  if (!stage || typeof roomBus === 'undefined' || !window.roomMouth) { window.roomPerson = Promise.resolve(false); return }

  const PLAYS = { joining: 'waving', gone: 'waving', thinking: 'thinking', working: 'working', reading: 'reading', showing: 'showing' }
  const NEAR = { working: 'thinking', reading: 'showing' }
  const CLIP = /\.(webm|mp4)$/i
  const STATE_FADE = 160
  const WAIT = 30            // ms the voice waits beyond what the hearing needs: the sound's way to this script, in time for the next frame
  const EARLY = 0.02         // s her mouth runs before the sound, a frame's way to the screen: lips that trail look wrong
  // Her mouth is laid on as soon as the mix leaves the mouth at rest by this much, and taken off only once it has been at
  // rest for HOLD ms: so it comes and goes while it shows her mouth at rest, as the loop under it does, and never as a
  // speaking mouth half faded over her listening one
  const SPOKEN = 0.03
  const HOLD = 350
  const TOPS = 3             // how many shapes' pictures are blended at once
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const once = (el, what, ms) => new Promise((done, fail) => {
    const t = setTimeout(() => end(fail, new Error(what + ' timed out')), ms)
    const ok = () => end(done), bad = () => end(fail, new Error(what + ' failed'))
    function end(f, v) { clearTimeout(t); el.removeEventListener(what, ok); el.removeEventListener('error', bad); f(v) }
    el.addEventListener(what, ok); el.addEventListener('error', bad)
  })
  const pick = list => list[Math.floor(Math.random() * list.length)]

  // The set: every unit fetched once and kept as a blob, stills decoded, clips played from their blob
  let man = null, fps = 25, talk = null, rest = null
  const set = { states: {} }
  const loading = {}
  function unit(name) {
    if (typeof name !== 'string' || !name) return Promise.reject(new Error('a unit with no name'))
    return loading[name] || (loading[name] = (async () => {
      const r = await fetch('person/' + encodeURIComponent(name))
      if (!r.ok) throw new Error(name + ': ' + r.status)
      const u = { name, url: URL.createObjectURL(await r.blob()), clip: CLIP.test(name) }
      if (!u.clip) { u.img = new Image(); u.img.alt = ''; u.img.src = u.url; await u.img.decode() }
      return u
    })())
  }
  async function load() {
    const r = await fetch('person/manifest.json')
    if (!r.ok) throw new Error('no manifest: ' + r.status)
    man = await r.json()
    if (!(man.width > 0 && man.height > 0)) throw new Error('the manifest has no size')
    fps = man.fps > 0 ? +man.fps : 25
    const t = man.talk
    if (!t || !t.hear || !Array.isArray(t.verts) || !Array.isArray(t.place)) throw new Error('the manifest has no talk')
    const [shapes, mask, loop] = await Promise.all([unit(t.shapes), unit(t.mask), unit(t.loop)])
    if (!loop.clip || shapes.clip || mask.clip) throw new Error('the talk\'s files are of the wrong kind')
    talk = talking(t, shapes.img, mask.img, loop.url)
    const tries = []
    const maybe = (name, then) => tries.push(unit(name).then(then, e => console.warn('person: left out', name, e.message)))
    if (man.rest) maybe(man.rest, u => { rest = u.img || null })
    for (const [k, v] of Object.entries(man.states || {})) {
      const st = set.states[k] = { name: k, loop: !(v && v.loop === false), units: [] }
      ;(Array.isArray(v) ? v : (v && v.units) || []).forEach((name, i) => maybe(name, u => { st.units[i] = u }))
    }
    await Promise.all(tries)
    for (const st of Object.values(set.states)) st.units = st.units.filter(Boolean)
  }

  let begun = false, stopped = false, doing = tile.dataset.doing || 'joining'
  window.roomPerson = Promise.race([load().then(() => true), new Promise(done => setTimeout(() => done(false), 10000))])
    .catch(e => { console.warn('person: the 3D Codopus shows instead:', e.message); return false })
    .then(ok => { if (!ok) return false; begin(); return { lag: talk.lag } })

  // The tile: her still underneath, a stack of the states' stills, two videos taking turns at the clips, and the canvas of
  // her listening and speaking; one shows at a time
  let box = null, top = null, z = 1
  const vids = []
  function put(el, fade) {
    if (el === top) return
    const was = top
    top = el
    if (calm.matches) fade = 0
    el.style.transition = fade ? 'opacity ' + fade + 'ms linear' : 'none'
    el.style.zIndex = ++z
    el.style.opacity = '1'
    tile.dataset.shows = el.dataset.name || ''
    // the one before stays under it until the new one has faded in, so nothing shows through: its fade ends, or is cut short by
    // the next, later than set where the page is busy
    if (!was) return
    let t = 0
    const hide = () => {
      clearTimeout(t)
      el.removeEventListener('transitionend', hide); el.removeEventListener('transitioncancel', hide)
      if (was !== top) { was.style.transition = 'none'; was.style.opacity = '0'; if (was.tagName === 'VIDEO') was.pause() }
    }
    if (!fade) return hide()
    el.addEventListener('transitionend', hide); el.addEventListener('transitioncancel', hide)
    t = setTimeout(hide, fade + 600)
  }
  function begin() {
    begun = true
    tile.classList.add('person')
    stage.style.setProperty('--aspect', man.width + ' / ' + man.height)
    box = document.createElement('div')
    box.className = 'person-frames'
    box.setAttribute('aria-hidden', 'true')
    // her still shows at once, under whatever plays first while it loads
    if (rest) { rest.dataset.name = 'rest'; rest.style.opacity = '1'; box.append(rest) }
    for (const st of Object.values(set.states)) for (const u of st.units) if (u.img && !u.img.parentNode) { u.img.dataset.name = u.name; box.append(u.img) }
    for (let i = 0; i < 2; i++) {
      const v = document.createElement('video')
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true
      vids.push(v); box.append(v)
    }
    box.append(talk.canvas)
    stage.append(box)
    new ResizeObserver(() => talk.size()).observe(stage)
    talk.size()
    document.addEventListener('visibilitychange', () => {
      if (stopped) return
      if (document.hidden) { hush(); talk.want(false) } else enter(doing)
    })
    calm.addEventListener('change', () => { if (!stopped && !document.hidden) enter(doing) })
    enter(doing)
  }

  // What each state plays
  let run = 0, timer = 0, ticket = 0, count = 0, last = null
  roomBus.addEventListener('doing', e => {
    doing = e.detail
    if (begun && !stopped) enter(doing)
  })
  function hush() {
    run++; ticket++
    clearTimeout(timer)
    for (const v of vids) v.pause()
  }
  function enter(d) {
    hush()
    if (stopped || document.hidden) return
    const st = stateOf(d)
    talk.want(!st)
    if (st) { count = 0; step(st) } else put(talk.canvas, STATE_FADE)
    // it waves goodbye, then nothing more runs
    if (d === 'gone') setTimeout(stop, 3500)
  }
  // listening and speaking, and a state with nothing to play, are her listening and speaking
  function stateOf(d) {
    let k = PLAYS[d]
    while (k && !(set.states[k] && set.states[k].units.length)) k = NEAR[k]
    return k ? set.states[k] : null
  }
  const pace = () => (800 + Math.random() * 700) * (calm.matches ? 2 : 1)
  function later(ms, then) { const r = run; clearTimeout(timer); timer = setTimeout(() => { timer = 0; if (r === run) then() }, ms) }
  function step(st) {
    const r = run, next = () => { if (r === run) step(st) }
    count++
    const n = st.units.length
    const u = !st.loop ? st.units[Math.min(count - 1, n - 1)]
      : st.name === 'waving' || n < 3 ? st.units[(count - 1) % n]
      : pick(st.units.filter(x => x !== last))
    last = u
    const more = st.loop ? n > 1 : count < n
    if (u.clip) return playClip(u, STATE_FADE, st.loop && !more, more ? next : null)
    ticket++
    put(u.img, STATE_FADE)
    if (more) later(pace(), next)
  }
  function playClip(u, fade, loop, then) {
    const t = ++ticket
    const v = vids[0] === top ? vids[1] : vids[0]
    v.onended = null
    v.loop = loop
    v.dataset.name = u.name
    v.src = u.url
    once(v, 'loadeddata', 4000).then(() => {
      if (t !== ticket) return
      put(v, fade)
      v.onended = () => { if (t === ticket && then) then() }
      v.play().catch(() => {})
    }, () => { if (t === ticket && then) then() })
  }

  // Her hearing: the voice as it comes, before room.js holds it back, through mouth-hear.js to mouth.js, each answer set on
  // the page's audio clock
  let ear = null, source = null, fed = 0
  function listen(t) {
    const hear = roomMouth.hearing(t.hear), marks = roomMouth.track(t.hear)
    const ctx = () => typeof audio !== 'undefined' && audio instanceof AudioContext ? audio : null
    roomBus.addEventListener('voice', e => {
      const c = ctx()
      if (stopped || !e.detail || !c || !c.audioWorklet) return
      ear = ear || c.audioWorklet.addModule('mouth-hear.js').then(() => {
        const node = new AudioWorkletNode(c, 'mouth-hear'), none = c.createGain()
        none.gain.value = 0
        node.connect(none); none.connect(c.destination)
        node.port.onmessage = m => {
          const pcm = new Float32Array(m.data.pcm)
          fed += pcm.length
          for (const got of hear.feed(pcm)) marks.add(m.data.end - (fed - got.at) / hear.rate, got.mix)
        }
        return node
      })
      ear.then(node => {
        try { if (source) source.disconnect() } catch (err) {}
        source = c.createMediaStreamSource(e.detail)
        source.connect(node)
      }).catch(err => { ear = null; console.warn('person: her mouth can\'t hear the voice:', err.message) })
    })
    // the voice is held back by how late an answer comes, how long it is steadied over, and how early her mouth runs
    const steady = t.hear.steady > 0 ? t.hear.steady / 1000 : 0
    const lag = Math.round((hear.ahead / hear.rate + steady + EARLY) * 1000) + WAIT
    // the mix for the sound that is coming out of the speakers now, or none while nothing was heard
    return { lag, shapes: hear.shapes, now(into) { const c = ctx(); return c ? marks.at(c.currentTime - (c.outputLatency || 0) - lag / 1000 + steady + EARLY, into) : null } }
  }

  // Her listening and speaking: the loop's frame, and on it her mouth as the mix of its shapes
  function talking(t, shapesImg, maskImg, loopUrl) {
    const [px, py, pw, ph] = t.patch, W = man.width, H = man.height, pad = t.pad || 0, cols = t.cols || t.verts.length
    const n = t.verts.length, nv = t.verts[0].length, frames = t.place.length
    if (!(pw > 0 && ph > 0 && n > 0 && nv > 2 && frames > 0)) throw new Error('the talk is not whole')
    const hears = listen(t)
    if (hears.shapes !== n) throw new Error('the hearing knows other shapes than the pictures show')
    const canvas = document.createElement('canvas')
    canvas.dataset.name = 'talk'
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
    if (!gl) throw new Error('this browser can\'t draw her (no WebGL)')
    function program(vs, fs) {
      const p = gl.createProgram()
      for (const [kind, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, 'precision mediump float;' + fs]]) {
        const s = gl.createShader(kind)
        gl.shaderSource(s, src); gl.compileShader(s)
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'a shader failed')
        gl.attachShader(p, s)
      }
      // every program's points come in the same two places
      gl.bindAttribLocation(p, 0, 'at'); gl.bindAttribLocation(p, 1, 'from')
      gl.linkProgram(p)
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'a program failed')
      return p
    }
    function texture(src, w, h) {
      const x = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, x)
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
      if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      return x
    }
    // a shape's picture stretched onto the mix's points, into a patch of its own, twice the patch's size
    const mixes = program(
      'attribute vec2 at, from; uniform vec2 size; varying vec2 uv; void main() { uv = from; gl_Position = vec4(at / size * 2.0 - 1.0, 0.0, 1.0); }',
      'uniform sampler2D shapes; uniform float share; varying vec2 uv; void main() { gl_FragColor = vec4(texture2D(shapes, uv).rgb, share); }')
    // the loop's frame over the whole tile
    const whole = program(
      'attribute vec2 at; varying vec2 uv; void main() { uv = vec2(at.x * 0.5 + 0.5, 0.5 - at.y * 0.5); gl_Position = vec4(at, 0.0, 1.0); }',
      'uniform sampler2D frame; varying vec2 uv; void main() { gl_FragColor = vec4(texture2D(frame, uv).rgb, 1.0); }')
    // the patch laid where her face is in the frame, in the frame's light, as far as the mask covers it
    const lays = program(
      'attribute vec2 at; uniform vec4 patch; uniform vec3 across, down; uniform vec2 size; varying vec2 uv;' +
      'void main() { uv = (at - patch.xy) / patch.zw; vec3 p = vec3(at, 1.0); gl_Position = vec4(dot(across, p) / size.x * 2.0 - 1.0, 1.0 - dot(down, p) / size.y * 2.0, 0.0, 1.0); }',
      'uniform sampler2D mix, mask; uniform vec3 gain; uniform float on; varying vec2 uv; void main() { gl_FragColor = vec4(texture2D(mix, uv).rgb * gain, texture2D(mask, uv).r * on); }')
    const texShapes = texture(shapesImg), texMask = texture(maskImg), texFrame = texture(null, 2, 2), texMix = texture(null, pw * 2, ph * 2)
    const fbo = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texMix, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    const buffer = (kind, data, how) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, data, how || gl.STATIC_DRAW); return b }
    // each shape's points, as places in its patch and as places in the picture of all the shapes
    const points = t.verts.map(v => Float32Array.from(v.flat()))
    const cw = pw + 2 * pad, ch = ph + 2 * pad, from = new Float32Array(n * nv * 2)
    points.forEach((p, s) => {
      const x0 = (s % cols) * cw + pad, y0 = Math.floor(s / cols) * ch + pad
      for (let i = 0; i < nv; i++) { from[(s * nv + i) * 2] = (x0 + p[i * 2]) / shapesImg.naturalWidth; from[(s * nv + i) * 2 + 1] = (y0 + p[i * 2 + 1]) / shapesImg.naturalHeight }
    })
    const tris = Uint16Array.from(t.tris.flat())
    const bufFrom = buffer(gl.ARRAY_BUFFER, from), bufTris = buffer(gl.ELEMENT_ARRAY_BUFFER, tris)
    const at = new Float32Array(nv * 2), bufAt = buffer(gl.ARRAY_BUFFER, at, gl.DYNAMIC_DRAW)
    const bufWhole = buffer(gl.ARRAY_BUFFER, Float32Array.of(-1, -1, 1, -1, -1, 1, 1, 1))
    const bufPatch = buffer(gl.ARRAY_BUFFER, Float32Array.of(px, py, px + pw, py, px, py + ph, px + pw, py + ph))
    const loc = (p, names) => Object.fromEntries(names.map(k => [k, gl.getUniformLocation(p, k)]))
    const M = loc(mixes, ['size', 'shapes', 'share']), F = loc(whole, ['frame'])
    const L = loc(lays, ['patch', 'across', 'down', 'size', 'mix', 'mask', 'gain', 'on'])
    const AT = 0, FROM = 1
    gl.enableVertexAttribArray(AT)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

    // the loop: a video of its own, its frames taken as they show
    const video = document.createElement('video')
    video.muted = true; video.playsInline = true; video.loop = true; video.preload = 'auto'; video.disablePictureInPicture = true
    video.src = loopUrl
    let frame = -1, fresh = false, wanted = false, raf = 0, off = 0, seen = -1
    function take(k) {
      if (video.readyState < 2) return
      gl.bindTexture(gl.TEXTURE_2D, texFrame)
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video) } catch (e) { return }
      frame = ((k % frames) + frames) % frames
      fresh = true
    }
    const calls = typeof video.requestVideoFrameCallback === 'function'
    function came(now, meta) {
      take(Math.round(meta.mediaTime * fps))
      if (!ended) video.requestVideoFrameCallback(came)
    }
    if (calls) video.requestVideoFrameCallback(came)
    video.addEventListener('loadeddata', () => { if (frame < 0) { take(0); draw() } })

    // the mouth: the mix eased on and off, the points where the mix puts them, the strongest shapes
    const mix = new Float32Array(n), order = [...Array(n).keys()]
    let on = 0, spoke = -1e9, then = 0, drawn = '', ended = false
    function draw() {
      const now = performance.now(), dt = Math.min(100, now - then)
      then = now
      const m = hears.now(mix)
      if (!m) { mix.fill(0); mix[0] = 1 }
      if (1 - mix[0] > SPOKEN) spoke = now
      const goal = now - spoke < HOLD ? 1 : 0
      // (once it is there it stays: eased the wrong way it would show half through, every other frame)
      if (goal > on) on = Math.min(1, on + dt / 50)
      else if (goal < on) on = Math.max(0, on - dt / 200)
      if (frame < 0 || !canvas.width) return
      order.sort((a, b) => mix[b] - mix[a])
      const tops = order.slice(0, TOPS).filter((s, k) => !k || mix[s] > 0.05)
      const key = on <= 0 ? 'off' : on.toFixed(2) + tops.map(s => s + ':' + mix[s].toFixed(3)).join(' ')
      if (!fresh && key === drawn) return
      fresh = false; drawn = key
      const leads = (on > 0 ? t.names[tops[0]] : t.names[0]) || ''
      if (tile.dataset.mouth !== leads) tile.dataset.mouth = leads
      if (on > 0) {
        at.fill(0)
        for (let s = 0; s < n; s++) { const w = mix[s], p = points[s]; if (w > 0.002) for (let i = 0; i < at.length; i++) at[i] += w * p[i] }
        let sum = 0
        for (let s = 0; s < n; s++) if (mix[s] > 0.002) sum += mix[s]
        for (let i = 0; i < at.length; i++) at[i] /= sum
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
        gl.viewport(0, 0, pw * 2, ph * 2)
        gl.useProgram(mixes)
        gl.bindBuffer(gl.ARRAY_BUFFER, bufAt); gl.bufferData(gl.ARRAY_BUFFER, at, gl.DYNAMIC_DRAW)
        gl.vertexAttribPointer(AT, 2, gl.FLOAT, false, 0, 0)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufTris)
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texShapes)
        gl.uniform1i(M.shapes, 0); gl.uniform2f(M.size, pw, ph)
        gl.enableVertexAttribArray(FROM)
        // the points follow the whole mix; the pictures lean hard to its strongest shape (each by the fourth power of
        // its share), so a weaker shape's creases and teeth don't show through as a ghost, and one picture still
        // passes into the next without a jump as the shares cross
        let share = 0
        tops.forEach((s, k) => {
          const lean = Math.pow(mix[s], 4)
          share += lean
          if (k) gl.enable(gl.BLEND); else gl.disable(gl.BLEND)
          gl.uniform1f(M.share, k ? lean / share : 1)
          gl.bindBuffer(gl.ARRAY_BUFFER, bufFrom); gl.vertexAttribPointer(FROM, 2, gl.FLOAT, false, 0, s * nv * 8)
          gl.drawElements(gl.TRIANGLES, tris.length, gl.UNSIGNED_SHORT, 0)
        })
        gl.disableVertexAttribArray(FROM)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.disable(gl.BLEND)
      gl.useProgram(whole)
      gl.bindBuffer(gl.ARRAY_BUFFER, bufWhole); gl.vertexAttribPointer(AT, 2, gl.FLOAT, false, 0, 0)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texFrame); gl.uniform1i(F.frame, 0)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      if (on <= 0) return
      const p = t.place[frame], g = (t.gain && t.gain[frame]) || [1, 1, 1]
      gl.enable(gl.BLEND)
      gl.useProgram(lays)
      gl.bindBuffer(gl.ARRAY_BUFFER, bufPatch); gl.vertexAttribPointer(AT, 2, gl.FLOAT, false, 0, 0)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texMix); gl.uniform1i(L.mix, 0)
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texMask); gl.uniform1i(L.mask, 1)
      gl.activeTexture(gl.TEXTURE0)
      gl.uniform4f(L.patch, px, py, pw, ph); gl.uniform2f(L.size, W, H)
      gl.uniform3f(L.across, p[0], p[1], p[2]); gl.uniform3f(L.down, p[3], p[4], p[5])
      gl.uniform3f(L.gain, g[0], g[1], g[2]); gl.uniform1f(L.on, on)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    function tick() {
      raf = 0
      if (ended || document.hidden || (!wanted && performance.now() > off)) return video.pause()
      // where the browser doesn't say when a frame of the loop shows, the loop's own clock does
      if (!calls && video.currentTime !== seen) { seen = video.currentTime; take(Math.floor(seen * fps)) }
      draw()
      raf = requestAnimationFrame(tick)
    }
    return {
      canvas, lag: hears.lag,
      // while another state's clip covers her, she goes on a moment under its fade, then rests
      want(yes) {
        wanted = !!yes
        if (!yes) { off = performance.now() + STATE_FADE + 200; return }
        if (calm.matches) video.pause(); else video.play().catch(() => {})
        if (!raf) raf = requestAnimationFrame(tick)
      },
      size() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2)
        // her own shape, as large as covers the stage: the page cuts it to the stage (object-fit), as it does her stills and clips,
        // so a stage of another shape (talk mode's square) never stretches her
        const wide = Math.max(stage.clientWidth, stage.clientHeight * W / H)
        const w = Math.round(wide * ratio), h = Math.round(wide * H / W * ratio)
        if (!w || !h || (canvas.width === w && canvas.height === h)) return
        canvas.width = w; canvas.height = h
        drawn = ''
        draw()
      },
      end() { ended = true; wanted = false; cancelAnimationFrame(raf); video.pause() },
    }
  }

  // The end of the call: nothing more runs
  function stop() {
    stopped = true
    hush()
    talk.end()
    try { if (source) source.disconnect() } catch (e) {}
    source = null
  }
})()
