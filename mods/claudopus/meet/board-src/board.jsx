// The meeting room's whiteboard: Excalidraw in the room's #board, its pages, and what Claude does on it through the meet
// commands (show, draw, point, page), which room.js runs here in their turn (roomBoard.run). Each new picture or diagram goes
// clear of what is on the page, the view glides to it alone, and a diagram is drawn a shape at a time, as by hand, each arrow
// once both its ends are there. Whenever the board changed and the
// drawing stops for two seconds, at each new page and at the call's end, a picture of the page and its scene go to the room's
// server, which keeps them in the meeting's folder for Claude to read; each picture also goes on roomBus as 'sees'.
import './asset-path.js'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { CaptureUpdateAction, Excalidraw, Footer, convertToExcalidrawElements, exportToCanvas, getCommonBounds, restoreElements } from '@excalidraw/excalidraw'
import '@excalidraw/excalidraw/index.css'
import './board.css'

const PAD = 24          // the margin round a page's picture, in the board's units
const IDLE = 2000       // how long the drawing stops before the page is kept
const BIGGEST = 2000    // the longest side of a page's picture, in pixels
const MARK = '#2f9e44'  // Claudopus's ring when it points
const MARK_FOR = 15000
const GAP = 120         // the least space between two things on a page
const INSET = { top: 84, bottom: 84, side: 40 }   // what Excalidraw's tools and the pages row cover of the view, in pixels
const ZOOM_MOST = 1.2, ZOOM_LEAST = 0.2
const GLIDE = 650       // ms the view takes to glide to a new thing
const DRAWING = 3600    // ms a diagram takes to draw, about
const STROKE_LEAST = 160, STROKE_MOST = 650   // ms between one shape and the next
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

let api = null, ready = false, loading = false
const kept = new Map()        // file id: the picture's name in the meeting's pictures/, once kept there
const savedVersion = {}
let keptPages = new Set()     // the pages the meeting's folder has
let seenVersion = '', idleTimer = 0, markTimer = 0, saving = Promise.resolve()

// What the pages row shows
let view = { pages: 1, shown: 0, empty: true }
const listeners = new Set()
const subscribe = f => { listeners.add(f); return () => listeners.delete(f) }
function setView(p) {
  if (Object.keys(p).every(k => view[k] === p[k])) return
  view = { ...view, ...p }
  listeners.forEach(f => f())
}

