/* progress: the page arrives and its figures and bars draw once, together; a day is pointed at and says its count; an area's
   row is hovered (its share of each day turns to ink), opened in place, and closed again. About 9 s, then it starts again.
   Every change is the app's own: a class, a fold, the row's press. */
Scene.page({ pause: 2400 }, async s => {
  const $ = s.$, $$ = s.$$
  const view = $('.page-inner'), figs = $('.pfigs'), chart = $('.mbars'), day = $$('.mbars .dbar')[11]
  const row = $('.arow'), wrap = row.parentElement
  const over = on => { row.classList.toggle('is-hover', on); row.dispatchEvent(new Event(on ? 'mouseenter' : 'mouseleave')) }
  const pick = on => { day.classList.toggle('is-hover', on); day.querySelector('.tip').classList.toggle('is-open', on) }

  await s.cut(() => {
    if (wrap.classList.contains('is-open')) row.click()
    over(false); pick(false)
    view.classList.add('view'); view.classList.remove('is-switching'); figs.classList.remove('is-drawing'); chart.classList.remove('is-drawing')
    view.style.visibility = 'hidden'
  })
  try { await s.wait(300) } finally { view.style.visibility = '' }   // a scene that is stopped here still leaves the page in view

  // the page arrives: the figures and the bars draw once, all together
  s.replay(view, 'is-switching'); s.replay(figs, 'is-drawing'); s.replay(chart, 'is-drawing')
  await s.wait(1700)

  // a day says its count
  await s.point(day, { dy: 20 })
  pick(true)
  await s.wait(1300)
  pick(false)

  // an area: under the pointer its share of every day turns to ink; a press opens the row in place
  await s.point(row, { dx: -120 })
  over(true)
  await s.wait(1100)
  await s.click(row, { dx: -120 })
  await s.wait(2100)

  // and back
  await s.click(row, { dx: -120 })
  await s.wait(500)
  over(false); s.unpoint()
  await s.wait(400)
})
