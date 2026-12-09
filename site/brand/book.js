/* Codopus brand books: the few lines the four books share.
   Theme (the Mac's setting first, then the switch), sections on the other ground, values that copy on a press,
   a screen opened large, the chapter being read, and replay for what moves. No network, nothing stored on disk. */
(function () {
  var root = document.documentElement
  var errors = 0
  window.addEventListener('error', function () { errors++; root.dataset.errors = errors })
  window.addEventListener('unhandledrejection', function () { errors++; root.dataset.errors = errors })
  root.dataset.errors = 0

  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)) }
  var media = window.matchMedia('(prefers-color-scheme: dark)')
  var picked = null
  try { picked = sessionStorage.getItem('codopus-book-theme') } catch (e) {}
  var m = /[?&]theme=(light|dark)/.exec(location.search); if (m) picked = m[1]

  function theme() { return picked || (media.matches ? 'dark' : 'light') }
  function apply() {
    var t = theme(), other = t === 'dark' ? 'light' : 'dark'
    root.setAttribute('data-theme', t)
    $$('.b-inv').forEach(function (el) { el.setAttribute('data-theme', other) })
    $$('.b-only-light, .b-only-dark').forEach(function (el) {
      var scope = el.closest('[data-theme]'), st = scope ? scope.getAttribute('data-theme') : t
      el.hidden = el.classList.contains('b-only-light') ? st !== 'light' : st !== 'dark'
    })
    $$('[data-b-theme-word]').forEach(function (el) { el.textContent = t === 'dark' ? 'Dark' : 'Light' })
    $$('a[data-book]').forEach(function (a) { a.href = a.getAttribute('data-book') + (picked ? '?theme=' + picked : '') + (a.getAttribute('data-hash') || '') })
    document.dispatchEvent(new CustomEvent('b-theme'))
  }
  apply()
  media.addEventListener('change', apply)
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-b-theme]')
    if (!b) return
    picked = theme() === 'dark' ? 'light' : 'dark'
    try { sessionStorage.setItem('codopus-book-theme', picked) } catch (err) {}
    apply()
  })

  // a value copies on a press
  function fallback(v) {
    var t = document.createElement('textarea'); t.value = v; t.style.position = 'fixed'; t.style.opacity = '0'
    document.body.appendChild(t); t.select()
    try { document.execCommand('copy') } catch (e) {}
    document.body.removeChild(t)
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]')
    if (!b) return
    var v = b.getAttribute('data-copy')
    var done = function () { b.classList.add('is-copied'); setTimeout(function () { b.classList.remove('is-copied') }, 900) }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, function () { fallback(v); done() })
    else { fallback(v); done() }
  })

  // the chapter being read
  var links = $$('.b-bar-ch a')
  if (links.length && 'IntersectionObserver' in window) {
    var seen = {}
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { seen[en.target.id] = en.isIntersecting })
      var here = null
      links.forEach(function (a) { var id = a.getAttribute('href').slice(1); if (seen[id]) here = here || a })
      if (here) links.forEach(function (a) { a.classList.toggle('is-here', a === here) })
    }, { rootMargin: '-45% 0px -50% 0px' })
    $$('[data-chapter]').forEach(function (el) { io.observe(el) })
  }

  // replay: a motion the page registered by name, or a part restarted by drawing it afresh
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-replay]')
    if (!b) return
    var name = b.getAttribute('data-replay')
    if (window.bookMotions && window.bookMotions[name]) { window.bookMotions[name](); return }
    $$(name).forEach(function (el) { el.parentNode.replaceChild(el.cloneNode(true), el) })
  })

  // a screen opens large
  var box = document.querySelector('.b-box')
  if (box) {
    var img = box.querySelector('img'), title = box.querySelector('b'), cap = box.querySelector('.b-box-cap'), live = box.querySelector('[data-live]'), tog = box.querySelector('[data-box-theme]')
    var body = box.querySelector('.b-box-body')
    var cur = null, boxTheme = null
    var show = function () {
      img.src = cur.getAttribute('data-' + boxTheme)
      tog.textContent = boxTheme === 'dark' ? 'Show in light' : 'Show in dark'
    }
    var close = function () { box.classList.remove('is-open'); document.body.style.overflow = ''; img.removeAttribute('src') }
    document.addEventListener('click', function (e) {
      var s = e.target.closest('.b-shot')
      if (s) {
        cur = s
        var scope = s.closest('[data-theme]')
        boxTheme = s.getAttribute('data-show') || (scope ? scope.getAttribute('data-theme') : theme())
        if (!s.getAttribute('data-' + boxTheme)) boxTheme = boxTheme === 'dark' ? 'light' : 'dark'
        title.textContent = s.getAttribute('data-title'); cap.textContent = s.getAttribute('data-cap') || ''
        if (s.getAttribute('data-live')) { live.href = s.getAttribute('data-live'); live.hidden = false } else live.hidden = true
        tog.hidden = !s.getAttribute('data-dark') || !s.getAttribute('data-light')
        show(); box.classList.add('is-open'); body.scrollTop = 0; document.body.style.overflow = 'hidden'
        return
      }
      if (e.target.closest('[data-box-theme]')) { boxTheme = boxTheme === 'dark' ? 'light' : 'dark'; show(); return }
      if (e.target.closest('[data-box-close]') || e.target === body) close()
    })
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('is-open')) close() })
  }

  // a screen that plays: the live Graphite page in a frame over its picture, loaded when near, playing only in view.
  // The frame is the page at 1440 by 900, scaled to its window; the picture under it keeps the place, so nothing shifts.
  var stages = $$('[data-live-page]')
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (stages.length && !calm && 'IntersectionObserver' in window) {
    var themeOf = function (el) { var sc = el.closest('[data-theme]'); return sc ? sc.getAttribute('data-theme') : theme() }
    var fit = function (st) { st.style.setProperty('--b-k', st.clientWidth / (+st.getAttribute('data-w') || 1440)) }
    var say = function (st, m) { var f = st.querySelector('iframe'); if (f && f.contentWindow && st.__ready) f.contentWindow.postMessage(m, '*') }
    var load = function (st) {
      if (st.querySelector('iframe')) return
      var f = document.createElement('iframe')
      f.setAttribute('tabindex', '-1'); f.setAttribute('aria-hidden', 'true'); f.setAttribute('scrolling', 'no'); f.title = ''
      f.src = st.getAttribute('data-live-page') + '?embed&theme=' + themeOf(st)
      f.style.width = (+st.getAttribute('data-w') || 1440) + 'px'; f.style.height = (+st.getAttribute('data-h') || 900) + 'px'
      fit(st); st.appendChild(f)
    }
    var unload = function (st) { var f = st.querySelector('iframe'); if (f) { st.removeChild(f); st.__ready = false; st.classList.remove('is-live') } }
    window.addEventListener('message', function (e) {
      if (!e.data || e.data.codopus !== 'ready') return
      stages.forEach(function (st) {
        var f = st.querySelector('iframe'); if (!f || f.contentWindow !== e.source) return
        st.__ready = true; st.classList.add('is-live')
        if (st.__seen) say(st, { codopus: 'play' })
      })
    })
    var near = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) load(en.target); else unload(en.target) }) }, { rootMargin: '900px 0px' })
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (en) { var st = en.target; st.__seen = en.isIntersecting; say(st, { codopus: st.__seen ? 'play' : 'stop' }) })
    }, { threshold: 0.35 })
    stages.forEach(function (st) { near.observe(st); seen.observe(st) })
    window.addEventListener('resize', function () { stages.forEach(fit) })
    document.addEventListener('b-theme', function () { stages.forEach(function (st) { say(st, { codopus: 'theme', theme: themeOf(st) }) }) })
    document.addEventListener('visibilitychange', function () { stages.forEach(function (st) { say(st, { codopus: document.hidden || !st.__seen ? 'stop' : 'play' }) }) })
  }
})()
