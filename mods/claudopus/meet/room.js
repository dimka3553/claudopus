// The meeting room's page: a call with Claudopus's voice, OpenAI's GPT Live over WebRTC. The page never holds a key: it hands
// its connection offer to the room's server, which starts the session with OpenAI and gives back only OpenAI's answer. The voice
// talks and listens; whatever needs thinking it hands to Claude ("client delegation"), through the server, and Claude's words
// come back here to be said. Everything said is kept by the server in the meeting's folder.
'use strict'
const $ = id => document.getElementById(id)
const post = (what, data) => fetch(what, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data || {}) })

// What the room is doing, for the tile and the board, on roomBus: 'doing' with one of joining, listening, speaking, thinking
// (Claude was handed something), working (and has said what it is doing), reading (and shows its screen), showing, gone; 'voice'
// with the stream of Claudopus's voice once it arrives; 'words' with each piece of what is said, { who, delta, start, end } (ms
// on the session's timeline); 'sees' with a picture of the board as a data URL; 'face' with { on, lag } as the live face comes
// and goes (face.py)
const roomBus = new EventTarget()
const tell = (kind, detail) => roomBus.dispatchEvent(new CustomEvent(kind, { detail }))
// Claudopus looks towards the board for a few seconds when a picture lands there or it draws
let showingUntil = 0
function showing(ms) { showingUntil = Date.now() + (ms || 4000); mood(); setTimeout(mood, (ms || 4000) + 50) }

const SAY_MOST = 1500      // characters in one piece for the voice: OpenAI takes at most 500 tokens at a time
const TURN_GAP = 1800      // ms of silence after which the same speaker's words start a new line
let room = {}
let pc = null, dc = null, mic = null, micTrack = null, started = false
let speaking = false, hearing = false, muted = false
const handed = new Set()   // what the voice handed Claude and Claude has not answered yet
let startedAt = Date.now(), ending = false, reconnecting = false, tries = 0, closing = null, seconds = 0

