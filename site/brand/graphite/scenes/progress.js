/* progress: the page arrives and the month's squares draw once; an area's row of the chart is pointed at and its squares turn to
   ink; the Other row is pressed and the areas it folds open under it, then close; an area under its goal is pointed at.
   About 9 s, then it starts again. Every change is the app's own: a class, a fold, the row's press. */
Scene.page({ pause: 2400 }, async s => {
  const $ = s.$, $$ = s.$$
  const view = $('.page-inner'), chart = $('.lanes'), row = $$('.lane')[1], other = $('.lane-other'), area = $('.arow')
  const over = (el, on) => el.classList.toggle('is-hover', on)

  await s.cut(() => {
    if (other.getAttribute('aria-expanded') === 'true') other.click()
    over(row, false); over(other, false); over(area, false)
    view.classList.add('view'); view.classList.remove('is-switching'); chart.classList.remove('is-drawing')
    view.style.visibility = 'hidden'
  })
  try { await s.wait(300) } finally { view.style.visibility = '' }   // a scene that is stopped here still leaves the page in view

  // the page arrives: the squares draw once, all together
  s.replay(view, 'is-switching'); s.replay(chart, 'is-drawing')
  await s.wait(1600)

  // an area's row of the chart
  await s.point(row, { dx: -200 }); over(row, true)
  await s.wait(1200)
  over(row, false)

  // Other: the areas it folds open in place, and close again
  await s.point(other, { dx: -200 }); over(other, true)
  await s.wait(300)
  await s.click(other, { dx: -200 })
  await s.wait(1900)
  await s.click(other, { dx: -200 })
  await s.wait(500)
  over(other, false)

  // an area under its goal: a press opens its page
  await s.point(area, { dx: -120 }); over(area, true)
  await s.wait(1200)
  over(area, false); s.unpoint()
  await s.wait(400)
})
