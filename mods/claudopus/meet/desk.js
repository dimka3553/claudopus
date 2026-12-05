// Claudopus's computer in the meeting room: its screen, shared in place of the talk and the board, as a colleague shares theirs. What is
// open on it shows in the bar (its slides, its browser, a picture), the one in front fills a window, and one pointer moves over
// all of it: it presses the bar to bring something to the front, turns the slides with their arrows, and in the browser glides
// to what it clicks, a ring where it presses and beside it a few words of what the hand is doing, with each letter it types.
// A slide (slides.py says what a deck holds) is drawn here from its fields: what it says, its pictures, the ways to go side by
// side with the one Claudopus recommends marked and Choose this on each, the recommendation and the question asked.
// Loaded before room.js, whose names (send, post, pass, mood, handed, icon, sharing) it uses only once the call runs.
'use strict'
const byId = id => document.getElementById(id)
const pause = ms => new Promise(ok => setTimeout(ok, ms))
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const APP_SAID = { slides: 'slides', live: 'browser', still: 'picture' }
// What each thing open on the computer holds: slides { deck, at }, live { title, url, opening, sized }, still { url, title }
const apps = { slides: null, live: null, still: null }
let front = '', liveOn = false, liveSize = [1024, 700]
function mk(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e }
function quietly(content) { send({ type: 'session.thinking.append', delegation_id: null, content }) }
function tab(app) { return byId('apps').querySelector('[data-app="' + app + '"]') }