// What shows
function link(text, how) { const l = $('link'); l.textContent = text; l.className = 'link ' + (how || '') }
function octo(doing) {
  const t = $('octo'), was = t.dataset.doing
  if (was === doing) return
  t.dataset.doing = doing
  tell('doing', doing)
  $('octo-art').src = 'art/' + ({ thinking: 'working', joining: 'wave', gone: 'wave' }[doing] || 'happy') + '.svg'
  $('octo-doing').textContent = { joining: 'Joining', listening: 'Listening', speaking: 'Speaking', thinking: 'Thinking', working: 'Working', reading: 'Showing its screen', showing: 'Showing', gone: 'Left the call' }[doing] || ''
}
function mood() {
  if (ending) return octo('gone')
  if (!started) return octo('joining')
  const busy = handed.size > 0
  $('work').classList.toggle('busy', busy && !!$('work-now').textContent)
  octo(Date.now() < showingUntil ? 'showing' : speaking ? 'speaking' : busy && sharing ? 'reading' : busy && Date.now() - lastStep < 60000 ? 'working' : busy ? 'thinking' : 'listening')
  $('you-doing').textContent = muted ? 'Muted' : hearing ? 'Speaking' : ''
  $('picture').disabled = !started
}
// The middle of the room shows the talk by default: both sides, in order, as it is said, and woven in, what Claudopus's work
// gives the voice to say or to know, so you see what it draws on. A picture or diagram put on the board, or Claudopus's screen,
// takes its place while it is shown, and the talk comes back after: when the screen goes back, when the board starts a clean
// page, or once nothing new has come to the board for a minute and nothing waits to be shown. Board opens the board for you,
// and it stays until you press Talk
const BACK_TO_TALK = 60000
let onBoard = false, boardMine = false, backTimer = 0
function middle(board, mine) {
  onBoard = board
  boardMine = board && !!mine
  $('board').classList.toggle('talking', !board)
  $('show-talk').setAttribute('aria-pressed', String(!board))
  $('show-board').setAttribute('aria-pressed', String(board))
  clearTimeout(backTimer)
  if (board && !boardMine) backTimer = setTimeout(backToTalk, BACK_TO_TALK)
  if (!board) { const t = $('talk'); t.scrollTop = t.scrollHeight }
}
function backToTalk() {
  if (!onBoard || boardMine || ending) return
  if (stage.length || staging || speaking) { backTimer = setTimeout(backToTalk, 2000); return }
  middle(false)
}
// Something new on the board (a page kept after a change) keeps it up a minute more
roomBus.addEventListener('sees', () => { if (onBoard && !boardMine) { clearTimeout(backTimer); backTimer = setTimeout(backToTalk, BACK_TO_TALK) } })
// The talk follows the newest line, unless you scrolled up to read
function follow(change) {
  const t = $('talk'), near = t.scrollHeight - t.scrollTop - t.clientHeight < 60
  change()
  $('talk-none').hidden = $('talk-lines').children.length > 0
  if (near) t.scrollTop = t.scrollHeight
}
const talkLines = new Map()   // seq: its line in the talk
function talkLine(seq, who, text) {
  follow(() => {
    let li = talkLines.get(seq)
    if (!li) {
      li = el('li', 'by-' + who)
      li.append(el('b', null, who === 'you' ? 'You' : 'Claudopus'), el('span'))
      talkLines.set(seq, li)
      $('talk-lines').append(li)
    }
    li.lastChild.textContent = text
  })
}
// What Claudopus's work gives the voice: a few lines of it, the whole on a press
function talkNote(text) {
  follow(() => {
    const li = el('li', 'note'), head = el('b', null, 'From Claudopus\'s work')
    head.prepend(icon('work'))
    const words = el('span', null, text)
    li.append(head, words)
    li.title = 'Show all of it'
    li.onclick = () => { if (!getSelection().toString()) li.classList.toggle('open') }
    $('talk-lines').append(li)
  })
}
function list(ol, items, show, none) {
  const had = ol.children.length
  ol.textContent = ''
  items.forEach((d, i) => {
    const li = document.createElement('li')
    li.append(...show(d))
    if (i >= had && room.shown) li.className = 'new'
    ol.append(li)
  })
  $(none).hidden = items.length > 0
}
function decisions(items) {
  list($('decisions'), items, d => {
    const b = document.createElement('b'), s = document.createElement('span')
    b.textContent = d.answer
    s.textContent = d.question
    return [b, s]
  }, 'no-decisions')
  $('decisions-count').textContent = items.length || ''
  room.shown = true
}
function todos(items) {
  list($('todos'), items, t => [t.text], 'no-todos')
  $('todos-head').hidden = !items.length
  $('todos-count').textContent = items.length || ''
}
function cover(text, button, action) {
  $('cover').hidden = !text
  $('cover-text').textContent = text || ''
  const b = $('cover-button')
  b.hidden = !button
  b.textContent = button || ''
  b.onclick = action || null
}
setInterval(() => {
  const s = Math.floor((Date.now() - startedAt) / 1000)
  $('clock').textContent = (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0')
}, 1000)

// A ring that moves with how loud a stream (or a node of the page's sound) is; it also tells when someone is speaking, as GPT
// Live sends no such event
let audio = null
function meter(stream, tile, onLoud) {
  audio = audio || new AudioContext()
  const a = audio.createAnalyser()
  a.fftSize = 512
  ;(stream instanceof MediaStream ? audio.createMediaStreamSource(stream) : stream).connect(a)
  const buf = new Uint8Array(a.fftSize), stage = tile.querySelector('.stage')
  let level = 0, loudAt = 0, loud = false
  const tick = () => {
    if (ending) return
    a.getByteTimeDomainData(buf)
    let sum = 0
    for (const v of buf) sum += (v - 128) * (v - 128)
    const rms = Math.sqrt(sum / buf.length) / 128
    level = Math.max(Math.min(1, rms * 5), level * 0.85)
    stage.style.setProperty('--level', level.toFixed(3))
    const now = performance.now()
    if (rms > 0.02) loudAt = now
    const was = loud
    loud = now - loudAt < 500
    if (loud !== was) onLoud(loud)
    requestAnimationFrame(tick)
  }
  tick()
}

// What is said: OpenAI sends each side's words in pieces, timed from the start of the session; the page makes lines of them
let seq = 0, turns = {}, lastWho = ''
function words(who, delta, start, end) {
  tell('words', { who, delta, start, end })
  const t = turns[who], other = turns[who === 'you' ? 'claudopus' : 'you']
  // A new line when the other side spoke since, or after a pause
  if (!t || (other && other.start > t.end) || start - t.end > TURN_GAP) turns[who] = { seq: seq++, text: '', start, end: start }
  const now = turns[who]
  now.text += delta
  now.end = Math.max(now.end, end || start)
  lastWho = who
  talkLine(now.seq, who, now.text.trim())
  keep(who)
}
const keeping = {}
function keep(who, atOnce) {
  clearTimeout(keeping[who])
  const send = () => { const t = turns[who]; if (t && t.text.trim()) post('line', { seq: t.seq, who, text: t.text.trim() }) }
  if (atOnce) return send()
  keeping[who] = setTimeout(send, 700)
}

// The voice's events
let sent = 0
function send(o) { if (dc && dc.readyState === 'open') dc.send(JSON.stringify(Object.assign({ event_id: 'room_' + (++sent) }, o))) }
function onEvent(e) {
  switch (e.type) {
    case 'session.started':
      started = true
      tries = 0
      reconnecting = false
      link('Connected', 'on')
      $('mute').disabled = false
      if (muted) send({ type: 'session.input_audio.mute' })
      mood()
      break
    case 'session.input_transcript.delta': words('you', e.delta || '', e.start_ms || 0, e.end_ms); break
    case 'session.output_transcript.delta': faceWords(e); heardLater(() => words('claudopus', e.delta || '', e.start_ms || 0, e.end_ms)); break
    case 'session.delegation.created': {
      // OpenAI sends no words with it: the server hands Claude what was said last, so the words said so far go first
      const id = e.delegation && e.delegation.id
      if (!id) break
      handed.add(id)
      mood()
      setTimeout(() => { keep('you', true); keep('claudopus', true); setTimeout(() => post('delegate', { id }), 150) }, 400)
      break
    }
    case 'session.usage.updated':
      seconds = (e.usage && e.usage.seconds) || seconds
      post('usage', { seconds })
      break
    case 'session.closed':
      if (e.usage && e.usage.seconds) post('usage', { seconds: e.usage.seconds })
      if (closing) closing()
      else if (!ending) lost(e.reason === 'expired' ? 'expired' : 'the connection dropped')
      break
    case 'error':
      console.warn('voice:', e.error && (e.error.code || e.error.message))
      break
  }
}

// Claude's words: said by the voice in its own words, or given to it to know without saying them
// What Claude is doing: each step it names shows under the tile, and the voice knows it, so it can say what Claude is up to
let lastStep = 0, sharing = false
function step(text, steps) {
  lastStep = Date.now()
  $('work').hidden = false
  $('work-now').textContent = text
  const ol = $('work-steps')
  ol.textContent = ''
  for (const one of (steps || []).slice(0, -1).reverse()) {
    const li = document.createElement('li'), t = document.createElement('time'), w = document.createElement('span')
    t.textContent = one.at
    w.textContent = one.text
    li.append(t, w)
    ol.append(li)
  }
  send({ type: 'session.thinking.append', delegation_id: null, content: 'You are now: ' + text + '. If there is a pause, you can say in a few words what you are doing.' })
  mood()
}
// The meeting's own task as Claudopus's panel shows it: its to-dos (the one under way marked), its note, its commands with how far
// each has got, and its helpers; the voice hears what it is now doing, so it can say so in a pause
let card = null, cardDoing = ''
const STAGE = { working: 'Working', waiting: 'Waiting', delivered: 'Delivered', done: 'Done', stopped: 'Stopped', failed: 'Failed', interrupted: 'Interrupted' }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e }
// One of the page's own icons (room.html draws them once), by name
const SVG = 'http://www.w3.org/2000/svg'
function icon(name, cls) {
  const s = document.createElementNS(SVG, 'svg'), u = document.createElementNS(SVG, 'use')
  s.setAttribute('class', 'ic' + (cls ? ' ' + cls : ''))
  s.setAttribute('aria-hidden', 'true')
  u.setAttribute('href', '#i-' + name)
  s.append(u)
  return s
}
// The mark of each stage and of each to-do; a ring moves round the to-do under way
const STAGE_ICON = { working: 'dot', waiting: 'dot', delivered: 'half', done: 'check', stopped: 'square', failed: 'x', interrupted: 'pause' }
const TODO_ICON = { open: 'open', doing: 'ring', done: 'check', dropped: 'x' }
function cardView(c, small) {
  const box = el('div', 'card' + (small ? ' helper' : '') + ' ' + (c.status || 'working'))
  const items = c.items || []
  const edge = el('div', 'edge')
  for (const i of items.length ? items : [{ state: 'doing' }]) edge.append(el('span', i.state))
  const body = el('div', 'body')
  const at = items.findIndex(i => i.state === 'doing')
  const head = el('div', 'head')
  const line = el('span', 'stage', (STAGE[c.status] || c.status || '') + (at >= 0 ? ' · to-do ' + (at + 1) + ' of ' + items.length : ''))
  line.prepend(icon(STAGE_ICON[c.status || 'working'] || 'dot'))
  head.append(el('span', 'title', c.title || 'Claudopus'), line)
  body.append(head)
  if (items.length && !small) {
    const ul = el('ul', 'todos')
    for (const i of items) { const li = el('li', i.state), mark = el('i'); mark.append(icon(TODO_ICON[i.state] || 'open', i.state === 'doing' ? 'spin' : '')); li.append(mark, el('span', null, i.text)); ul.append(li) }
    body.append(ul)
  } else if (at >= 0) body.append(el('p', 'doing-now', items[at].text))
  if (c.note) body.append(el('p', 'note', c.note))
  for (const j of c.jobs || []) {
    const row = el('div', 'job')
    row.append(el('span', 'what', j.what || 'A command'))
    const pct = j.pct != null ? j.pct : (j.total ? Math.round(100 * (j.done || 0) / j.total) : null)
    if (pct != null) { const bar = el('span', 'bar'); const fill = el('span'); fill.style.width = Math.max(2, Math.min(100, pct)) + '%'; bar.append(fill); row.append(bar) }
    if (j.latest) row.append(el('span', 'latest', j.latest))
    body.append(row)
  }
  if (!small && (c.helpers || []).length) { const hs = el('div', 'helpers'); for (const h of c.helpers) hs.append(cardView(h, true)); body.append(hs) }
  box.append(edge, body)
  return box
}
function showCard(c) {
  card = c
  const host = $('work-card')
  host.textContent = ''
  host.hidden = !c
  if (c) { host.append(cardView(c)); $('work').hidden = false }
  const doing = c && ((c.items || []).find(i => i.state === 'doing') || {}).text || ''
  if (doing && doing !== cardDoing) send({ type: 'session.thinking.append', delegation_id: null, content: 'You are now working on: ' + doing + '. If there is a pause, you can say in a few words what you are doing.' })
  cardDoing = doing
  mood()
}
// Claude's screen: what it is looking at or built, shown in place of the talk and the board until it goes back or you press Back
// to the talk, which brings the talk back:
// a picture, or its live browser (e.live), whose frames come from the room as they change, with its pointer drawn over them
let liveOn = false
function screen(e) {
  sharing = !e.off
  $('screen').hidden = !sharing
  $('main').classList.toggle('sharing', sharing)
  const wasLive = liveOn
  liveOn = sharing && !!e.live
  $('screen-view').classList.toggle('is-live', liveOn)
  $('live').hidden = !liveOn
  $('screen-pic').hidden = liveOn
  if (!liveOn && wasLive) $('live-pic').removeAttribute('src')
  if (!sharing) middle(false)
  if (liveOn && !wasLive) {
    $('live-wait').hidden = false
    $('live-wait').textContent = 'Opening ' + (e.title || 'the page')
  }
  if (liveOn && e.size) browserEvent({ size: e.size })
  if (sharing) {
    if (!liveOn) {
      $('screen-pic').src = e.url
      $('screen-pic').alt = e.title || 'Claudopus\'s screen'
    }
    if (!liveOn || !wasLive) $('screen-title').textContent = e.title || ''
    if (!liveOn || !wasLive) send({ type: 'session.thinking.append', delegation_id: null, content: liveOn ? 'You are showing your browser live: ' + (e.title || 'a web page') + '.' : 'You are showing your screen: ' + (e.title || 'a picture') + '.' })
  }
  mood()
}
// What Claude's browser is doing: its size, where its pointer glides and clicks, and the page it is on
let liveSize = [1024, 700]
function browserEvent(e) {
  if (e.size) {
    liveSize = e.size
    $('live').style.setProperty('--aspect', String(e.size[0] / e.size[1]))
    // the browser is open now: its frames are asked for once, and again if they stop
    if (liveOn && !$('live-pic').getAttribute('src')) $('live-pic').src = 'browser/live?' + Date.now()
  }
  if (e.pointer) {
    const p = $('pointer')
    p.style.setProperty('--glide', (e.ms || 0) + 'ms')
    p.style.left = (100 * e.pointer[0] / liveSize[0]) + '%'
    p.style.top = (100 * e.pointer[1] / liveSize[1]) + '%'
  }
  if (e.click) {
    const r = document.createElement('div')
    r.className = 'ripple'
    r.style.left = (100 * e.click[0] / liveSize[0]) + '%'
    r.style.top = (100 * e.click[1] / liveSize[1]) + '%'
    $('live').append(r)
    setTimeout(() => r.remove(), 700)
  }
  if (e.page && liveOn) $('screen-title').textContent = e.page.title ? e.page.title + ' · ' + e.page.url : e.page.url
}

