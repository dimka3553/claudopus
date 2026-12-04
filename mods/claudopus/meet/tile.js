// Claudopus in its tile of the meeting room, in 3D (octo3d.js): it follows room.js's roomBus. Speaking, its head and mouth move
// with how loud its own voice is; listening, it turns to you and keeps still; thinking, its arms work; showing, it looks towards
// the board; joining and leaving, it waves. Where the browser has no WebGL 2 the tile keeps the flat art room.js shows.
// It draws only while the window shows, at most 30 frames a second (15 while it keeps still), and stops at the call's end.
// It starts only where Claudopus can't show as a person (person.js, which says so in window.roomPerson).
function octoTile() {
  'use strict'
  const tile = document.getElementById('octo')
  const stage = tile && tile.querySelector('.stage')
  if (!stage || !window.createOcto || typeof roomBus === 'undefined') return
  const canvas = document.createElement('canvas')
  canvas.className = 'octo3d'
  canvas.setAttribute('aria-hidden', 'true')
  stage.append(canvas)
  let octo = null
  try { octo = window.createOcto(canvas) } catch (e) { octo = null }
  if (!octo) return canvas.remove()
  tile.classList.add('is-3d')

  const still = matchMedia('(prefers-reduced-motion: reduce)')
  // under 860 px the board is below the tile, not to its right (room.css)
  const narrow = matchMedia('(max-width: 860px)')
  // How it stands in each state: which way it turns (yaw, to the right is more), how far it leans over (pitch), where its eyes
  // look, how fast its arms move, how busy they are and whether it waves
  const POSE = {
    joining: { yaw: 0, pitch: .3, look: [0, 1], pace: 1, work: 0, wave: 1 },
    listening: { yaw: .62, pitch: .3, look: [1, 1], pace: .25, work: 0, wave: 0 },
    speaking: { yaw: .12, pitch: .28, look: [1, 1], pace: 1, work: 0, wave: 0 },
    thinking: { yaw: -.05, pitch: .52, look: [0, 0], pace: 1.6, work: 1, wave: 0 },
    showing: { yaw: .95, pitch: .4, look: [1, 0], pace: .6, work: 0, wave: 0 },
    showingBelow: { yaw: .15, pitch: .78, look: [1, 0], pace: .6, work: 0, wave: 0 },
    gone: { yaw: 0, pitch: .3, look: [0, 1], pace: 0, work: 0, wave: 0 },
  }
  let doing = tile.dataset.doing || 'joining'
  const now = { yaw: 0, pitch: .3, work: 0, wave: 1 }
  let clock = 0, level = 0, last = 0, timer = 0, frame = 0, drawn = ''

  // How loud its own voice is, from the stream room.js passes on 'voice', with the AudioContext room.js already runs where it can
  let analyser = null, source = null, samples = null, own = null
  roomBus.addEventListener('voice', e => {
    if (doing === 'gone' || !e.detail) return
    try {
      const ctx = typeof audio !== 'undefined' && audio instanceof AudioContext ? audio : own || (own = new AudioContext())
      if (source) source.disconnect()
      if (!analyser || analyser.context !== ctx) { analyser = ctx.createAnalyser(); analyser.fftSize = 512; samples = new Uint8Array(analyser.fftSize) }
      source = ctx.createMediaStreamSource(e.detail)
      source.connect(analyser)
    } catch (err) { analyser = null }
    wake()
  })
  const loudness = () => {
    if (!analyser) return 0
    analyser.getByteTimeDomainData(samples)
    let sum = 0
    for (let i = 0; i < samples.length; i++) { const v = samples[i] - 128; sum += v * v }
    return Math.min(1, Math.sqrt(sum / samples.length) / 128 * 5)
  }

  roomBus.addEventListener('doing', e => {
    doing = e.detail
    if (doing === 'gone') {
      // one last calm frame, then nothing more runs
      try { if (source) source.disconnect(); if (own) own.close() } catch (err) {}
      source = null; analyser = null
      level = 0
      Object.assign(now, POSE.gone)
      draw(0)
      clearTimeout(timer); cancelAnimationFrame(frame); timer = frame = 0
      return
    }
    wake()
  })

  const size = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio)
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; drawn = '' }
  }
  new ResizeObserver(() => { size(); if (!timer && !frame) draw(0) }).observe(canvas)

  function pose() { return POSE[doing === 'showing' && narrow.matches ? 'showingBelow' : doing] || POSE.joining }

  function draw(dt) {
    const p = pose(), calm = still.matches
    // the arms' own clock runs at the state's pace, so listening slows them to almost still; reduced motion stops them
    if (!calm) clock += dt * p.pace
    const ease = calm ? 1 : 1 - Math.exp(-dt * 4)
    let moving = false
    for (const k of ['yaw', 'pitch', 'work', 'wave']) {
      const target = k === 'yaw' && doing === 'speaking' && !calm ? p.yaw + .1 * Math.sin(clock * .7) : p[k]
      now[k] += (target - now[k]) * ease
      if (Math.abs(target - now[k]) > .004) moving = true
    }
    // the voice opens its mouth at once and lets it close a little slower; it is heard only while it speaks
    const heard = doing === 'gone' ? 0 : loudness()
    level = Math.max(heard, level * (calm ? 0 : Math.exp(-dt * 9)))
    const mouth = calm ? Math.round(level * 3) / 3 : level
    const state = [now.yaw, now.pitch, now.work, now.wave, clock, mouth].map(v => v.toFixed(3)).join()
    if (state !== drawn) {
      octo.draw({
        t: clock, yaw: now.yaw, pitch: now.pitch, zoom: 1.12, look: p.look, mouth,
        swell: calm ? 0 : level * .07, work: now.work, wave: calm ? 0 : now.wave,
      })
      drawn = state
    }
    return moving || level > .01
  }

  // The loop: one frame at a time, a timer then the browser's next paint, and none while the window is hidden or the call ended
  function tick(at) {
    frame = 0
    const dt = last ? Math.min(.1, (at - last) / 1000) : 0
    last = at
    const busy = draw(dt)
    if (doing === 'gone' || document.hidden) return
    // with reduced motion it wakes only to follow the voice or to settle into a new state
    if (still.matches && !busy && doing !== 'speaking') return
    const fast = busy || doing === 'speaking' || doing === 'thinking' || doing === 'joining'
    timer = setTimeout(() => { timer = 0; frame = requestAnimationFrame(tick) }, still.matches ? 100 : fast ? 1000 / 30 : 1000 / 15)
  }
  function wake() {
    if (timer || frame || doing === 'gone' || document.hidden) return
    last = 0
    frame = requestAnimationFrame(tick)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { clearTimeout(timer); cancelAnimationFrame(frame); timer = frame = 0 } else wake()
  })
  still.addEventListener('change', wake)
  narrow.addEventListener('change', wake)
  // the GPU can take the canvas back; the flat art is still under it
  canvas.addEventListener('webglcontextlost', () => { tile.classList.remove('is-3d'); canvas.remove(); doing = 'gone' })

  size()
  wake()
}
;(window.roomPerson || Promise.resolve(false)).then(shown => { if (!shown) octoTile() })