const postJSON = (what, data) => fetch(what, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
// room.js's own: Claudopus looks at the board, and the voice hears of a picture you showed
const told = name => { try { typeof shownPicture === 'function' && shownPicture(name) } catch (e) { console.warn(e) } }
const looks = ms => { if (typeof showing === 'function') showing(ms) }

const isMark = e => e.customData && e.customData.marker
const live = () => api.getSceneElements().filter(e => !isMark(e))
const versionOf = els => els.reduce((s, e) => s + e.version, 0) + ':' + els.length

// A page's picture: light, on white, so it reads the same whatever the room's colours
function geometry(els) {
  const [minX, minY, maxX, maxY] = getCommonBounds(els)
  const w = maxX - minX + 2 * PAD, h = maxY - minY + 2 * PAD
  return { minX, minY, scale: Math.min(2, BIGGEST / Math.max(w, h)) }
}
async function picture(els) {
  const { scale } = geometry(els)
  const canvas = await exportToCanvas({
    elements: els, files: api.getFiles(), exportPadding: PAD,
    appState: { exportBackground: true, viewBackgroundColor: '#ffffff', exportWithDarkMode: false },
    getDimensions: (w, h) => ({ width: Math.round(w * scale), height: Math.round(h * scale), scale }),
  })
  return canvas.toDataURL('image/png')
}
function sceneOf(els) {
  const files = api.getFiles(), used = {}
  for (const e of els) if (e.type === 'image' && e.fileId && files[e.fileId]) used[e.fileId] = files[e.fileId]
  return { type: 'excalidraw', version: 2, source: 'https://claudopus.ai', elements: els, appState: { viewBackgroundColor: '#ffffff', gridSize: null }, files: used }
}

// Keeps the page shown, when it changed since it was last kept
function keep() {
  const page = view.shown
  saving = saving.then(async () => {
    if (!api || !page) return
    const els = live(), v = versionOf(els)
    if (!els.length || savedVersion[page] === v) return
    const png = await picture(els)
    const r = await postJSON('pages/save', { page, png, scene: sceneOf(els) })
    if (!r.ok) return console.warn('the board page was not kept', r.status)
    savedVersion[page] = v
    keptPages.add(page)
    if (typeof roomBus !== 'undefined') roomBus.dispatchEvent(new CustomEvent('sees', { detail: png }))
  }).catch(e => console.warn(e))
  return saving
}
function idle() {
  const s = api.getAppState()
  if (s.cursorButton === 'down' || s.newElement || s.editingTextElement || s.multiElement || s.resizingElement) { idleTimer = setTimeout(idle, 1000); return }
  keep()
}
function onChange(elements) {
  if (loading || !ready) return
  const els = elements.filter(e => !e.isDeleted && !isMark(e))
  setView({ empty: !els.length })
  const v = versionOf(els)
  if (v === seenVersion) return
  seenVersion = v
  clearTimeout(idleTimer)
  idleTimer = setTimeout(idle, IDLE)
  keepPasted()
}

// Pictures you paste or drop on the board are kept in the meeting's pictures/ too
function blobOf(dataURL) {
  const [head, body] = dataURL.split(',')
  const bytes = Uint8Array.from(atob(body), c => c.charCodeAt(0))
  return new Blob([bytes], { type: head.slice(5).split(';')[0] })
}
function keepPasted() {
  const files = api.getFiles()
  for (const id of Object.keys(files)) {
    if (kept.has(id) || !files[id].dataURL) continue
    kept.set(id, '')
    const blob = blobOf(files[id].dataURL)
    fetch('picture', { method: 'POST', headers: { 'Content-Type': blob.type, 'X-Name': 'pasted' }, body: blob })
      .then(r => r.ok ? r.json() : null).then(j => {
        if (!j) return
        kept.set(id, j.name)
        const els = api.getSceneElementsIncludingDeleted().map(e => e.type === 'image' && e.fileId === id
          ? { ...e, customData: { ...e.customData, picture: j.name }, version: e.version + 1, versionNonce: Math.floor(Math.random() * 2 ** 31) } : e)
        api.updateScene({ elements: els, captureUpdate: CaptureUpdateAction.NEVER })
        looks()
        told(j.name)
      }).catch(() => {})
  }
}

// The view: a camera over the page. Where the middle of the free part of the view is, in pixels, and the zoom that fits w by h
// in it
const pause = ms => new Promise(ok => setTimeout(ok, ms))
function middle() {
  const s = api.getAppState()
  return { s, sx: s.width / 2, sy: INSET.top + (s.height - INSET.top - INSET.bottom) / 2 }
}
function fit(w, h) {
  const { s } = middle()
  const aw = s.width - 2 * INSET.side, ah = s.height - INSET.top - INSET.bottom
  return Math.max(ZOOM_LEAST, Math.min(ZOOM_MOST, aw / Math.max(w, 1), ah / Math.max(h, 1)))
}
// Glides the view to show the bounds alone, filling the free part of the view; timed by the clock, so it ends even while the
// window is out of sight
async function look([x1, y1, x2, y2], ms = GLIDE) {
  const { s, sx, sy } = middle()
  const z1 = fit(x2 - x1, y2 - y1), z0 = s.zoom.value
  const c0 = { x: sx / z0 - s.scrollX, y: sy / z0 - s.scrollY }, c1 = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 }
  const at = k => {
    const z = z0 * (z1 / z0) ** k, x = c0.x + (c1.x - c0.x) * k, y = c0.y + (c1.y - c0.y) * k
    api.updateScene({ appState: { zoom: { value: z }, scrollX: sx / z - x, scrollY: sy / z - y }, captureUpdate: CaptureUpdateAction.NEVER })
  }
  if (calm() || !ms) return at(1)
  const t0 = Date.now()
  for (let f = 0; f < 1;) {
    await pause(16)
    f = Math.min(1, (Date.now() - t0) / ms)
    at(f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2)
  }
}