// The shared screen, as a person presents: one thing at a time. Everything that changes what you see (a picture or a diagram on
// the board, a ring round something, Claude's screen, a step in its browser) comes as a 'board' event and waits its turn here,
// in the order it came: each stays at least HOLD and until the voice has been quiet a moment, then the next comes. Going back
// to the board and a clean page are no new thing to look at, so what follows them comes at once. The room's server hears what
// was done (pages/did) once it is shown, and the command that asked for it ends with that line
const HOLD = 6000, QUIET = 1200, QUIET_MOST = 20000
const stage = []
let staging = false, shownAt = 0, quietSince = 0, sayingSoon = 0
const wait = ms => new Promise(ok => setTimeout(ok, ms))
function onStage(e) { stage.push(e); if (!staging) runStage() }
async function turnCome() {
  const came = Date.now()
  for (;;) {
    const now = Date.now()
    if (ending) return
    const quiet = !speaking && now - quietSince >= QUIET && now >= sayingSoon
    // the voice is waited for, but not for ever
    if (now - shownAt >= HOLD && (quiet || now - Math.max(came, shownAt + HOLD) >= QUIET_MOST)) return
    await wait(150)
  }
}
async function boardReady() {
  for (const end = Date.now() + 30000; !(window.roomBoard && roomBoard.ready());) {
    if (Date.now() > end) throw new Error('the board did not load in the room\'s window')
    await wait(100)
  }
}
async function perform(e) {
  if (e.do === 'screen') {
    screen(e.off ? { off: true } : e)
    return e.off ? 'back to the talk' : 'showing ' + (e.title || 'a picture')
  }
  if (e.do === 'browser') {
    screen({ live: true, title: e.title })
    const area = $('screen-view').getBoundingClientRect()
    const r = await post('browser/go', { id: e.id, w: Math.round(area.width), h: Math.round(area.height) })
    const j = await r.json().catch(() => ({}))
    $('live-wait').hidden = true
    if (!r.ok) throw new Error(j.error || 'the browser did not answer')
    return j.text
  }
  // The board's: shown in place of the talk and of Claude's screen, whose browser stays open out of sight; a clean page brings
  // the talk back
  if (sharing) screen({ off: true })
  await boardReady()
  if (e.do !== 'page') middle(true)
  const did = await roomBoard.run(e)
  if (e.do === 'page') middle(false)
  return did
}
async function runStage() {
  staging = true
  while (stage.length && !ending) {
    await turnCome()
    const e = stage.shift()
    let ok = true, text = ''
    try { text = await perform(e) } catch (err) { ok = false; text = String((err && err.message) || err) }
    post('pages/did', { id: e.id, ok, text }).catch(() => {})
    if (e.do === 'page' || (e.do === 'screen' && e.off)) shownAt = 0
    else if (ok) shownAt = Date.now()
  }
  staging = false
}

