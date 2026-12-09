/* Codopus · Graphite · scene.js: plays short scripted scenes on the real parts, so motion can be seen. Loaded after ui.js.
   It adds no motion of its own to the app: a scene only sets the classes and states the app would set, and ui.css moves them.
   The one thing it draws is the pointer of the demonstration (a plain ring), and the short fade that cuts a scene back to its start.

   A scene:   Scene.define('card-arrive', { root: '#card-arrive', loop: false }, async s => { ... })
   A page's:  Scene.page({ pause: 2600 }, async s => { ... })        (root is the body, it loops with a pause)
   In a scene:  s.$(sel) s.$$(sel)   parts inside the root
                await s.wait(ms)     the only way time passes; a stopped scene ends at its next wait
                await s.at(ms)       waits until that moment of the scene, counted from its start
                s.quiet(fn)          changes made at once, with no transition or animation
                await s.cut(fn)      fades the root out, makes the changes at once, fades it in: how a scene returns to its start
                await s.tap(el)      the pointer goes to el and presses it (the press is shown; the scene does what the press does)
                await s.click(el)    tap, then el.click()
                await s.point(el)    the pointer goes to el;  s.unpoint() hides it
                await s.type(el, words, msPerLetter)
                s.replay(el, cls)    restarts a css animation that a class carries
   Starting:  ?play in the address plays a page's scene; a book that embeds the page (?embed) sends { codopus: 'play' | 'stop' } and
              { codopus: 'theme', theme }.  ?at=SECONDS (with ?play, or ?scene=ID in a book) freezes everything at that moment of
              the scene, mid-transition, and sets data-frozen on <html>: a filmstrip is one picture for each moment.
   Parts with data-scene="ID" play once each time they come into view (Scene.watch()), and again on a press of [data-scene-replay="ID"].
   With "reduce motion" nothing plays: a scene is run through at once to its end state. */