// New things go clear of what is on the page: far enough that the view fitted to them shows nothing else, beside what is
// there, or under it once the page is wide, so the page stays about as tall as it is wide. The earlier things stay on the page,
// a scroll away
function place(newEls) {
  const [nx1, ny1, nx2, ny2] = getCommonBounds(newEls), w = nx2 - nx1, h = ny2 - ny1
  const old = live()
  let x = 0, y = 0
  if (old.length) {
    const [minX, minY, maxX, maxY] = getCommonBounds(old)
    const { sx, sy } = middle(), z = fit(w, h)
    if (maxX - minX > 1.6 * (maxY - minY)) { x = minX; y = maxY + Math.max(GAP, sy / z - h / 2 + GAP / 2) }
    else { x = maxX + Math.max(GAP, sx / z - w / 2 + GAP / 2); y = minY }
  }
  return newEls.map(e => ({ ...e, x: e.x + x - nx1, y: e.y + y - ny1 }))
}

// The order a hand draws in: each shape, picture or free label with the words in it, and each arrow, with its words, as soon
// as both its ends are there; arrows bound to nothing come last
function strokes(els) {
  const ids = new Set(els.map(e => e.id))
  const inside = id => els.filter(t => t.type === 'text' && t.containerId === id).map(t => t.id)
  const ends = a => [a.startBinding && a.startBinding.elementId, a.endBinding && a.endBinding.elementId].filter(id => id && ids.has(id))
  const out = [], drawn = new Set(), arrows = els.filter(e => e.type === 'arrow')
  const arrowsReady = () => {
    for (const a of arrows) {
      if (drawn.has(a.id) || !ends(a).length || !ends(a).every(id => drawn.has(id))) continue
      drawn.add(a.id)
      out.push([a.id, ...inside(a.id)])
    }
  }
  for (const e of els) {
    if (e.type === 'arrow' || (e.type === 'text' && e.containerId && ids.has(e.containerId))) continue
    drawn.add(e.id)
    out.push([e.id, ...inside(e.id)])
    arrowsReady()
  }
  for (const a of arrows) if (!drawn.has(a.id)) out.push([a.id, ...inside(a.id)])
  return out
}
// An arrow drawn as far as f of its length
function partway(a, f) {
  const p = a.points || []
  if (p.length < 2 || f >= 1) return a
  const lens = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]))
  let left = lens.reduce((t, l) => t + l, 0) * Math.max(f, 0.02)
  const out = [p[0]]
  for (let i = 1; i < p.length; i++) {
    const l = lens[i - 1]
    if (left >= l) { out.push(p[i]); left -= l; continue }
    const k = l ? left / l : 0
    out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k])
    break
  }
  return { ...a, points: out }
}
// Draws the new things a stroke at a time, then puts them as they are, one step of the board's history
async function drawIn(els) {
  const mine = new Set(els.map(e => e.id)), now = new Map()
  let bump = 0
  const put = how => {
    const others = api.getSceneElementsIncludingDeleted().filter(e => !mine.has(e.id))
    api.updateScene({ elements: [...others, ...els.filter(e => now.has(e.id)).map(e => now.get(e.id))], captureUpdate: how })
  }
  if (!calm()) {
    const steps = strokes(els), byId = new Map(els.map(e => [e.id, e]))
    const each = Math.max(STROKE_LEAST, Math.min(STROKE_MOST, DRAWING / steps.length))
    const stroke = Math.min(each * 0.8, 420)
    for (const step of steps) {
      const t0 = Date.now()
      for (let f = 0; f < 1;) {
        f = Math.min(1, (Date.now() - t0) / stroke)
        bump++
        for (const id of step) {
          const e = byId.get(id)
          const drawn = e.type === 'arrow' ? partway(e, f) : { ...e, opacity: Math.round(e.opacity * (0.15 + 0.85 * f)) }
          now.set(id, { ...drawn, version: e.version + bump, versionNonce: Math.floor(Math.random() * 2 ** 31) })
        }
        put(CaptureUpdateAction.EVENTUALLY)
        if (f < 1) await pause(33)
      }
      await pause(Math.max(0, each - (Date.now() - t0)))
    }
  }
  bump++
  for (const e of els) now.set(e.id, { ...e, version: e.version + bump, versionNonce: Math.floor(Math.random() * 2 ** 31) })
  put(CaptureUpdateAction.IMMEDIATELY)
}
// New things: placed clear of the rest, the view brought to them alone, then drawn in
async function add(newEls, files) {
  if (files && files.length) { files.forEach(f => kept.has(f.id) || kept.set(f.id, 'kept')); api.addFiles(files) }
  const moved = place(newEls)
  await look(getCommonBounds(moved))
  await drawIn(moved)
  return moved
}
const readAs = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob) })
async function addPicture(name, blob) {
  const bitmap = await createImageBitmap(blob).catch(() => { throw new Error(name + ' could not be read as a picture') })
  const w = bitmap.width, h = bitmap.height, k = Math.min(1, 640 / Math.max(w, h))
  bitmap.close()
  const id = 'picture-' + name
  kept.set(id, name)
  const [el] = convertToExcalidrawElements([{ type: 'image', fileId: id, x: 0, y: 0, width: w * k, height: h * k }])
  return await add([{ ...el, customData: { picture: name } }], [{ id, dataURL: await readAs(blob), mimeType: blob.type, created: Date.now() }])
}