function pass(text, to, quiet) {
  if (to) { handed.delete(to); mood() }
  talkNote(text)
  if (!quiet) sayingSoon = Date.now() + 2500   // what is shown next waits for the voice to say this
  for (let i = 0; i < text.length; i += SAY_MOST) {
    send({ type: quiet ? 'session.thinking.append' : 'session.commentary.append', delegation_id: to && !to.startsWith('picture-') ? to : null, content: text.slice(i, i + SAY_MOST) })
  }
}

// A picture you show goes on the board (board/board.js), which keeps it in the meeting's pictures/ and then calls
// shownPicture(name), as it does for a picture you paste or drop on the board; Claude sees it, the voice cannot
function show(file) { if (window.roomBoard) roomBoard.add(file) }
function shownPicture(name) {
  middle(true, true)
  send({ type: 'session.thinking.append', delegation_id: null, content: 'The person just put a picture on the board. What it shows reaches you in a moment; until then say you are looking at it.' })
  handed.add('picture-' + name)
  post('shown', { name })
  showing()
}

// Claudopus's voice: played as it comes, or, while the live face is on, as late as the face's frames run behind it (face.py), so
// lips and sound meet; its words in the talk and whether it is speaking move by the same delay. The page passes the voice
// to the face as it comes, 16 kHz in chunks of 100 ms (face-hear.js), while it speaks, and says when it stops; and its words
// as soon as they come
const LAG_MOST = 5000      // ms the voice may be held back for the face
let face = { on: false, lag: 0 }, voiceIn = null, voiceDelay = null, voiceSrc = null, delayed = false
function voiceCame(stream) {
  const out = $('voice')
  out.srcObject = stream
  const play = () => { out.play().catch(() => cover('Your browser held back the sound.', 'Join the call', () => { out.play(); if (audio) audio.resume(); cover() })) }
  play()
  audio = audio || new AudioContext()
  if (!voiceIn) {
    voiceIn = audio.createGain()
    voiceDelay = audio.createDelay(LAG_MOST / 1000)
    voiceIn.connect(voiceDelay)
    meter(voiceDelay, $('octo'), loud => { speaking = loud; if (!loud) quietSince = Date.now(); mood(); if (!loud && endWhenQuiet) endWhenQuiet() })
  }
  try { if (voiceSrc) voiceSrc.disconnect() } catch {}
  voiceSrc = audio.createMediaStreamSource(stream)
  voiceSrc.connect(voiceIn)
  route()
  tell('voice', stream)
}
// Each piece of the voice reaches the face 100 ms after it began (it is sent in chunks of 100 ms), and its frames take about
// 40 ms more to come back and show: both are added to the face's own lag. The face is on only where the tile shows Claudopus as
// a person (person.js)
const SENT_WAIT = 140
function faceSays(f) {
  const lag = f.on ? Math.max(0, Math.min(LAG_MOST, Number(f.lag) || 0)) + SENT_WAIT : 0
  Promise.resolve(window.roomPerson).then(shown => {
    face = { on: !!f.on && !!shown, lag: shown ? lag : 0 }
    tell('face', face)
    route()
  })
}
// The voice goes on through the delay: to the speakers in place of its own element while the face is on (the element stays
// muted, which keeps the sound flowing to the page's audio), and, with no delay, only to the meter while it is off
function route() {
  if (!voiceDelay) return
  const out = $('voice')
  voiceDelay.delayTime.setValueAtTime(face.on ? face.lag / 1000 : 0, audio.currentTime)
  if (face.on && !delayed) { voiceDelay.connect(audio.destination); out.muted = true; delayed = true }
  if (!face.on && delayed) { out.muted = false; voiceDelay.disconnect(audio.destination); delayed = false }
  if (face.on) hearSoon()
}
function heardLater(f) { if (face.on && face.lag) setTimeout(f, face.lag); else f() }
let ear = null, saying = false, quietFor = 0, feeding = Promise.resolve()
function hearSoon() {
  if (ear || !audio || !voiceIn) return
  ear = audio.audioWorklet.addModule('face-hear.js').then(() => {
    const node = new AudioWorkletNode(audio, 'face-hear'), none = audio.createGain()
    none.gain.value = 0
    voiceIn.connect(node); node.connect(none); none.connect(audio.destination)
    node.port.onmessage = m => heard(m.data)
  }).catch(err => { console.warn('live face: the voice can\'t reach it:', err.message) })
}
function heard({ pcm, loud }) {
  if (!face.on || ending) { saying = false; return }
  if (loud) { saying = true; quietFor = 0 } else if (saying && (quietFor += 100) >= 500) { saying = false; return feed(new ArrayBuffer(0)) }
  if (saying) feed(pcm)
}
// Claudopus's words reach the face as soon as they come, with their own times on the session's timeline, so it can shape the
// lips before the sound it is held back with; one post after another, in order
let wording = Promise.resolve()
function faceWords(e) {
  if (!face.on || ending || !e.delta) return
  const body = JSON.stringify({ delta: e.delta, start: e.start_ms == null ? null : e.start_ms, end: e.end_ms == null ? null : e.end_ms })
  wording = wording.then(() => fetch('face/words', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })).catch(() => {})
}
// one post after another, so the face hears the voice in order
function feed(pcm) {
  feeding = feeding.then(() => fetch('face/hear', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: pcm })).catch(() => {})
}

