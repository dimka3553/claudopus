// Claudopus as a person in its tile of the meeting room, played from a fixed set of stills and short clips (person/, served by
// meet.py) in place of the 3D octopus, which tile.js shows as before where the set can't load: window.roomPerson tells it which.
// It follows room.js's roomBus: 'doing' picks what plays, 'voice' is the sound the lips follow, 'words' the voice's own words,
// timed, which give the mouth its shapes.
//
// The set, person/manifest.json:
//   { "width": 768, "height": 960, "fps": 25,
//     "talk": { "shapes": { "rest", "mbp", "ai", "e", "o", "u", "fv", "l", "th", "cdg": <unit> },
//               "moves": { "rest>ai": <clip>, "ai>o": <clip>, ... any pair: its first frame the one shape, its last the other } },
//     "blink": <unit>, "idle": { "head": [<clips of small head movements, each starting and ending on the rest shape>] },
//     "states": { "listening", "thinking", "working", "reading", "showing", "laughing", "waving": [<units>]
//                 or { "loop": false, "units": [<units>] } } }
// A unit is a still (.webp) or a clip (.webm, .mp4). Only talk's rest is needed: a missing shape shows rest, a missing state the
// one nearest it, a unit that fails to load is left out, and "talk" may be the shapes alone.
//
// What plays: joining and gone wave; listening cycles its units, blinks every few seconds and now and then moves its head;
// speaking shows the mouth; thinking, working (typing), reading and showing their own. A state's stills change every 0.8 to
// 1.5 s, cross-fading in 160 ms; its clips play through and on to the next, or, with "loop": false, play once in order and hold.
//
// The lips: each piece of Claudopus's words (start and end in ms on the session's timeline) becomes mouth shapes from its letters,
// spread over the piece's time. Where the voice starts after a silence, the phrase due nearest then is set to start now, which
// keeps the session's timeline on this page's clock. While the voice is loud the shape due now shows, or one by how loud it is
// where no words cover the moment; while it is quiet the mouth rests, whatever the words say. From one shape to the next it
// plays the set's move between them, sped up or slowed to the time the words give, else cross-fades in 50 ms.
//
// The live face (face.py): while the room says it is on ('face' on roomBus), listening and speaking show its frames, read from
// face/live as they come and drawn on a canvas of their own, in place of the stills and the mouth; every other state plays its
// recorded clips, and going between them cross-fades as any change does. When no frame has come for 1.5 s the tile goes back to
// the recorded clips by itself, and to the frames once they come again.
//
// Light: stills and clips change by the browser's own opacity fades of stacked elements; the mouth's canvas is drawn only while
// speaking or blinking, and only when what it shows changes; nothing runs while the window is hidden, and nothing after the
// call ends. Moves are kept as small JPEGs and only the last few used are held decoded. With reduced motion there are no fades
// or moves, and stills change half as often.
;(function () {
  'use strict'
  const tile = document.getElementById('octo')
  const stage = tile && tile.querySelector('.stage')
  if (!stage || typeof roomBus === 'undefined') { window.roomPerson = Promise.resolve(false); return }

  const SHAPES = ['rest', 'mbp', 'ai', 'e', 'o', 'u', 'fv', 'l', 'th', 'cdg']
  const PLAYS = { joining: 'waving', gone: 'waving', listening: 'listening', thinking: 'thinking', working: 'working', reading: 'reading', showing: 'showing' }
  const NEAR = { working: 'thinking', reading: 'showing', thinking: 'listening', showing: 'listening', waving: 'listening', laughing: 'listening' }
  const CLIP = /\.(webm|mp4)$/i
  const STATE_FADE = 160, MOUTH_FADE = 50, KEPT_MOVES = 16, MOST_FRAMES = 12
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const once = (el, what, ms) => new Promise((done, fail) => {
    const t = setTimeout(() => end(fail, new Error(what + ' timed out')), ms)
    const ok = () => end(done), bad = () => end(fail, new Error(what + ' failed'))
    function end(f, v) { clearTimeout(t); el.removeEventListener(what, ok); el.removeEventListener('error', bad); f(v) }
    el.addEventListener(what, ok); el.addEventListener('error', bad)
  })
  const pick = list => list[Math.floor(Math.random() * list.length)]

  // The set: every unit fetched once and kept as a blob, stills decoded, clips played from their blob
  let man = null, fps = 25
  const set = { shapes: {}, moves: {}, blink: null, idle: [], states: {} }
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
    const talk = man.talk || {}, shapes = talk.shapes || talk
    set.shapes.rest = await unit(shapes.rest)
    const tries = []
    const maybe = (name, then) => tries.push(unit(name).then(then, e => console.warn('person: left out', name, e.message)))
    for (const s of SHAPES) if (s !== 'rest' && shapes[s]) maybe(shapes[s], u => { set.shapes[s] = u })
    for (const [pair, name] of Object.entries(talk.moves || {})) {
      const [a, b] = pair.split('>')
      if (SHAPES.includes(a) && SHAPES.includes(b) && a !== b && CLIP.test(name)) maybe(name, u => { set.moves[pair] = u })
    }
    if (man.blink) maybe(man.blink, u => { set.blink = u })
    for (const name of (man.idle && man.idle.head) || []) if (CLIP.test(name)) maybe(name, u => { set.idle.push(u) })
    for (const [k, v] of Object.entries(man.states || {})) {
      const st = set.states[k] = { name: k, loop: !(v && v.loop === false), units: [] }
      ;(Array.isArray(v) ? v : (v && v.units) || []).forEach((name, i) => maybe(name, u => { st.units[i] = u }))
    }
    await Promise.all(tries)
    for (const st of Object.values(set.states)) st.units = st.units.filter(Boolean)
  }

  let begun = false, stopped = false, doing = tile.dataset.doing || 'joining'
  window.roomPerson = Promise.race([load().then(() => true), new Promise(done => setTimeout(() => done(false), 10000))])
    .catch(e => { console.warn('person: the 3D Claudopus shows instead:', e.message); return false })
    .then(ok => { if (ok) begin(); return ok })

  // The tile: a stack of the states' stills, two videos taking turns at the clips, and the mouth's canvas; one shows at a time
  let box = null, canvas = null, g = null, top = null, z = 1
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
    for (const st of Object.values(set.states)) for (const u of st.units) if (u.img && !u.img.parentNode) { u.img.dataset.name = u.name; box.append(u.img) }
    for (let i = 0; i < 2; i++) {
      const v = document.createElement('video')
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true
      vids.push(v); box.append(v)
    }
    canvas = document.createElement('canvas')
    canvas.dataset.name = 'mouth'
    g = canvas.getContext('2d')
    box.append(canvas)
    liveCanvas = document.createElement('canvas')
    liveCanvas.dataset.name = 'live'
    lg = liveCanvas.getContext('2d')
    box.append(liveCanvas)
    stage.append(box)
    new ResizeObserver(size).observe(stage)
    size()
    document.addEventListener('visibilitychange', () => {
      if (stopped) return
      if (document.hidden) hush()
      else enter(doing)
    })
    calm.addEventListener('change', () => { if (!stopped && !document.hidden) enter(doing) })
    // rest shows at once, under whatever plays first while it loads
    still('rest')
    put(canvas, 0)
    enter(doing)
    faceWatch()
    requestAnimationFrame(() => setTimeout(prepare, 300))
  }
  function size() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(stage.clientWidth * ratio), h = Math.round(stage.clientHeight * ratio)
    if (!w || !h || (canvas.width === w && canvas.height === h)) return
    canvas.width = w; canvas.height = h
    liveCanvas.width = w; liveCanvas.height = h
    drawn = ''
    if (top === canvas && !talking) still(goal)
    paintLive()
  }

  // What each state plays
  let run = 0, timer = 0, blinkTimer = 0, ticket = 0, count = 0, last = null
  roomBus.addEventListener('doing', e => {
    doing = e.detail
    if (begun && !stopped) enter(doing)
  })
  function hush() {
    run++; ticket++
    clearTimeout(timer); clearTimeout(blinkTimer); stopTalk()
    for (const v of vids) v.pause()
  }
  function enter(d) {
    hush()
    liveShown = false
    if (stopped || document.hidden) return
    if (LIVE.includes(d) && fresh()) {
      liveShown = true
      ticket++
      drawLive()
      return put(liveCanvas, STATE_FADE)
    }
    if (d === 'speaking') return startTalk()
    count = 0
    step(stateOf(d))
    if (d === 'listening') blinkSoon()
    // it waves goodbye, then nothing more runs
    if (d === 'gone') setTimeout(stop, 3500)
  }
  function stateOf(d) {
    let k = PLAYS[d] || 'listening'
    while (k && !(set.states[k] && set.states[k].units.length)) k = NEAR[k]
    return k ? set.states[k] : null
  }
  const pace = () => (800 + Math.random() * 700) * (calm.matches ? 2 : 1)
  function later(ms, then) { const r = run; clearTimeout(timer); timer = setTimeout(() => { timer = 0; if (r === run) then() }, ms) }
  function step(st) {
    const r = run, next = () => { if (r === run) step(st) }
    count++
    const listening = doing === 'listening'
    // now and then, while listening, a small movement of the head
    if (listening && set.idle.length && count > 1 && !calm.matches && Math.random() < 0.3) return playClip(pick(set.idle), STATE_FADE, false, next)
    if (!st) {
      ticket++
      still('rest')
      put(canvas, STATE_FADE)
      if (listening && set.idle.length) later(pace() * 3, next)
      return
    }
    const n = st.units.length
    const u = !st.loop ? st.units[Math.min(count - 1, n - 1)]
      : st.name === 'waving' || n < 3 ? st.units[(count - 1) % n]
      : pick(st.units.filter(x => x !== last))
    last = u
    const more = st.loop ? n > 1 || (listening && set.idle.length) : count < n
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

  // A blink every few seconds while listening, over a still, never over a clip that moves
  function blinkSoon() {
    clearTimeout(blinkTimer)
    const r = run
    blinkTimer = setTimeout(() => { if (r === run) blink() }, (2500 + Math.random() * 3500) * (calm.matches ? 1.5 : 1))
  }
  function blink() {
    const b = set.blink
    if (!b || (top && top.tagName === 'VIDEO') || (b.clip && !b.blobs)) return blinkSoon()
    const back = top, t = ticket, r = run
    const done = () => {
      if (r === run && t === ticket && back && top === canvas) { if (back === canvas) { drawn = ''; still(goal) } else put(back, MOUTH_FADE) }
      blinkSoon()
    }
    if (!b.clip) {
      drawn = ''
      draw('blink', b.img)
      put(canvas, MOUTH_FADE)
      return setTimeout(done, 140)
    }
    const e = framesOf(b), long = Math.max(120, b.blobs.length / fps * 1000), t0 = performance.now()
    put(canvas, 0)
    const frame = () => {
      if (r !== run) return
      const f = Math.min(1, (performance.now() - t0) / long)
      if (e.bitmaps) draw('blink' + Math.round(f * (e.bitmaps.length - 1)), e.bitmaps[Math.round(f * (e.bitmaps.length - 1))])
      if (f < 1) setTimeout(frame, 1000 / fps)
      else done()
    }
    frame()
  }

  // The mouth's canvas, drawn only when what it shows changes
  let drawn = ''
  function draw(key, src, over, alpha) {
    if (key === drawn || !src) return
    try {
      g.globalAlpha = 1
      g.drawImage(src, 0, 0, canvas.width, canvas.height)
      if (over) { g.globalAlpha = alpha; g.drawImage(over, 0, 0, canvas.width, canvas.height); g.globalAlpha = 1 }
      drawn = key
    } catch (e) { drawn = '' }
  }
  const shapeOf = s => { const u = set.shapes[s] || set.shapes.rest; return u.img || u.first || set.shapes.rest.img || set.shapes.rest.first }
  function still(s) { draw('s' + s, shapeOf(s)) }

  // Moves, and any blink or shape that is a clip, become frames once the tile shows: a JPEG each, the size the canvas draws them
  async function prepare() {
    if (stopped) return
    const clips = Object.values(set.moves)
    if (set.blink && set.blink.clip) clips.push(set.blink)
    for (const s of SHAPES) if (set.shapes[s] && set.shapes[s].clip) clips.push(set.shapes[s])
    if (!clips.length) return
    const v = document.createElement('video')
    v.muted = true; v.preload = 'auto'
    const c = new OffscreenCanvas(canvas.width || man.width, canvas.height || man.height), cg = c.getContext('2d')
    for (const u of [...new Set(clips)]) {
      if (stopped) break
      try {
        v.src = u.url
        await once(v, 'loadeddata', 4000)
        const n = Number.isFinite(v.duration) && v.duration > 0 ? Math.max(1, Math.round(v.duration * fps)) : 1
        const at = n <= MOST_FRAMES ? [...Array(n).keys()] : Array.from({ length: MOST_FRAMES }, (_, i) => Math.round(i * (n - 1) / (MOST_FRAMES - 1)))
        const blobs = []
        for (const i of at) {
          v.currentTime = Math.max(0, Math.min((i + 0.5) / fps, v.duration - 0.5 / fps))
          await once(v, 'seeked', 3000)
          cg.drawImage(v, 0, 0, c.width, c.height)
          blobs.push(await c.convertToBlob({ type: 'image/jpeg', quality: 0.9 }))
        }
        u.blobs = blobs
        if (SHAPES.some(s => set.shapes[s] === u)) u.first = await createImageBitmap(blobs[0])
      } catch (e) { console.warn('person: left out', u.name, e.message) }
    }
    v.removeAttribute('src'); v.load()
    tile.dataset.prepared = 'yes'
  }
  // the last few moves played are kept decoded; a move not decoded yet holds its first frame, which is the shape it leaves
  const decoded = new Map()
  function framesOf(u) {
    let e = decoded.get(u.name)
    if (e) { decoded.delete(u.name); decoded.set(u.name, e); return e }
    e = { bitmaps: null }
    decoded.set(u.name, e)
    Promise.all(u.blobs.map(b => createImageBitmap(b))).then(bs => { if (decoded.get(u.name) === e) e.bitmaps = bs; else bs.forEach(b => b.close()) }, () => {})
    for (const [k, old] of decoded) {
      if (decoded.size <= KEPT_MOVES) break
      decoded.delete(k)
      if (old.bitmaps) old.bitmaps.forEach(b => b.close())
    }
    return e
  }

  // The voice's loudness, from the stream room.js passes on 'voice', with the AudioContext room.js already runs where it can
  let analyser = null, source = null, samples = null, own = null
  roomBus.addEventListener('voice', e => {
    if (stopped || !e.detail) return
    try {
      const ctx = typeof audio !== 'undefined' && audio instanceof AudioContext ? audio : own || (own = new AudioContext())
      if (source) source.disconnect()
      if (!analyser || analyser.context !== ctx) { analyser = ctx.createAnalyser(); analyser.fftSize = 512; samples = new Uint8Array(analyser.fftSize) }
      source = ctx.createMediaStreamSource(e.detail)
      source.connect(analyser)
    } catch (err) { analyser = null }
  })
  function loudness() {
    if (!analyser) return 0
    analyser.getByteTimeDomainData(samples)
    let sum = 0
    for (let i = 0; i < samples.length; i++) { const v = samples[i] - 128; sum += v * v }
    return Math.min(1, Math.sqrt(sum / samples.length) / 128 * 5)
  }

  // Letters to mouth shapes: pairs first, a word's silent last e left out, the same shape twice in a row once
  const PAIR = { th: 'th', sh: 'cdg', ch: 'cdg', ee: 'e', oo: 'u', ou: 'o', ph: 'fv', wh: 'u', qu: 'u', ck: 'cdg', ng: 'cdg', gh: null }
  const ONE = { a: 'ai', i: 'ai', e: 'e', y: 'e', o: 'o', u: 'u', w: 'u', q: 'u', r: 'o', m: 'mbp', b: 'mbp', p: 'mbp', f: 'fv', v: 'fv',
    l: 'l', t: 'l', d: 'l', n: 'l', c: 'cdg', g: 'cdg', k: 'cdg', j: 'cdg', s: 'cdg', x: 'cdg', z: 'cdg' }
  const WEIGHT = { ai: 1.3, e: 1.3, o: 1.3, u: 1.3, mbp: 1, fv: 1, l: 0.8, th: 0.8, cdg: 0.8 }
  // what goes first when there is too little time for every shape: the least seen
  const KEEP = { cdg: 0, l: 1, th: 2, e: 3, u: 4, o: 4, ai: 5, fv: 5, mbp: 6 }
  function shapesOf(text) {
    const out = []
    const add = s => { if (!out.length || out[out.length - 1] !== s) out.push(s) }
    for (const word of text.toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/)) {
      for (let i = 0; i < word.length; i++) {
        const c = word[i], two = PAIR[word.substr(i, 2)]
        if (c >= '0' && c <= '9') { add('ai'); continue }
        if (two !== undefined) { if (two) add(two); i++; continue }
        if (c === 'e' && i === word.length - 1 && word.length > 3 && !/[aeiouy]/.test(word[i - 1])) continue
        if (ONE[c]) add(ONE[c])
      }
    }
    return out
  }
  function thin(shapes, ms) {
    while (shapes.length > 1 && ms / shapes.length < 55) {
      let worst = 0
      shapes.forEach((s, i) => { if (KEEP[s] < KEEP[shapes[worst]]) worst = i })
      shapes.splice(worst, 1)
      for (let i = shapes.length - 1; i > 0; i--) if (shapes[i] === shapes[i - 1]) shapes.splice(i, 1)
    }
    return shapes
  }

  // The words, as shapes on the session's timeline; offset turns it into this page's clock
  let queue = [], lastEnd = 0, lastText = '', offset = null, onsetAt = -1e9, aligned = true, everAligned = false
  roomBus.addEventListener('words', e => {
    const w = e.detail || {}
    if (w.who !== 'claudopus' || typeof w.delta !== 'string' || stopped) return
    const now = performance.now()
    let start = Number(w.start), end = Number(w.end)
    if (!Number.isFinite(start) || (start === 0 && lastEnd > 0)) start = lastEnd
    const shapes = shapesOf(w.delta)
    const lead = !lastEnd || start - lastEnd >= 150 || /[.,!?;:]\s*$/.test(lastText)
    lastText = w.delta
    if (!shapes.length) return
    const weight = shapes.reduce((a, s) => a + WEIGHT[s], 0)
    if (!(end > start)) end = start + weight * 70
    thin(shapes, end - start)
    const total = shapes.reduce((a, s) => a + WEIGHT[s], 0)
    // a piece takes over from what was guessed past its start
    queue = queue.filter(v => v.at < start)
    let at = start
    shapes.forEach((s, i) => { const len = (end - start) * WEIGHT[s] / total; queue.push({ at, len, shape: s, lead: lead && i === 0 }); at += len })
    lastEnd = Math.max(lastEnd, end)
    align()
    if (offset === null) offset = now - start
  })
  // Where the voice starts after a silence, the phrase nearest then starts now: within 1.5 s the first time, then 0.7 s
  function align() {
    if (aligned || performance.now() - onsetAt > 1500) return
    let best = null, gap = everAligned ? 700 : 1500
    for (const v of queue) {
      if (!v.lead || v.said) continue
      const d = offset === null ? 0 : Math.abs(offset + v.at - onsetAt)
      if (d < gap || (offset === null && !best)) { best = v; gap = d }
    }
    if (!best) return
    offset = onsetAt - best.at
    aligned = everAligned = true
  }

  // Speaking: every 20 ms the shape due now, by the words while the voice is loud, rest while it is quiet
  let talking = false, talkTimer = 0, goal = 'rest', from = 'rest', t0 = 0, dur = 0, move = null
  let loudAt = -1e9, quietFrom = -1e9, wasLoud = false, guessed = '', guessedAt = 0
  function startTalk() {
    talking = true
    ticket++
    from = goal = 'rest'; move = null; dur = 0; drawn = ''
    wasLoud = false; quietFrom = -1e9
    still('rest')
    tile.dataset.mouth = 'rest'
    put(canvas, STATE_FADE)
    tick()
  }
  function stopTalk() { talking = false; clearTimeout(talkTimer); talkTimer = 0 }
  function tick() {
    talkTimer = 0
    if (!talking || stopped || document.hidden) return
    const now = performance.now(), want = due(now)
    if (want.shape !== goal) change(want.shape, want.slot, now)
    paint(now)
    talkTimer = setTimeout(tick, 20)
  }
  function due(now) {
    const level = loudness()
    if (level > 0.06) loudAt = now
    const loud = now - loudAt < 60
    if (loud && !wasLoud && now - quietFrom >= 250) { onsetAt = now; aligned = false; align() }
    if (!loud && wasLoud) quietFrom = now
    wasLoud = loud
    if (!loud) return { shape: 'rest', slot: 120 }
    if (offset !== null) {
      const t = now - offset
      while (queue.length && queue[0].at + queue[0].len < t - 3000) queue.shift()
      for (const v of queue) if (v.at <= t && t < v.at + v.len) { v.said = true; return { shape: v.shape, slot: v.len } }
    }
    // no words for this moment: a shape by how loud it is, held a little so it doesn't flicker
    const s = level > 0.5 ? 'ai' : level > 0.25 ? 'e' : 'cdg'
    if (s !== guessed && now - guessedAt > 90) { guessed = s; guessedAt = now }
    return { shape: guessed || s, slot: 100 }
  }
  function change(to, slot, now) {
    from = goal
    goal = to
    t0 = now
    tile.dataset.mouth = to
    const m = !calm.matches && set.moves[from + '>' + to]
    move = m && m.blobs ? framesOf(m) : null
    dur = calm.matches ? 0 : move ? Math.max(40, Math.min(300, slot * 0.75)) : MOUTH_FADE
  }
  function paint(now) {
    const f = dur ? Math.min(1, (now - t0) / dur) : 1
    if (f >= 1) return still(goal)
    if (move) {
      const b = move.bitmaps
      if (!b) return still(from)
      const i = Math.round(f * (b.length - 1))
      return draw('m' + from + '>' + goal + i, b[i])
    }
    draw('f' + from + '>' + goal + Math.round(f * 6), shapeOf(from), shapeOf(goal), Math.round(f * 6) / 6)
  }

  // The live face's frames: one JPEG after another from face/live (multipart, each part with its Content-Length), the newest kept
  // and drawn while the tile shows them, one decoded at a time; a stream that ends is asked for again while the face is on
  const LIVE = ['listening', 'speaking'], STALE = 1500
  let faceOn = false, liveCanvas = null, lg = null, liveShown = false, liveAt = -1e9, liveAbort = null, liveTimer = 0
  let newest = null, decoding = false, liveBitmap = null
  roomBus.addEventListener('face', e => {
    faceOn = !!(e.detail && e.detail.on)
    if (begun && !stopped) faceWatch()
  })
  const fresh = () => performance.now() - liveAt < STALE
  function faceWatch() {
    if (faceOn && !liveAbort) readFrames()
    if (!faceOn && liveAbort) { liveAbort.abort(); liveAbort = null }
    if (!liveTimer) liveTimer = setInterval(liveCheck, 300)
  }
  // the frames came or stopped: the tile changes to what it should show
  function liveCheck() {
    if (stopped || document.hidden) return
    if ((LIVE.includes(doing) && fresh()) !== liveShown) enter(doing)
  }
  async function readFrames() {
    const ctl = new AbortController()
    liveAbort = ctl
    try {
      const r = await fetch('face/live?' + Date.now(), { signal: ctl.signal, cache: 'no-store' })
      if (!r.ok || !r.body) throw new Error('no frames: ' + r.status)
      const reader = r.body.getReader(), text = new TextDecoder()
      let buf = new Uint8Array(0)
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        const more = new Uint8Array(buf.length + value.length)
        more.set(buf); more.set(value, buf.length); buf = more
        for (;;) {
          let head = -1
          for (let i = 0; i + 3 < Math.min(buf.length, 600); i++) if (buf[i] === 13 && buf[i + 1] === 10 && buf[i + 2] === 13 && buf[i + 3] === 10) { head = i; break }
          if (head < 0) break
          const m = /content-length:\s*(\d+)/i.exec(text.decode(buf.subarray(0, head))), at = head + 4
          if (!m) { buf = buf.subarray(at); continue }
          if (buf.length < at + Number(m[1])) break
          gotFrame(buf.slice(at, at + Number(m[1])))
          buf = buf.subarray(at + Number(m[1]))
        }
      }
    } catch (e) { if (e.name !== 'AbortError') console.warn('person: the live face:', e.message) }
    if (liveAbort !== ctl) return
    liveAbort = null
    setTimeout(() => { if (faceOn && !stopped && !liveAbort) readFrames() }, 2000)
  }
  function gotFrame(bytes) {
    const was = fresh()
    liveAt = performance.now()
    newest = bytes
    if (!was) liveCheck()
    drawLive()
  }
  function drawLive() {
    if (decoding || !newest || !liveShown || document.hidden) return
    const bytes = newest
    newest = null
    decoding = true
    createImageBitmap(new Blob([bytes], { type: 'image/jpeg' })).then(b => {
      if (liveBitmap) liveBitmap.close()
      liveBitmap = b
      paintLive()
    }, () => {}).finally(() => { decoding = false; drawLive() })
  }
  // the frame fills the tile, cut at its sides or top and bottom where its shape differs
  function paintLive() {
    const b = liveBitmap
    if (!b || !liveCanvas || !liveCanvas.width) return
    const s = Math.max(liveCanvas.width / b.width, liveCanvas.height / b.height), w = b.width * s, h = b.height * s
    lg.drawImage(b, (liveCanvas.width - w) / 2, (liveCanvas.height - h) / 2, w, h)
  }

  // The end of the call: nothing more runs
  function stop() {
    stopped = true
    hush()
    clearInterval(liveTimer)
    if (liveAbort) { liveAbort.abort(); liveAbort = null }
    try { if (source) source.disconnect(); if (own) own.close() } catch (e) {}
    source = analyser = null
  }
})()
