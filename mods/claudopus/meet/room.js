// The meeting room's page: a call with Claudopus's voice (OpenAI's realtime model over WebRTC). The page only ever holds the
// short-lived secret the room's server makes for each session; everything said is kept by the server in the meeting's folder.
'use strict'
const $ = id => document.getElementById(id)
const post = (what, data) => fetch(what, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data || {}) })

const HOUR = 60 * 60 * 1000
const SUMMARY_EVERY = 10 * 60 * 1000
let room = {}
let pc = null, dc = null, mic = null, micTrack = null
let seq = 0, active = false, pending = [], lastCreate = null, summaries = new Set(), lastSummary = 0
let items = new Map(), cut = new Set(), said = new Map()
let speaking = false, hearing = false, tools = 0, asking = 0, muted = false
let connectedAt = 0, startedAt = Date.now(), ending = false, reconnecting = false, tries = 0, sessionAsked = false

// What the room is doing, for the tile and the board, on roomBus: 'doing' with one of joining, listening, speaking, thinking,
// showing, gone; 'voice' with the stream of Claudopus's voice once it arrives; 'sees' with a picture of the board as a data URL
const roomBus = new EventTarget()
const tell = (kind, detail) => roomBus.dispatchEvent(new CustomEvent(kind, { detail }))
// Claudopus looks towards the board for a few seconds when a picture lands there or it draws
let showingUntil = 0
function showing(ms) { showingUntil = Date.now() + (ms || 4000); mood(); setTimeout(mood, (ms || 4000) + 50) }