// What the room is told to show: { off }, { slides: deck, at }, { live, title, size } with `opening` for what a browser not yet
// open is opening, or a picture { url, title }
function screen(e) {
  const was = front
  if (e.off) { apps.live = null; apps.still = null; front = '' }
  else if (e.slides) { apps.slides = { deck: e.slides, at: e.at || 0 }; front = 'slides' }
  else if (e.live) { apps.live = apps.live || { title: e.title || '', url: '', opening: e.opening || '' }; front = 'live' }
  else { apps.still = { url: e.url, title: e.title || '' }; front = 'still' }
  showFront(was)
  // the screen put away brings the talk back
  if (!front) middle(false)
  if (liveOn && e.size) browserEvent({ size: e.size })
  if (front === 'still') quietly('You are showing your screen: ' + (e.title || 'a picture') + '.')
  if (liveOn && was !== 'live') quietly('You are showing your browser live: ' + (apps.live.title || apps.live.opening || 'a web page') + '.')
  mood()
}
function showFront(was) {
  sharing = !!front
  liveOn = front === 'live'
  const s = byId('screen')
  s.hidden = !front
  s.dataset.app = front
  byId('main').classList.toggle('sharing', sharing)
  for (const b of byId('apps').children) { b.hidden = !apps[b.dataset.app]; b.setAttribute('aria-pressed', String(b.dataset.app === front)) }
  byId('screen-view').classList.toggle('is-live', liveOn)
  byId('live').hidden = !liveOn
  byId('screen-pic').hidden = front !== 'still'
  byId('deck').hidden = front !== 'slides'
  // the browser's frames come only while it is in front; it stays open behind the slides or a picture
  if (!liveOn && was === 'live') byId('live-pic').removeAttribute('src')
  if (liveOn && was !== 'live') {
    if (apps.live.sized) browserEvent({ size: liveSize })
    else { byId('live-wait').hidden = false; byId('live-wait').textContent = 'Opening ' + (apps.live.opening || 'the page') }
  }
  if (front === 'still') { byId('screen-pic').src = apps.still.url; byId('screen-pic').alt = apps.still.title || 'Claudopus\'s screen' }
  if (front === 'slides') drawSlide()
  names()
  placePointer(0)
}
// The window's bar: the deck's name and which slide, the page's name and address, or the picture's name
function names() {
  const t = byId('screen-title'), u = byId('screen-url')
  u.textContent = ''
  if (front === 'slides') t.textContent = apps.slides.deck.title || 'Slides'
  else if (front === 'still') t.textContent = apps.still.title || 'Picture'
  else if (front === 'live') {
    t.textContent = apps.live.title || ''
    u.textContent = (apps.live.url || apps.live.opening || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
  }
}
// The pointer is pressing the bar: what is asked for comes to the front as a person brings it there
async function bringFront(app) {
  const b = tab(app)
  if (!front || front === app || !b) return
  b.hidden = false
  await handClick(b)
}

// The one pointer, over the whole screen: where it is in the browser's page (its own pixels), or on something of the room's
let pointerAt = null
function pointerXY() {
  const host = byId('screen').getBoundingClientRect()
  if (!pointerAt || !host.width) return null
  const r = (pointerAt.el || byId('live')).getBoundingClientRect()
  if (!r.width) return null
  const x = pointerAt.el ? r.left + r.width / 2 : r.left + r.width * pointerAt.live[0] / liveSize[0]
  const y = pointerAt.el ? r.top + r.height / 2 : r.top + r.height * pointerAt.live[1] / liveSize[1]
  return [x - host.left, y - host.top, host.width]
}
function placePointer(ms) {
  const at = pointerXY(), p = byId('pointer')
  if (!at) return null
  p.style.setProperty('--glide', (ms || 0) + 'ms')
  p.style.left = at[0] + 'px'
  p.style.top = at[1] + 'px'
  p.classList.toggle('flip', at[0] > at[2] * 0.6)
  return at
}
function ripple(at) {
  if (!at) return
  const r = mk('div', 'ripple'), p = byId('pointer')
  r.style.left = at[0] + 'px'
  r.style.top = at[1] + 'px'
  byId('screen').append(r)
  setTimeout(() => r.remove(), 700)
  p.classList.add('down')
  setTimeout(() => p.classList.remove('down'), 170)
}
// The pointer glides to something of the room's (a name in the bar, a slide's arrow) and presses it
async function handClick(el) {
  if (!front || !el || !el.getBoundingClientRect().width) return
  const p = byId('pointer'), from = [p.offsetLeft, p.offsetTop]
  pointerAt = { el }
  const to = pointerXY()
  if (!to) return
  const ms = calm.matches ? 0 : Math.round(Math.min(800, Math.max(320, Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.9)))
  placePointer(ms)
  if (calm.matches) return
  await pause(ms + 90)
  ripple(to)
  await pause(230)
}
// The words beside the pointer: what the hand is doing, and the letters as they are typed; they go a moment after it is done
let tagOff = 0, typer = 0
function tag(text) {
  const t = byId('pointer-tag')
  clearTimeout(tagOff)
  if (text) { t.textContent = text; t.classList.add('on') } else tagOff = setTimeout(() => t.classList.remove('on'), 900)
}
function typing(words, each) {
  clearInterval(typer)
  let n = 0
  const show = () => { const w = words.slice(0, n); tag('Typing “' + (w.length > 36 ? '…' + w.slice(-36) : w) + '”') }
  show()
  typer = setInterval(() => { n++; show(); if (n >= words.length) clearInterval(typer) }, Math.max(20, each || 60))
}

// What Claudopus's browser is doing: its size, where its pointer glides and clicks, what its hand is doing, and the page it is on
function browserEvent(e) {
  if (e.size) {
    liveSize = e.size
    if (apps.live) apps.live.sized = true
    byId('live').style.setProperty('--aspect', String(e.size[0] / e.size[1]))
    // the browser is open now: its frames are asked for once, and again if they stop
    if (liveOn && !byId('live-pic').getAttribute('src')) byId('live-pic').src = 'browser/live?' + Date.now()
  }
  if (e.pointer) {
    // from the bar or a slide it glides into the page; in the page it moves as the browser says
    const cameFrom = pointerAt && pointerAt.el
    pointerAt = { live: e.pointer }
    placePointer(e.ms || (cameFrom && !calm.matches ? 420 : 0))
  }
  if (e.click) {
    const was = pointerAt
    pointerAt = { live: e.click }
    ripple(pointerXY())
    pointerAt = was
  }
  if (e.typing != null) typing(String(e.typing), e.each)
  if (e.doing != null) { clearInterval(typer); tag(e.doing) }
  if (e.page && apps.live) {
    apps.live.title = e.page.title || ''
    apps.live.url = e.page.url || ''
    if (liveOn) names()
  }
}

// A deck's slide comes up in its turn: the pointer brings the slides to the front or presses their arrow, the slide is drawn,
// the voice is told what is on it and says the slide's own words where it has them
async function showSlides(e) {
  const had = apps.slides
  if (front && front !== 'slides') {
    if (!had) apps.slides = { deck: e.deck, at: e.at }
    await bringFront('slides')
  } else if (front === 'slides' && had && !e.opened) {
    const by = e.at - had.at
    await handClick(byId(by === 1 ? 'deck-next' : by === -1 ? 'deck-back' : 'deck-count'))
  }
  screen({ slides: e.deck, at: e.at })
  const one = e.deck.slides[e.at]
  quietly('Your screen now shows slide ' + (e.at + 1) + ' of ' + e.deck.slides.length + ' of your slides: ' + one.told)
  if (one.say) pass(one.say, null, false)
  return 'shown'
}
function lines(cls, items, mark) {
  const ul = mk('ul', cls)
  for (const text of items || []) {
    const li = mk('li')
    if (mark) li.append(icon(mark))
    li.append(mk('span', '', text))
    ul.append(li)
  }
  return ul
}
function drawSlide() {
  const { deck, at } = apps.slides, s = deck.slides[at]
  const slide = mk('article', 'slide'), head = mk('header'), body = mk('div', 'slide-body'), foot = mk('footer')
  head.append(mk('h3', '', s.title))
  if (s.text) head.append(mk('p', 'lead', s.text))
  if (s.points) body.append(lines('points', s.points))
  if (s.pictures) {
    const pics = mk('div', 'pics')
    for (const p of s.pictures) {
      const f = mk('figure'), img = mk('img')
      img.src = 'pictures/' + encodeURIComponent(p.name)
      img.alt = p.label || s.caption || ''
      img.onload = fitSlide
      f.append(img)
      if (p.label) f.append(mk('figcaption', '', p.label))
      pics.append(f)
    }
    // what the pictures show is said over them, so it stays with them whatever their shape
    if (s.caption) { body.append(mk('p', 'caption-line', s.caption)); slide.classList.add('captioned') }
    body.append(pics)
    slide.classList.add(s.points ? 'points-and-pictures' : 'pictures-only')
  }
  if (s.options) {
    const row = mk('div', 'options')
    row.style.setProperty('--n', s.options.length)
    s.options.forEach((o, i) => {
      const card = mk('section', 'option' + (o.recommend ? ' recommended' : '') + (s.chosen === i ? ' chosen' : ''))
      if (o.recommend) card.append(mk('span', 'badge', 'I recommend'))
      const facts = mk('dl', 'facts')
      for (const [k, v] of o.facts || []) { const d = mk('div'); d.append(mk('dt', '', k), mk('dd', '', v)); facts.append(d) }
      const b = mk('button', 'choose', s.chosen === i ? 'You chose this' : 'Choose this')
      if (s.chosen === i) b.prepend(icon('check'))
      b.onclick = () => choose(i)
      card.append(mk('h4', '', o.name), mk('p', 'about', o.text), facts, lines('for', o.for, 'check'), lines('against', o.against, 'x'), b)
      row.append(card)
    })
    body.append(row)
    slide.classList.add('with-options')
  }
  if (s.recommend) {
    const r = mk('div', 'recommend')
    r.append(mk('b', '', 'I recommend'), mk('p', '', s.recommend))
    if (s.why) r.append(lines('why', s.why, 'check'))
    body.append(r)
  }
  if (s.ask) { const q = mk('p', 'ask'); q.append(mk('b', '', 'Your call'), mk('span', '', s.ask)); foot.append(q) }
  slide.append(head, body, foot)
  byId('deck').replaceChildren(slide)
  byId('deck-count').textContent = (at + 1) + ' of ' + deck.slides.length
  byId('deck-back').disabled = at === 0
  byId('deck-next').disabled = at === deck.slides.length - 1
  fitSlide()
}
// A slide never scrolls: one that holds more than its window is set smaller, a step at a time
function fitSlide() {
  const s = byId('deck').firstElementChild
  if (!s || byId('deck').hidden) return
  const body = s.querySelector('.slide-body'), over = () => s.scrollHeight > s.clientHeight + 1 || body.scrollHeight > body.clientHeight + 1
  let k = 1
  s.style.setProperty('--fit', '1')
  while (over() && k > 0.62) { k -= 0.04; s.style.setProperty('--fit', k.toFixed(2)) }
}
// You press Choose this on a way to go: it is marked, and reaches the task as your choice, as what you say does
async function choose(i) {
  const a = apps.slides, s = a.deck.slides[a.at]
  if (s.chosen === i) return
  s.chosen = i
  drawSlide()
  quietly('The person pressed Choose this on "' + s.options[i].name + '" on your slide "' + s.title + '". It is being recorded: say in a few words that you have it.')
  const j = await post('slides/chose', { slide: a.at, option: i }).then(r => r.json()).catch(() => ({}))
  if (j.id) { handed.add(j.id); mood() }
}
// You turn the slides yourself with the arrows
function turn(by) {
  const a = apps.slides
  if (!a || a.at + by < 0 || a.at + by >= a.deck.slides.length) return
  a.at += by
  drawSlide()
  post('slides/turn', { at: a.at }).catch(() => {})
  quietly('The person turned your slides to slide ' + (a.at + 1) + ' of ' + a.deck.slides.length + ': ' + a.deck.slides[a.at].told)
}

byId('deck-back').onclick = () => turn(-1)
byId('deck-next').onclick = () => turn(1)
// You press a name in the bar: what it names comes to the front
byId('apps').onclick = ev => {
  const b = ev.target.closest('button')
  if (!b || b.dataset.app === front || !apps[b.dataset.app]) return
  const was = front
  front = b.dataset.app
  showFront(was)
  quietly('The person brought your ' + APP_SAID[front] + ' to the front of your screen.')
  mood()
}
byId('live-pic').onload = () => { byId('live-wait').hidden = true }
byId('live-pic').onerror = () => { byId('live-pic').removeAttribute('src'); if (liveOn) setTimeout(() => browserEvent({ size: liveSize }), 1500) }
// Back to the talk ends Claudopus's live browser too
byId('screen-back').onclick = () => { screen({ off: true }); post('screen/back').catch(() => {}) }
new ResizeObserver(() => { fitSlide(); placePointer(0) }).observe(byId('screen'))