// Pages: the server numbers them; an old page shows again from what the meeting's folder keeps of it
async function open(n) {
  if (n === view.shown) return
  await keep()
  let scene = null
  if (keptPages.has(n)) try { const r = await fetch('pages/page-' + n + '.excalidraw'); if (r.ok) scene = await r.json() } catch {}
  show(scene, n)
}
function show(scene, n) {
  loading = true
  clearTimeout(idleTimer)
  const files = Object.values((scene && scene.files) || {})
  files.forEach(f => kept.has(f.id) || kept.set(f.id, 'kept'))
  if (files.length) api.addFiles(files)
  const els = restoreElements((scene && scene.elements) || [], null)
  api.updateScene({ elements: els, captureUpdate: CaptureUpdateAction.NEVER })
  api.history.clear()
  seenVersion = versionOf(els)
  if (scene) savedVersion[n] = seenVersion
  setView({ shown: n, empty: !els.length })
  loading = false
  if (els.length) api.scrollToContent(els, { fitToContent: true })
}
async function newPage() {
  await keep()
  const r = await postJSON('pages/new', {}).catch(() => null)
  if (!r || !r.ok) return
  const { page } = await r.json()
  setView({ pages: page })
  show(null, page)
}
const newest = () => view.shown === view.pages ? null : open(view.pages)
const where = () => 'page ' + view.shown + ' of the board'

// Excalidraw elements from a command: full ones (from a file) keep their shape and get new ids where the page has them
// already; short ones (type, x, y, label, start, end) are filled in as Excalidraw's own skeletons
function fromJSON(list) {
  if (!list.every(e => e && typeof e === 'object' && typeof e.type === 'string')) throw new Error('each element needs a type')
  if (!list.every(e => e.id && e.version && e.seed)) return convertToExcalidrawElements(list, { regenerateIds: true })
  const els = restoreElements(list, null, { repairBindings: true })
  const taken = new Set(api.getSceneElementsIncludingDeleted().map(e => e.id))
  if (!els.some(e => taken.has(e.id))) return els
  const ids = new Map(els.map(e => [e.id, e.id + '-' + Math.random().toString(36).slice(2, 8)]))
  const to = id => ids.get(id) || id
  const bind = b => b ? { ...b, elementId: to(b.elementId) } : b
  return els.map(e => ({ ...e, id: to(e.id), containerId: e.containerId ? to(e.containerId) : e.containerId, frameId: e.frameId ? to(e.frameId) : e.frameId,
    boundElements: e.boundElements && e.boundElements.map(b => ({ ...b, id: to(b.id) })), startBinding: bind(e.startBinding), endBinding: bind(e.endBinding) }))
}
function counted(els) {
  const n = { shapes: 0, arrows: 0, labels: 0, pictures: 0, lines: 0 }
  for (const e of els) {
    if (['rectangle', 'ellipse', 'diamond', 'frame', 'magicframe'].includes(e.type)) n.shapes++
    else if (e.type === 'arrow') n.arrows++
    else if (e.type === 'text') n.labels++
    else if (e.type === 'image') n.pictures++
    else n.lines++
  }
  const one = { shapes: 'shape', arrows: 'arrow', labels: 'label', pictures: 'picture', lines: 'line' }
  const parts = Object.entries(n).filter(([, c]) => c).map(([k, c]) => c + ' ' + (c === 1 ? one[k] : k))
  return parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0] || 'nothing'
}

