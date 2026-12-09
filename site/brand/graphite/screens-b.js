/* Codopus · Graphite 3 · group B screens. Runs after ui.js: a few more icons in the same hand, and the few lines that make these pages move. */
(() => {
  // ---- Icons added to the set: 16px grid, 1.5 stroke, round caps and joins, drawn like the ones in ui.js
  const icons = {
    flag: '<path d="M4 14V2.75M4 3.25h7.5l-1.6 2.75 1.6 2.75H4"/>',
    plug: '<path d="M6 2.25v3M10 2.25v3M4.25 5.25h7.5v2.5a3.750 3.750 0 0 1-7.5 0zM8 11.5v2.25"/>',
    moon: '<path d="M13 9.400A5.500 5.500 0 0 1 6.600 3 5.500 5.500 0 1 0 13 9.400z"/>',
    bell: '<path d="M4 11.250V7a4 4 0 0 1 8 0v4.250l1 1.250H3zM6.750 13.750a1.500 1.500 0 0 0 2.500 0"/>',
    keyboard: '<rect x="1.750" y="4" width="12.500" height="8" rx="1.750"/><path d="M4.500 6.750v.01M7 6.750v.01M9.500 6.750v.01M11.750 6.750v.01M5.250 9.500h5.500"/>',
    contrast: '<circle cx="8" cy="8" r="5.500"/><path d="M8 2.500v11M8 5.250a2.750 2.750 0 0 1 0 5.500"/>',
    speaker: '<path d="M2.500 6.250h2.250L8 3.500v9L4.750 9.750H2.500zM10.500 6a2.750 2.750 0 0 1 0 4M12.250 4.250a5.250 5.250 0 0 1 0 7.500"/>',
    list: '<path d="M5.750 4.250h7.750M5.750 8h7.750M5.750 11.750h7.750M2.750 4.250v.01M2.750 8v.01M2.750 11.750v.01"/>',
    gear: '<circle cx="8" cy="8" r="2"/><path d="M8 1.750v1.750M8 12.500v1.750M1.750 8h1.750M12.500 8h1.750M3.600 3.600l1.250 1.250M11.150 11.150l1.250 1.250M3.600 12.400l1.250-1.250M11.150 4.850l1.250-1.250"/>',
    agents: '<rect x="3" y="4.500" width="10" height="7.500" rx="2"/><path d="M8 2.250v2.250M6 8v.75M10 8v.75M1.500 7.500v2M14.500 7.500v2"/>',
    aside: '<path d="M3 4.250h10M3 8h5.500M3 11.750h3.500M10.250 9.500l2.250 2.250-2.250 2.250"/>',
  }
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(icons).map(([n, d]) => `<symbol id="${n}" viewBox="0 0 16 16">${d}</symbol>`).join('')}</svg>`)

  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)]

  // ---- A drawer opens and closes its own space
  $$('.drawer-head').forEach(h => h.addEventListener('click', () => {
    const d = h.parentElement, fold = d.querySelector('.fold')
    d.classList.toggle('is-open'); fold && fold.classList.toggle('is-closed', !d.classList.contains('is-open'))
    h.setAttribute('aria-expanded', d.classList.contains('is-open'))
  }))
  // ---- Progress: an area's row opens in place, one at a time. The row under the pointer, or else the open one, is the area
  //      whose share of each day the month's bars show in ink
  const mbars = document.querySelector('.mbars')
  const inkArea = () => {
    if (!mbars) return
    const r = document.querySelector('.arow:hover, .arow.is-hover') || document.querySelector('.arow-w.is-open > .arow')
    if (r) mbars.dataset.area = r.dataset.area; else mbars.removeAttribute('data-area')
  }
  $$('.arow').forEach(r => {
    r.addEventListener('click', () => {
      const w = r.parentElement, open = !w.classList.contains('is-open')
      $$('.arow-w.is-open').forEach(x => { x.classList.remove('is-open'); x.querySelector('.fold').classList.add('is-closed'); x.querySelector('.arow').setAttribute('aria-expanded', 'false') })
      if (open) { w.classList.add('is-open'); w.querySelector('.fold').classList.remove('is-closed'); r.setAttribute('aria-expanded', 'true') }
      inkArea()
    })
    r.addEventListener('mouseenter', inkArea); r.addEventListener('mouseleave', inkArea)
  })
  // ---- Show and Hide of a band
  $$('[data-more]').forEach(b => b.addEventListener('click', () => {
    const fold = document.getElementById(b.dataset.more), closed = fold.classList.toggle('is-closed')
    b.firstChild.textContent = closed ? 'Show' : 'Hide'
  }))
  // ---- A setting knows its default (data-default on its row): changed, the row takes its dot and its Reset; Reset puts it back
  const rowOf = el => el.closest('.set-row[data-default]')
  const say = (row, v) => {   // a select's row takes a new value: its words tick, its menu moves the tick
    const t = row.querySelector('.select .tick-num'); if (t) { t.textContent = v; window.replay(t, 'is-ticking') }
    $$('.pick-menu .menu-item', row).forEach(x => x.setAttribute('aria-checked', x.firstChild.textContent === v))
    row.classList.toggle('is-changed', v !== row.dataset.default)
  }
  $$('.sets .switch').forEach(s => s.addEventListener('click', () => { const row = rowOf(s); if (row) row.classList.toggle('is-changed', s.getAttribute('aria-checked') !== row.dataset.default) }))
  $$('.pick-menu .menu-item').forEach(it => it.addEventListener('click', () => { const row = rowOf(it); if (row) say(row, it.firstChild.textContent) }))
  $$('.sets .reset').forEach(b => b.addEventListener('click', () => {
    const row = rowOf(b); if (!row) return
    const s = row.querySelector('.switch'); if (s) { s.setAttribute('aria-checked', row.dataset.default); row.classList.remove('is-changed') } else say(row, row.dataset.default)
  }))
  // a select that has a menu shows that it is open (ui.js opens and closes the menu itself, before this runs)
  document.addEventListener('click', () => $$('.select[data-menu]').forEach(s => s.classList.toggle('is-open', document.getElementById(s.dataset.menu).classList.contains('is-open'))))
  // ---- Settings: the segment at the title's right picks one of the page's views
  $$('.sviews').forEach(seg => $$('button', seg).forEach((b, i) => b.addEventListener('click', () => $$('.sview').forEach((v, k) => { v.hidden = k !== i; if (k === i) window.replay(v, 'is-switching') }))))
  // ---- Appearance: the three looks really change the page
  $$('.look').forEach(b => b.addEventListener('click', () => {
    $$('.look').forEach(x => x.setAttribute('aria-pressed', x === b))
    const t = b.dataset.look
    if (t === 'system') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = t
  }))
  // ---- Copy: the button says so for a moment
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const was = b.innerHTML; b.classList.add('is-said'); b.innerHTML = '<svg class="ic ic-s"><use href="#check"/></svg>Copied'
    setTimeout(() => { b.classList.remove('is-said'); b.innerHTML = was }, 1600)
  }))
  // ---- An update downloading: the bar and its figures move together
  $$('[data-updating]').forEach(box => {
    const bar = box.querySelector('.bar'), txt = box.querySelector('.pct'), size = 7.4
    txt.classList.add('tick-num')
    let p = Number(box.dataset.updating)
    setInterval(() => {
      p = p >= 96 ? 12 : p + 3
      bar.style.setProperty('--v', `${p}%`); bar.firstElementChild.style.setProperty('--v', `${p}%`)
      txt.textContent = `${p}% · ${(size * p / 100).toFixed(1).replace(/\.0$/, '')} MB`; window.replay(txt, 'is-ticking')
    }, 900)
  })
  // ---- Dictation: the words arrive as they are heard
  $$('[data-said]').forEach(el => {
    const words = el.dataset.said.split(' '); let n = words.length
    setInterval(() => { n = n >= words.length + 6 ? 1 : n + 1; el.textContent = words.slice(0, Math.min(n, words.length)).join(' ') }, 320)
  })
})()
