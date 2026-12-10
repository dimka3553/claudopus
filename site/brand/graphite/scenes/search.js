/* search: the search button in the filter row opens the field under the row, "sign" is typed, Search is pressed, the hits arrive with
   the found words marked and the line under them says how many, then the cross clears the field and it shuts. About 9 s, then it
   starts again. Every change is the app's own: a class on the field, a view shown, a figure replaced. */
Scene.page({ pause: 2000 }, async s => {
  const $ = s.$
  const row = $('.searchrow'), field = $('.tabsearch'), box = field.querySelector('input'), cross = field.querySelector('.x')
  const open = $('.tabs-end [aria-label="Search tasks by name"]'), go = row && row.querySelector(':scope > .btn')
  const line = $('.list-pager .lh-n'), pager = $('.list-pager .end'), hits = $('[data-view="hits"]'), all = $('[data-view="all"]'), list = $('#list')
  const count = $('.list-title .count')
  const show = (view, words, pages) => { hits.hidden = view !== hits; all.hidden = view !== all; if (count) count.textContent = view === hits ? '7' : '1,962'; if (line) { line.hidden = false; line.textContent = words } if (pager) pager.hidden = !pages; if (list) list.scrollTop = 0 }
  const shown = on => {
    if (row) row.style.display = on ? '' : 'none'
    field.classList.toggle('is-open', on); field.classList.toggle('is-focus', on)
    if (open) { open.classList.toggle('is-pressed', on); open.setAttribute('aria-pressed', on) }
  }

  await s.cut(() => {
    shown(false); box.value = ''
    ;[hits, all, line].forEach(e => e && e.classList.remove('is-switching', 'is-ticking'))
    show(all, '1–40 of 1,962', true)
  })
  await s.wait(700)

  // the field opens under the filter row
  await s.tap(open)
  shown(true); s.replay(row, 'is-landing'); s.unpoint()
  await s.wait(700)

  // the words are typed, Search is pressed, and what they find arrives
  await s.type(box, 'sign', 120)
  await s.wait(260)
  await s.tap(go)
  show(hits, '7 of 1,962', false); s.replay(hits, 'is-switching'); s.replay(line, 'is-ticking'); s.unpoint()
  await s.wait(3200)

  // the cross clears the field and shuts it; the list is whole again
  await s.tap(cross)
  box.value = ''; shown(false)
  show(all, '1–40 of 1,962', true); s.replay(all, 'is-switching'); s.replay(line, 'is-ticking')
  s.unpoint()
  await s.wait(1500)
})
