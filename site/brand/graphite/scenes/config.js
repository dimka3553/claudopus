/* config: a switch is pressed and slides, and its row takes the dot of a changed setting; a select opens, another model is picked,
   its words tick over; with the pointer on that row its Reset shows, and a press puts the setting back. About 9 s, then again.
   Every change is the page's own: the presses are real presses, and screens-b.js does what the app does with them. */
Scene.page({ pause: 2400 }, async s => {
  const $$ = s.$$
  // found by what they are, not by their words: the first switch that is off by default, and the select that has a menu
  const links = $$('.sets .set-row[data-default="false"]').find(r => r.querySelector('.switch')), menu = s.$('.pick-menu'), most = menu.closest('.set-row')
  const sw = links.querySelector('.switch'), sel = most.querySelector('.select'), was = most.dataset.default
  const items = [...menu.querySelectorAll('.menu-item')], pick = items[2]
  const on = r => { $$('.set-row.is-hover').forEach(x => x.classList.remove('is-hover')); if (r) r.classList.add('is-hover') }   // the row the pointer is on

  await s.cut(() => {
    sw.setAttribute('aria-checked', 'false'); links.classList.remove('is-changed')
    most.querySelector('.tick-num').textContent = was; most.classList.remove('is-changed')
    items.forEach(i => { i.setAttribute('aria-checked', i.firstChild.textContent === was); i.classList.remove('is-hover') })
    menu.classList.remove('is-open'); sel.classList.remove('is-open'); on(null)
  })
  await s.wait(500)

  // a switch: the thumb slides, the row is now a changed one
  await s.point(sw); on(links)
  await s.wait(250)
  await s.click(sw)
  await s.wait(1000)

  // a select: its menu opens under it, a choice is picked, the words tick over
  await s.point(sel); on(most)
  await s.wait(200)
  await s.click(sel)
  await s.wait(450)
  await s.point(pick, { ms: 320 }); pick.classList.add('is-hover')
  await s.wait(250)
  await s.click(pick); pick.classList.remove('is-hover'); on(null)
  await s.wait(900)

  // the changed setting shows its Reset while the pointer is on its row; a press puts it back
  const reset = most.querySelector('.reset')
  await s.point(reset); on(most)
  await s.wait(700)
  await s.click(reset)
  await s.wait(700)
  on(null)
})