// The call: a session, connected again by itself when it expires or the connection drops, carrying what was said over
async function connect(again, reason) {
  link(again ? 'Reconnecting' : 'Connecting', again ? 'trouble' : '')
  started = false
  turns = {}
  const mine = new RTCPeerConnection()
  pc = mine
  mine.ontrack = e => voiceCame(e.streams[0] || new MediaStream([e.track]))
  mine.addTrack(micTrack, mic)
  const channel = mine.createDataChannel('oai-events')
  dc = channel
  channel.onmessage = m => { try { onEvent(JSON.parse(m.data)) } catch {} }
  channel.onclose = () => { if (mine === pc && !ending && !closing) lost('the connection dropped') }
  mine.onconnectionstatechange = () => {
    if (mine !== pc) return
    if (mine.connectionState === 'failed') lost('the connection dropped')
    if (mine.connectionState === 'disconnected') setTimeout(() => { if (mine === pc && mine.connectionState === 'disconnected') lost('the connection dropped') }, 4000)
  }
  try {
    await mine.setLocalDescription(await mine.createOffer())
    await new Promise(done => {
      if (mine.iceGatheringState === 'complete') return done()
      const t = setTimeout(done, 3000)
      mine.addEventListener('icegatheringstatechange', () => { if (mine.iceGatheringState === 'complete') { clearTimeout(t); done() } })
    })
    let s
    try { s = await (await post('session', { again, reason, sdp: mine.localDescription.sdp })).json() } catch { s = { error: 'The room did not answer.' } }
    if (ending || mine !== pc) return
    if (!s.sdp) throw new Error(s.error || 'No session')
    await mine.setRemoteDescription({ type: 'answer', sdp: s.sdp })
  } catch (err) {
    if (mine === pc) retry(err.message)
  }
}
function lost(why) {
  if (ending || reconnecting) return
  reconnecting = true
  const old = pc
  pc = null; dc = null
  try { old && old.close() } catch {}
  handed.clear()
  mood()
  connect(true, why)
}
function retry(why) {
  if (ending) return
  tries++
  const wait = Math.min(30, 2 * tries)
  link('Can\'t reach the voice · trying again in ' + wait + 's', 'trouble')
  console.warn(why)
  reconnecting = true
  setTimeout(() => { reconnecting = false; lost('the connection dropped') }, wait * 1000)
}