// What shows
function link(text, how) { const l = $('link'); l.textContent = text; l.className = 'link ' + (how || '') }
function octo(doing) {
  const t = $('octo'), was = t.dataset.doing
  if (was === doing) return
  t.dataset.doing = doing
  tell('doing', doing)
  $('octo-art').src = 'art/' + ({ thinking: 'working', joining: 'wave', gone: 'wave' }[doing] || 'happy') + '.svg'
  $('octo-doing').textContent = { joining: 'Joining', listening: 'Listening', speaking: 'Speaking', thinking: asking ? 'Asking Claude' : 'Thinking', showing: 'Showing', gone: 'Left the call' }[doing] || ''
}
function mood() {
  if (ending) return octo('gone')
  if (!dc || dc.readyState !== 'open') return octo('joining')
  octo(Date.now() < showingUntil ? 'showing' : speaking ? 'speaking' : tools ? 'thinking' : 'listening')
  $('you-doing').textContent = muted ? 'Muted' : hearing ? 'Speaking' : ''
  $('picture').disabled = active || !dc || dc.readyState !== 'open'
}
let captionWho = '', captionTimer = 0
function caption(who, text) {
  const c = $('captions')
  c.classList.remove('quiet')
  $('caption-who').textContent = who
  const words = text.length > 140 ? '…' + text.slice(-140) : text
  $('caption-text').textContent = words
  captionWho = who
  clearTimeout(captionTimer)
  captionTimer = setTimeout(() => { $('caption-who').textContent = ''; $('caption-text').textContent = '' }, 6000)
}
function decisions(list) {
  const ol = $('decisions'), had = ol.children.length
  ol.textContent = ''
  list.forEach((d, i) => {
    const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span')
    b.textContent = d.answer
    s.textContent = d.question
    li.append(b, s)
    if (i >= had && had + 1 > 0 && room.shown) li.className = 'new'
    ol.append(li)
  })
  $('no-decisions').hidden = list.length > 0
  room.shown = true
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

// A ring that moves with how loud a stream is
let audio = null
function meter(stream, tile) {
  audio = audio || new AudioContext()
  const a = audio.createAnalyser()
  a.fftSize = 512
  audio.createMediaStreamSource(stream).connect(a)
  const buf = new Uint8Array(a.fftSize), stage = tile.querySelector('.stage')
  let level = 0
  const tick = () => {
    if (ending) return
    a.getByteTimeDomainData(buf)
    let sum = 0
    for (const v of buf) sum += (v - 128) * (v - 128)
    const rms = Math.sqrt(sum / buf.length) / 128
    level = Math.max(Math.min(1, rms * 5), level * 0.85)
    stage.style.setProperty('--level', level.toFixed(3))
    requestAnimationFrame(tick)
  }
  tick()
}

// The voice's events
function send(o) { if (dc && dc.readyState === 'open') dc.send(JSON.stringify(o)) }
// A response is asked for only when none runs, as the session refuses a second one
function respond(o) {
  o = o || { type: 'response.create' }
  if (active) return pending.push(o)
  active = true
  lastCreate = o
  send(o)
  mood()
}
function summarise() {
  if (active || hearing || !dc || dc.readyState !== 'open') return false
  lastSummary = Date.now()
  send({ type: 'response.create', response: { conversation: 'none', output_modalities: ['text'], metadata: { purpose: 'summary' },
    instructions: 'Write a short summary of this meeting so far, for whoever carries it on: what it is about, what was said, what was decided, and what is still open. Plain sentences, at most 200 words.' } })
  return true
}
function line(id, text, who) {
  const it = items.get(id) || { seq: seq++, who }
  items.set(id, it)
  said.set(id, text)
  post('line', { seq: it.seq, who: it.who, text, cut: cut.has(id) })
}
const heard = new Map(), spoken = new Map()
function onEvent(e) {
  switch (e.type) {
    case 'conversation.item.added': {
      const it = e.item || {}
      if (it.type === 'message' && (it.role === 'user' || it.role === 'assistant') && !items.has(it.id)) {
        const audioIn = (it.content || []).some(c => c.type === 'input_audio' || c.type === 'output_audio' || c.type === 'output_text')
        if (it.role === 'assistant' || audioIn) items.set(it.id, { seq: seq++, who: it.role === 'user' ? 'you' : 'claudopus' })
      }
      break
    }
    case 'conversation.item.input_audio_transcription.delta':
      heard.set(e.item_id, (heard.get(e.item_id) || '') + e.delta)
      caption('You', heard.get(e.item_id))
      break
    case 'conversation.item.input_audio_transcription.completed':
      if (e.transcript && e.transcript.trim()) { line(e.item_id, e.transcript.trim(), 'you'); caption('You', e.transcript.trim()) }
      break
    case 'response.output_audio_transcript.delta':
      spoken.set(e.item_id, (spoken.get(e.item_id) || '') + e.delta)
      caption('Claudopus', spoken.get(e.item_id))
      break
    case 'response.output_audio_transcript.done':
      if (e.transcript && e.transcript.trim()) line(e.item_id, e.transcript.trim(), 'claudopus')
      break
    case 'conversation.item.truncated':
      cut.add(e.item_id)
      if (said.has(e.item_id)) line(e.item_id, said.get(e.item_id), 'claudopus')
      break
    case 'input_audio_buffer.speech_started': hearing = true; mood(); break
    case 'input_audio_buffer.speech_stopped': hearing = false; mood(); break
    case 'output_audio_buffer.started': speaking = true; mood(); break
    case 'output_audio_buffer.stopped': case 'output_audio_buffer.cleared': speaking = false; mood(); afterSpeech(); break
    case 'response.created':
      if (e.response && e.response.metadata && e.response.metadata.purpose === 'summary') summaries.add(e.response.id)
      else { active = true; mood() }
      break
    case 'response.done': {
      const r = e.response || {}
      if (summaries.has(r.id)) {
        summaries.delete(r.id)
        const text = (r.output || []).flatMap(o => o.content || []).map(c => c.text || c.transcript || '').join(' ').trim()
        if (text) post('summary', { text })
        break
      }
      active = false
      for (const o of r.output || []) if (o.type === 'function_call') tool(o)
      const next = pending.shift()
      if (next) respond(next)
      mood()
      break
    }
    case 'error': {
      const code = (e.error && e.error.code) || ''
      if (code === 'conversation_already_has_active_response') { if (lastCreate) pending.unshift(lastCreate); break }
      if (/expired|session/i.test(code + ' ' + ((e.error && e.error.message) || '')) && /expir|maximum duration/i.test((e.error && e.error.message) || '')) lost('the session reached its hour')
      break
    }
  }
}

// The voice's tools run in the room's server; the answer goes back into the session
let endAfterSpeech = false
function afterSpeech() { if (endAfterSpeech && !speaking) finish(true, 'ended by Claudopus') }
async function tool(o) {
  let args = {}
  try { args = JSON.parse(o.arguments || '{}') } catch {}
  tools++
  if (o.name === 'ask_claude') asking++
  mood()
  let out
  try { out = await (await post('tool', { name: o.name, args })).json() } catch { out = { error: 'The room did not answer.' } }
  tools--
  if (o.name === 'ask_claude') asking--
  mood()
  if (o.name === 'end_meeting') { endAfterSpeech = true; if (!speaking) setTimeout(afterSpeech, 1500); return }
  send({ type: 'conversation.item.create', item: { type: 'function_call_output', call_id: o.call_id, output: JSON.stringify(out) } })
  respond()
}

// Words from Claude, passed on by the voice now
function pass(text) {
  send({ type: 'conversation.item.create', item: { type: 'message', role: 'system', content: [{ type: 'input_text', text: 'Claude says: ' + text + '\nPass this on now, briefly and in your own words.' }] } })
  respond()
}

// A picture you show: kept in the meeting's folder, put on the board, and given to the voice
async function show(file) {
  if (!file || !/^image\/(png|jpeg|gif|webp)$/.test(file.type)) return
  if (active || !dc || dc.readyState !== 'open') return
  $('picture').disabled = true
  const r = await fetch('picture', { method: 'POST', headers: { 'Content-Type': file.type, 'X-Name': encodeURIComponent(file.name || 'picture') }, body: file })
  if (!r.ok) return mood()
  const { url } = await r.json()
  const img = $('board-picture')
  img.src = url
  img.hidden = false
  $('board-empty').hidden = true
  await img.decode().catch(() => {})
  const w = Math.min(1024, img.naturalWidth || 1024), h = Math.round((img.naturalHeight || w) * w / (img.naturalWidth || w))
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  c.getContext('2d').drawImage(img, 0, 0, w, h)
  send({ type: 'conversation.item.create', item: { type: 'message', role: 'user', content: [
    { type: 'input_image', image_url: c.toDataURL('image/jpeg', 0.8) },
    { type: 'input_text', text: 'I am showing you this picture. Say briefly what you see, as it matters to this meeting.' }] } })
  respond()
}

// The call: a session, connected again by itself when its hour is up or the connection drops
async function connect(again, reason) {
  link(again ? 'Reconnecting' : 'Connecting', again ? 'trouble' : '')
  let s
  try { s = await (await post('session', { again, reason })).json() } catch { s = { error: 'The room did not answer.' } }
  if (ending) return
  if (!s.value) return retry(s.error || 'No session')
  const mine = new RTCPeerConnection()
  pc = mine
  mine.ontrack = e => {
    const out = $('voice')
    out.srcObject = e.streams[0]
    out.play().catch(() => cover('Your browser held back the sound.', 'Join the call', () => { out.play(); cover() }))
    meter(e.streams[0], $('octo'))
    tell('voice', e.streams[0])
  }
  mine.addTrack(micTrack, mic)
  const channel = mine.createDataChannel('oai-events')
  dc = channel
  channel.onmessage = m => { try { onEvent(JSON.parse(m.data)) } catch {} }
  channel.onopen = () => {
    connectedAt = Date.now()
    tries = 0
    reconnecting = false
    active = false; pending = []; speaking = false; hearing = false
    link('Connected', 'on')
    $('mute').disabled = false
    mood()
    if (!again) respond({ type: 'response.create', response: { instructions: 'Greet the person briefly, as on a call, and say what this meeting is about, or ask what they would like to talk about.' } })
    else if (reason === 'the connection dropped') respond({ type: 'response.create', response: { instructions: 'Say in a few words that you are back, then carry on where you left off.' } })
  }
  channel.onclose = () => { if (mine === pc) lost('the connection dropped') }
  mine.onconnectionstatechange = () => {
    if (mine !== pc) return
    if (mine.connectionState === 'failed') lost('the connection dropped')
    if (mine.connectionState === 'disconnected') setTimeout(() => { if (mine === pc && mine.connectionState === 'disconnected') lost('the connection dropped') }, 4000)
  }
  try {
    const offer = await mine.createOffer()
    await mine.setLocalDescription(offer)
    const r = await fetch(s.calls, { method: 'POST', body: offer.sdp, headers: { Authorization: 'Bearer ' + s.value, 'Content-Type': 'application/sdp' } })
    if (!r.ok) throw new Error('OpenAI refused the call')
    await mine.setRemoteDescription({ type: 'answer', sdp: await r.text() })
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
  mood()
  connect(true, why)
}
function retry(why) {
  if (ending) return
  tries++
  const wait = Math.min(30, 2 * tries)
  link('Can\'t reach the voice · trying again in ' + wait + 's', 'trouble')
  console.warn(why)
  setTimeout(() => { reconnecting = false; lost('the connection dropped') }, wait * 1000)
  reconnecting = true
}
// A summary every ten minutes, and the session's hour: a fresh session carries the summary and the decisions over
setInterval(() => {
  if (!connectedAt || ending || reconnecting) return
  const age = Date.now() - connectedAt
  if (Date.now() - lastSummary > SUMMARY_EVERY && age > 60000) summarise()
  if (age > HOUR - 3 * 60000 && !sessionAsked) sessionAsked = summarise()
  if ((age > HOUR - 2 * 60000 && !active && !hearing && !speaking && !tools) || age > HOUR - 30000) { sessionAsked = false; lost('the session reached its hour') }
}, 5000)

async function finish(tell, why) {
  if (ending) return
  ending = true
  mood()
  link('Call ended')
  try { pc && pc.close() } catch {}
  mic && mic.getTracks().forEach(t => t.stop())
  if (tell) await post('end', { why: why || 'ended' }).catch(() => {})
  cover('The call has ended. Everything said is kept in the meeting\'s folder.')
  setTimeout(() => window.close(), 400)
}

async function start() {
  try { room = await (await fetch('state')).json() } catch { return cover('The room isn\'t running any more.') }
  if (room.ended) return cover('This call has ended.')
  seq = room.next_seq || 0
  $('title').textContent = 'Meeting · ' + room.title
  document.title = room.title + ' · Claudopus'
  if (room.person) { $('you-name').textContent = room.person; $('face').textContent = room.person.trim()[0].toUpperCase() }
  decisions(room.decisions || [])
  const events = new EventSource('events')
  events.onmessage = m => {
    const e = JSON.parse(m.data)
    if (e.type === 'decisions') decisions(e.decisions)
    if (e.type === 'say') pass(e.text)
    if (e.type === 'end') finish(false)
  }
  try {
    mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
  } catch (e) {
    link('No microphone', 'trouble')
    return cover('Claudopus can\'t hear you: allow the microphone for this window, then try again.', 'Try again', () => { cover(); start() })
  }
  micTrack = mic.getAudioTracks()[0]
  meter(mic, $('you'))
  connect(false)
}

$('mute').onclick = () => {
  muted = !muted
  if (micTrack) micTrack.enabled = !muted
  $('mute').textContent = muted ? 'Unmute' : 'Mute'
  $('mute').classList.toggle('on', muted)
  $('you').classList.toggle('muted', muted)
  mood()
}
$('picture').onclick = () => $('file').click()
$('file').onchange = () => { show($('file').files[0]); $('file').value = '' }
$('end').onclick = () => finish(true, 'you ended the call')
document.addEventListener('paste', e => { const f = [...(e.clipboardData && e.clipboardData.files || [])][0]; if (f) show(f) })
const board = $('board')
board.addEventListener('dragover', e => { e.preventDefault(); board.classList.add('over') })
board.addEventListener('dragleave', () => board.classList.remove('over'))
board.addEventListener('drop', e => { e.preventDefault(); board.classList.remove('over'); show(e.dataTransfer.files[0]) })
window.addEventListener('pagehide', () => { if (!ending) navigator.sendBeacon('bye', '{}') })
$('captions').classList.add('quiet')
start()