(() => {
  const root = document.documentElement
  const q = new URLSearchParams(location.search)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const STOP = { stop: true }
  const scenes = {}
  let frozen = false

  if (q.get('theme') && !root.classList.contains('b-root')) root.setAttribute('data-theme', q.get('theme'))
  if (q.has('embed')) root.classList.add('is-embed')

  document.head.insertAdjacentHTML('beforeend', `<style>
.no-anim, .no-anim *, .no-anim *::before, .no-anim *::after { transition: none !important; animation: none !important; }
.scene-ptr { position: absolute; z-index: 999; left: 0; top: 0; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; background: color-mix(in srgb, var(--text-1) 8%, transparent); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--text-1) 50%, transparent); translate: var(--px, 0) var(--py, 0); opacity: 0; pointer-events: none; transition: translate 420ms var(--ease-glide), scale 80ms var(--ease-settle), opacity 140ms var(--ease-leave); }
body > .scene-ptr { position: fixed; }
.scene-ptr.is-on { opacity: 1; }
.scene-ptr.is-down { scale: 0.78; }
.scene-fade { transition: opacity 200ms var(--ease-settle); }
.scene-fade.is-cut { opacity: 0; transition: opacity 140ms var(--ease-leave); }
.is-embed, .is-embed body { overflow: hidden; }
.is-embed ::-webkit-scrollbar { display: none; }
</style>`)

  const el = x => typeof x === 'string' ? document.querySelector(x) : x

  function api(sc, tk, instant) {
    const live = () => sc.token === tk && !frozen
    const s = {
      root: sc.root,
      instant,
      $: sel => sc.root.querySelector(sel),
      $$: sel => [...sc.root.querySelectorAll(sel)],
      wait: ms => new Promise((ok, no) => {
        if (!live()) return no(STOP)
        if (instant) return ok()
        setTimeout(() => live() ? ok() : no(STOP), ms)
      }),
      at: ms => s.wait(Math.max(0, ms - (performance.now() - sc.t0))),
      quiet: fn => { sc.root.classList.add('no-anim'); fn(); void sc.root.offsetWidth; if (!instant) sc.root.classList.remove('no-anim') },
      cut: async fn => {
        if (instant) return fn()
        const f = sc.fade
        f.classList.add('scene-fade', 'is-cut'); s.unpoint()
        await s.wait(160)
        s.quiet(fn)
        f.classList.remove('is-cut')
        await s.wait(220)
      },
      replay: (e, cls) => { if (!e) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls) },
      point: async (target, { dx = 0, dy = 0, ms = 440 } = {}) => {
        if (instant) return
        const t = el(target); if (!t) return
        const a = t.getBoundingClientRect(), fixed = sc.root === document.body, b = fixed ? { left: 0, top: 0 } : sc.root.getBoundingClientRect()
        const x = a.left - b.left + a.width / 2 + dx + (fixed ? 0 : sc.root.scrollLeft), y = a.top - b.top + a.height / 2 + dy + (fixed ? 0 : sc.root.scrollTop)
        const p = sc.ptr
        if (!p.classList.contains('is-on')) {   // it appears a little way off, then travels
          p.style.transition = 'none'; p.style.setProperty('--px', `${x + 46}px`); p.style.setProperty('--py', `${y + 34}px`); void p.offsetWidth; p.style.transition = ''
          p.classList.add('is-on')
        }
        p.style.setProperty('--px', `${x}px`); p.style.setProperty('--py', `${y}px`)
        await s.wait(ms)
      },
      unpoint: () => sc.ptr.classList.remove('is-on', 'is-down'),
      tap: async (target, o) => {
        const t = el(target); if (!t || instant) return
        await s.point(t, o)
        sc.ptr.classList.add('is-down'); t.classList.add('is-pressed')
        await s.wait(120).finally(() => { sc.ptr.classList.remove('is-down'); t.classList.remove('is-pressed') })
        await s.wait(60)
      },
      click: async (target, o) => { const t = el(target); await s.tap(t, o); if (t) t.click() },
      type: async (target, words, ms = 38) => {
        const t = el(target), put = v => { if ('value' in t) t.value = v; else t.textContent = v }
        if (instant) return put(words)
        for (let i = 1; i <= words.length; i++) { put(words.slice(0, i)); await s.wait(words[i - 1] === ' ' ? ms * 1.6 : ms) }
      },
    }
    return s
  }

  async function play(id, { instant = false, loop } = {}) {
    const sc = scenes[id]; if (!sc || frozen) return
    const tk = ++sc.token, s = api(sc, tk, instant || calm)
    sc.playing = true
    const again = loop === undefined ? sc.loop : loop
    try {
      do {
        sc.t0 = performance.now()
        await sc.fn(s)
        if (s.instant) break
        s.unpoint()
        if (again) await s.wait(sc.pause)
      } while (again)
    } catch (e) { if (e !== STOP) throw e }
    finally {
      if (s.instant) { void sc.root.offsetWidth; sc.root.classList.remove('no-anim') }
      if (sc.token === tk) { sc.playing = false; sc.ptr.classList.remove('is-on', 'is-down'); sc.root.dispatchEvent(new CustomEvent('scene-end', { bubbles: true })) }
    }
  }
  const stop = id => { const sc = scenes[id]; if (!sc) return; sc.token++; sc.playing = false; sc.ptr.classList.remove('is-on', 'is-down'); sc.fade.classList.remove('is-cut') }
  function freeze() {
    frozen = true
    document.getAnimations().forEach(a => { try { a.pause() } catch (e) {} })
    root.dataset.frozen = '1'
  }

  function define(id, opts, fn) {
    if (typeof opts === 'function') { fn = opts; opts = {} }
    const r = el(opts.root || `[data-scene="${id}"]`)
    if (!r) return
    const ptr = document.createElement('span'); ptr.className = 'scene-ptr'; r.appendChild(ptr)
    scenes[id] = { id, root: r, fade: el(opts.fade) || (r === document.body ? r : r), ptr, fn, token: 0, pause: opts.pause === undefined ? 2400 : opts.pause, loop: !!opts.loop, playing: false }
  }

  // a page's own scene: starts on ?play, or when the book that embeds it says so
  function page(opts, fn) {
    if (typeof opts === 'function') { fn = opts; opts = {} }
    define('page', Object.assign({ root: document.body, loop: true, pause: 2600 }, opts), fn)
    const at = parseFloat(q.get('at'))
    const go = () => {
      if (q.has('play') || !isNaN(at)) { play('page'); if (!isNaN(at)) setTimeout(freeze, at * 1000) }
      if (window.parent !== window) window.parent.postMessage({ codopus: 'ready', page: location.pathname.split('/').pop() }, '*')
    }
    if (document.readyState === 'complete') go(); else addEventListener('load', go)
  }
  addEventListener('message', e => {
    const m = e.data; if (!m || !m.codopus) return
    if (m.codopus === 'theme') root.setAttribute('data-theme', m.theme)
    if (m.codopus === 'play' && scenes.page && !scenes.page.playing) play('page')
    if (m.codopus === 'stop') stop('page')
  })

  // parts of a book: each plays once when it comes into view, again on Replay; ?scene=ID&at=S freezes one
  function watch() {
    const one = q.get('scene'), at = parseFloat(q.get('at'))
    document.addEventListener('click', e => { const b = e.target.closest('[data-scene-replay]'); if (b) { const id = b.getAttribute('data-scene-replay'); stop(id); play(id) } })
    if (one) {
      const sc = scenes[one]; if (!sc) { root.dataset.frozen = 'none'; return }
      const start = () => { sc.root.scrollIntoView({ block: 'center' }); requestAnimationFrame(() => requestAnimationFrame(() => { play(one); if (!isNaN(at)) setTimeout(freeze, at * 1000) })) }
      if (document.readyState === 'complete') start(); else addEventListener('load', start)
      return
    }
    if (calm || !('IntersectionObserver' in window)) { Object.keys(scenes).forEach(id => id !== 'page' && play(id, { instant: true })); return }
    const io = new IntersectionObserver(es => es.forEach(en => {
      const id = en.target.getAttribute('data-scene'); if (!scenes[id]) return
      if (en.isIntersecting && en.intersectionRatio >= 0.55) { if (!scenes[id].playing) play(id) }
      else if (!en.isIntersecting) stop(id)
    }), { threshold: [0, 0.55] })
    Object.values(scenes).forEach(sc => sc.id !== 'page' && io.observe(sc.root))
    document.addEventListener('visibilitychange', () => { if (document.hidden) Object.keys(scenes).forEach(stop) })
  }

  window.Scene = { define, page, play, stop, freeze, watch, scenes, calm }
})()
