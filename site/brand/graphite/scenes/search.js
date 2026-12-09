/* search: the field opens from its button in the filter row, "sign" is typed, the hits arrive with the found words marked and the
   line above says how many, then the cross clears the field and it shuts. About 9 s, then it starts again.
   Every change is the app's own: a class on the field, a view shown, a figure replaced. */
Scene.page({ pause: 2000 }, async s => {
  const $ = s.$
  const field = $('.tabsearch'), box = field.querySelector('input'), cross = field.querySelector('.x')
  const line = $('.list-head .lh-n'), pager = $('.list-head .end'), hits = $('[data-view="hits"]'), all = $('[data-view="all"]'), list = $('#list')
  const show = (view, words, pages) => { hits.hidden = view !== hits; all.hidden = view !== all; line.textContent = words; pager.hidden = !pages; list.scrollTop = 0 }

  await s.cut(() => {
    field.classList.remove('is-open', 'is-focus'); box.value = ''
    ;[hits, all, line].forEach(e => e.classList.remove('is-switching', 'is-ticking'))
    show(all, '1–40 of 1,962', true)
  })
  await s.wait(700)

  // the field opens where its button was
  await s.tap(field)
  field.classList.add('is-open', 'is-focus'); s.unpoint()
  await s.wait(700)

  // the words are typed, and what they find arrives
  await s.type(box, 'sign', 120)
  await s.wait(260)
  show(hits, '7 of 1,962', false); s.replay(hits, 'is-switching'); s.replay(line, 'is-ticking')
  await s.wait(3200)

  // the cross clears the field and shuts it; the list is whole again
  await s.tap(cross)
  box.value = ''; field.classList.remove('is-open', 'is-focus')
  show(all, '1–40 of 1,962', true); s.replay(all, 'is-switching'); s.replay(line, 'is-ticking')
  s.unpoint()
  await s.wait(1500)
})