// Pointing: a ring round what the words name, for fifteen seconds; never kept in the page's picture
const plain = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim()
function named(els, words) {
  const want = plain(words).replace(/^["'“]|["'”]$/g, '')
  let best = null, score = Infinity
  for (const e of els) {
    const names = e.type === 'text' ? [e.originalText || e.text] : e.type === 'image' ? [e.customData && e.customData.picture, kept.get(e.fileId)] : e.type === 'frame' ? [e.name] : []
    for (const raw of names) {
      const t = plain(raw)
      if (!t) continue
      const s = t === want ? 0 : t.includes(want) ? 1 + t.length - want.length : want.includes(t) && t.length > 2 ? 1000 + want.length - t.length : Infinity
      if (s < score) { score = s; best = e }
    }
  }
  if (best && best.type === 'text' && best.containerId) return els.find(e => e.id === best.containerId) || best
  return best
}
function ring([x1, y1, x2, y2]) {
  const w = Math.max(40, (x2 - x1) * 1.42 + 20), h = Math.max(40, (y2 - y1) * 1.42 + 20), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2
  const [mark] = convertToExcalidrawElements([{ type: 'ellipse', x: cx - w / 2, y: cy - h / 2, width: w, height: h, strokeColor: MARK, strokeWidth: 4, backgroundColor: 'transparent', roughness: 1 }])
  const rest = api.getSceneElementsIncludingDeleted().filter(e => !isMark(e))
  api.updateScene({ elements: [...rest, { ...mark, locked: true, customData: { marker: true } }], captureUpdate: CaptureUpdateAction.NEVER })
  api.scrollToContent([mark], { fitToContent: true, animate: true, duration: 400 })
  clearTimeout(markTimer)
  markTimer = setTimeout(() => api.updateScene({ elements: api.getSceneElementsIncludingDeleted().filter(e => !isMark(e)), captureUpdate: CaptureUpdateAction.NEVER }), MARK_FOR)
}

// Labels are measured with the handwriting font Excalidraw draws them in: until it has loaded, they would be measured in
// another, narrower font, and drawn cut off in boxes too small for them (Mermaid's reader also keeps what it measured)
async function handwriting(text) {
  const loaded = Promise.all(['Excalifont', 'Virgil'].map(f => document.fonts.load('20px ' + f, (text || '') + 'Aa')))
  await Promise.race([loaded.catch(() => {}), new Promise(ok => setTimeout(ok, 5000))])
}

// What Claude does on the board, from the meet commands; each says in one plain line what it did
const DO = {
  async show(e) {
    await newest()
    const r = await fetch('pictures/' + encodeURIComponent(e.name))
    if (!r.ok) throw new Error('the room could not find ' + e.name)
    looks(GLIDE + 4000)
    await addPicture(e.name, await r.blob())
    return 'put ' + e.name + ' on ' + where()
  },
  async draw(e) {
    await newest()
    let els, files = []
    if (typeof e.mermaid === 'string') {
      const [{ parseMermaidToExcalidraw }] = await Promise.all([import('@excalidraw/mermaid-to-excalidraw'), handwriting(e.mermaid)])
      let got
      try { got = await parseMermaidToExcalidraw(e.mermaid, { themeVariables: { fontSize: '20px' } }) } catch (err) {
        throw new Error('Mermaid could not read the diagram: ' + String((err && err.message) || err).split('\n').filter(Boolean).slice(0, 2).join(' '))
      }
      els = convertToExcalidrawElements(got.elements, { regenerateIds: true })
      files = Object.values(got.files || {})
    } else {
      await handwriting(JSON.stringify(e.elements).slice(0, 20000))
      els = fromJSON(e.elements)
      files = Object.values(e.files || {}).filter(f => f && f.id && typeof f.dataURL === 'string' && f.dataURL.startsWith('data:image/'))
    }
    if (!els.length) throw new Error('the diagram has nothing to draw')
    looks(GLIDE + DRAWING + 4000)
    await add(els, files)
    return 'drew ' + counted(els) + ' on ' + where()
  },
  async point(e) {
    await newest()
    const els = live()
    if (!els.length) throw new Error(where() + ' is empty, so there is nothing to point at')
    const at = /^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/.exec(e.words)
    if (at) {
      const g = geometry(els), x = +at[1] / g.scale + g.minX - PAD, y = +at[2] / g.scale + g.minY - PAD
      ring([x - 20, y - 20, x + 20, y + 20])
      looks()
      return 'pointed at ' + at[1] + ',' + at[2] + ' of the newest picture of ' + where()
    }
    const it = named(els, e.words)
    if (!it) throw new Error('nothing on ' + where() + ' says "' + e.words + '"')
    ring(getCommonBounds([it]))
    looks()
    const what = it.type === 'image' ? (it.customData && it.customData.picture) || 'a picture' : (els.find(t => t.containerId === it.id) || it).originalText || it.text || e.words
    return 'pointed at "' + plain(what).slice(0, 80) + '" on ' + where()
  },
  async page(e) {
    await keep()
    setView({ pages: e.page })
    show(null, e.page)
    return 'started page ' + e.page + ' of the board'
  },
}
// One of them, in its turn (room.js's stage, which tells the room's server what was done): what it did, in a line, or an error
async function run(e) {
  if (!DO[e.do]) throw new Error('the board can\'t ' + e.do)
  return await DO[e.do](e)
}

// A picture you show with Show a picture: kept in the meeting's pictures/, then put on the page shown
async function addFile(file) {
  if (!file || !/^image\/(png|jpeg|gif|webp)$/.test(file.type) || !ready) return
  const r = await fetch('picture', { method: 'POST', headers: { 'Content-Type': file.type, 'X-Name': encodeURIComponent(file.name || 'picture') }, body: file })
  if (!r.ok) return
  const { name } = await r.json()
  await addPicture(name, file)
  looks()
  told(name)
}

async function start() {
  let pages = 1
  try { const s = await (await fetch('pages/state')).json(); pages = s.pages || 1; keptPages = new Set(s.kept || []) } catch {}
  setView({ pages })
  await open(pages)
  ready = true
}

function Pages() {
  const v = useSyncExternalStore(subscribe, () => view)
  return (
    <div className="board-pages" role="tablist" aria-label="Pages">
      <span>Page</span>
      {Array.from({ length: v.pages }, (_, i) => i + 1).map(n => (
        <button key={n} role="tab" aria-selected={n === v.shown} className={n === v.shown ? 'shown' : ''} title={'Page ' + n} onClick={() => open(n)}>{n}</button>
      ))}
      <button className="new" title="New page" aria-label="New page" onClick={newPage}>+</button>
    </div>
  )
}
function useDark() {
  const q = matchMedia('(prefers-color-scheme: dark)')
  const [dark, setDark] = useState(q.matches)
  useEffect(() => { const f = () => setDark(q.matches); q.addEventListener('change', f); return () => q.removeEventListener('change', f) }, [])
  return dark
}
// Excalidraw's props stay the same objects, so nothing but the theme ever draws it again (a fresh prop in the middle of a
// stroke loses the stroke)
const gotApi = a => { if (!api) { api = a; start() } }
const first = { appState: { viewBackgroundColor: 'transparent' } }
const ui = { canvasActions: { changeViewBackgroundColor: false, clearCanvas: false, export: false, loadScene: false, saveAsImage: false, saveToActiveFile: false, toggleTheme: null } }
const footer = <Footer><Pages /></Footer>
function Hint() {
  const v = useSyncExternalStore(subscribe, () => view)
  return v.empty ? <div className="board-hint">Draw here, or drop or paste a picture</div> : null
}
function Board() {
  const dark = useDark()
  return (
    <>
      <Excalidraw excalidrawAPI={gotApi} theme={dark ? 'dark' : 'light'} onChange={onChange} aiEnabled={false} initialData={first} UIOptions={ui}>
        {footer}
      </Excalidraw>
      <Hint />
    </>
  )
}

window.roomBoard = { run, ready: () => ready, add: addFile, keep }
const host = document.getElementById('board')
const mount = document.createElement('div')
mount.className = 'board-app'
host.append(mount)
createRoot(mount).render(<Board />)
