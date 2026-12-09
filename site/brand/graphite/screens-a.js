/* Codopus · Graphite 3 · group A screens: a few more icons in the same set, and the few lines that make these pages move.
   Loaded after ui.js. All looks live in screens-a.css. */
(() => {
  // ---- Icons added to the set: 16px grid, 1.5 stroke, round caps and joins, as in ui.js
  const icons = {
    'arrow-left': '<path d="M13 8H3M7 4 3 8l4 4"/>',
    target: '<circle cx="8" cy="8" r="4.25"/><path d="M8 1.75v2.5M8 11.75v2.5M1.75 8h2.5M11.75 8h2.5"/>',
  }
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(icons).map(([n, d]) => `<symbol id="${n}" viewBox="0 0 16 16">${d}</symbol>`).join('')}</svg>`)

  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)]

  // ---- Groups that open and close: Earlier, Archived
  $$('button.list-cap').forEach(h => h.addEventListener('click', () => h.parentElement.classList.toggle('is-open')))
  $$('.footbar > button').forEach(b => b.addEventListener('click', () => { const open = b.parentElement.classList.toggle('is-open'); b.nextElementSibling?.classList.toggle('is-closed', !open) }))

  // ---- The search field of the filter row: a press on it opens it, its cross clears and shuts it
  $$('.tabsearch').forEach(f => {
    const box = f.querySelector('input')
    f.addEventListener('click', e => {
      if (e.target.closest('[data-search-shut]')) { e.preventDefault(); box.value = ''; box.blur(); f.classList.remove('is-open', 'is-focus') }
      else f.classList.add('is-open', 'is-focus')
    })
  })
  $$('.tickbox').forEach(b => b.addEventListener('click', () => b.classList.toggle('is-on')))

  // ---- A command's log: a new line arrives at the foot while the page is open
  $$('[data-log]').forEach(body => {
    const lines = JSON.parse(body.dataset.log)
    let i = 0, t = new Date(2026, 11, 8, 14, 11, 52)
    setInterval(() => {
      t = new Date(t.getTime() + (3 + (i * 7) % 9) * 1000)
      const stamp = t.toTimeString().slice(0, 8)
      $$('.is-new', body).forEach(l => l.classList.remove('is-new'))
      body.insertAdjacentHTML('beforeend', `<div class="is-new is-fresh"><span class="t">${stamp}</span><span>${lines[i % lines.length]}</span></div>`)
      if (body.children.length > 60) body.firstElementChild.remove()
      i++
    }, 2200)
  })

  // ---- Dictation: the words that are sure are ink, the ones still being heard are grey, and they keep coming
  $$('[data-dictate]').forEach(box => {
    const words = box.dataset.dictate.split(' '), said = box.querySelector('.said'), hearing = box.querySelector('.hearing'), time = document.querySelector('.dict-time')
    let n = Number(box.dataset.from || 6)
    const draw = () => {
      said.textContent = words.slice(0, Math.max(0, n - 3)).join(' ') + ' '
      hearing.textContent = words.slice(Math.max(0, n - 3), n).join(' ')
      if (time) time.textContent = `0:${String(Math.round(n * 0.55) + 1).padStart(2, '0')}`
    }
    draw()
    setInterval(() => { n = n >= words.length + 3 ? 4 : n + 1; draw() }, 420)
  })

  // ---- The machine's hover card sits above its own figure
  $$('.hover-anchor[data-fig]').forEach(a => {
    const fig = $$('.figs .fig')[Number(a.dataset.fig)]
    if (!fig) return
    fig.classList.add('is-hover')
    const left = fig.getBoundingClientRect().left - a.offsetParent.getBoundingClientRect().left
    const x = Math.max(12, left - 4)
    a.style.left = `${x}px`
    a.querySelector('.hovercard')?.style.setProperty('--at', `${Math.round(left - x + fig.offsetWidth / 2 - 5)}px`)
  })

  // ---- The narrow window: the panel is a sheet that a press opens and shuts
  $$('[data-sheet]').forEach(b => b.addEventListener('click', () => document.querySelector('.window.is-narrow').classList.toggle('is-shut')))

  // ---- Take control and Hand back swap the two states of the task's screen
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-control]'); if (!b) return
    const v = b.closest('.viewer'); v.dataset.mode = b.dataset.control
    $$('[data-when]', v).forEach(x => x.toggleAttribute('hidden', x.dataset.when !== b.dataset.control))   // the pointers are svg, which has no .hidden
    v.querySelector('.screenbar').dataset.state = b.dataset.control === 'yours' ? 'waiting' : 'working'
    v.querySelector('.tscreen').classList.toggle('is-yours', b.dataset.control === 'yours')
  })

  // ---- Disk space: a press frees it, and says how much
  $$('[data-free]').forEach(b => b.addEventListener('click', () => {
    const box = b.closest('.wait-solo'), bar = box.querySelector('.bar > i')
    box.querySelector('.wait-acts').hidden = true; box.querySelector('.wait-busy').hidden = false
    if (bar) bar.style.width = '95.7%'
    setTimeout(() => { box.classList.add('is-done'); box.innerHTML = '<div class="answered" data-state="done"><svg class="ic ic-s"><use href="#check"/></svg><span class="said">I freed 9 GB</span><span class="rest">21 GB left</span></div>' }, 2400)
  }))
})()