// The end: OpenAI is asked to close the session and counts its last seconds, then the page closes
function close() {
  return new Promise(done => {
    if (!dc || dc.readyState !== 'open') return done()
    const t = setTimeout(done, 5000)
    closing = () => { clearTimeout(t); done() }
    send({ type: 'session.close' })
  })
}
async function finish(told, why) {
  if (ending) return
  ending = true
  mood()
  link('Call ended')
  if (window.roomBoard) await roomBoard.keep()
  keep('you', true); keep('claudopus', true)
  await close()
  try { pc && pc.close() } catch {}
  mic && mic.getTracks().forEach(t => t.stop())
  if (told) await post('end', { why: why || 'ended' }).catch(() => {})
  post('gone').catch(() => {})
  cover('The call has ended. Everything said is kept in the meeting\'s folder.')
  setTimeout(() => window.close(), 400)
}
// Claude ends the call once the voice has said goodbye
let endWhenQuiet = null
function endSoon() {
  const go = () => { endWhenQuiet = null; setTimeout(() => { if (!speaking) finish(false); else endSoon() }, 1500) }
  endWhenQuiet = go
  setTimeout(() => { if (endWhenQuiet && !speaking) go() }, 2500)
  setTimeout(() => finish(false), 20000)
}

async function start() {
  try { room = await (await fetch('state')).json() } catch { return cover('The room isn\'t running any more.') }
  if (room.ended) return cover('This call has ended.')
  seq = room.next_seq || 0
  $('title').textContent = 'Meeting · ' + room.title
  document.title = room.title + ' · Claudopus'
  if (room.person) { $('you-name').textContent = room.person; $('face').textContent = room.person.trim()[0].toUpperCase() }
  decisions(room.decisions || [])
  todos(room.todos || [])
  for (const t of room.talk || []) t.note ? talkNote(t.note) : talkLine(t.seq, t.who, t.text)
  if (room.steps && room.steps.length) step(room.steps[room.steps.length - 1].text, room.steps)
  if (room.card) showCard(room.card)
  if (room.screen) screen(room.screen)
  if (room.face) faceSays(room.face)
  const stream = new EventSource('events')
  stream.onmessage = m => {
    const e = JSON.parse(m.data)
    if (e.type === 'decisions') decisions(e.decisions)
    if (e.type === 'todos') todos(e.todos)
    if (e.type === 'say') pass(e.text, e.to, e.quiet)
    if (e.type === 'end') endSoon()
    if (e.type === 'board') onStage(e)
    if (e.type === 'browser') browserEvent(e)
    if (e.type === 'doing') step(e.text, e.steps)
    if (e.type === 'card') showCard(e.card)
    if (e.type === 'screen') screen(e)
    if (e.type === 'face') faceSays(e)
  }
  try {
    mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
  } catch (e) {
    link('No microphone', 'trouble')
    return cover('Claudopus can\'t hear you: allow the microphone for this window, then try again.', 'Try again', () => { cover(); start() })
  }
  micTrack = mic.getAudioTracks()[0]
  meter(mic, $('you'), loud => { hearing = loud && !muted; mood() })
  connect(false)
}

$('mute').onclick = () => {
  muted = !muted
  if (micTrack) micTrack.enabled = !muted
  send({ type: muted ? 'session.input_audio.mute' : 'session.input_audio.unmute' })
  $('mute-label').textContent = muted ? 'Unmute' : 'Mute'
  $('mute').setAttribute('aria-pressed', String(muted))
  $('mute').classList.toggle('on', muted)
  $('you').classList.toggle('muted', muted)
  mood()
}
$('picture').onclick = () => $('file').click()
$('show-talk').onclick = () => middle(false)
$('show-board').onclick = () => middle(true, true)
// Back to the talk ends Claude's live browser too
$('live-pic').onload = () => { $('live-wait').hidden = true }
$('live-pic').onerror = () => { $('live-pic').removeAttribute('src'); if (liveOn) setTimeout(() => browserEvent({ size: liveSize }), 1500) }
$('screen-back').onclick = () => { screen({ off: true }); post('screen/back').catch(() => {}) }
$('file').onchange = () => { show($('file').files[0]); $('file').value = '' }
$('end').onclick = () => finish(true, 'you ended the call')
start()
