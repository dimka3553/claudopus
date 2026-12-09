/* results-list: Show 3 new results is pressed and its three rows arrive together at the top; a row is hovered and its Archive shows;
   Archive is pressed, the row leaves and the counts move on; Archived opens at the foot, with the row in it and its Bring back.
   About 8 s, then it starts again. Every change is the app's own: a class on a slot or a fold, a figure replaced. */
Scene.page({ pause: 2000 }, async s => {
  const $ = s.$, $$ = s.$$
  const slots = [...$$('.rgroup')[0].querySelectorAll('.slot')], fresh = slots.slice(0, 3), going = slots[4], row = going.querySelector('.lrow')
  const newbar = $('.newbar'), total = $('.title-count'), foot = $('.footbar'), fold = foot.querySelector('.fold'), kept = foot.querySelector('.count'), back = fold.querySelector('.slot')
  const num = (e, v) => { e.textContent = v; s.replay(e, 'is-ticking') }

  await s.cut(() => {
    $('.page').scrollTop = 0; fold.querySelector('.arch-rows').scrollTop = 0
    fresh.forEach(x => { x.classList.remove('is-arriving'); x.classList.add('is-closed') })
    going.classList.remove('is-closed'); back.classList.add('is-closed')
    $$('.lrow.is-hover').forEach(x => x.classList.remove('is-hover'))
    newbar.classList.remove('is-gone'); foot.classList.remove('is-open'); fold.classList.add('is-closed')
    ;[total, kept].forEach(e => e.classList.remove('is-ticking')); total.textContent = '213'; kept.textContent = '12'
  })
  await s.wait(600)

  // the new results are asked for: their rows arrive together, the button goes
  await s.tap(newbar)
  newbar.classList.add('is-gone'); num(total, '216')
  fresh.forEach(x => { x.classList.remove('is-closed'); s.replay(x, 'is-arriving') })
  s.unpoint()
  await s.wait(1300)

  // a row is hovered: what can be done to it shows
  await s.point(row, { dx: 150 })
  row.classList.add('is-hover')
  await s.wait(700)

  // Archive: the row leaves, and the counts say so
  await s.tap(row.querySelector('.a .btn'))
  going.classList.add('is-closed'); row.classList.remove('is-hover'); back.classList.remove('is-closed')
  num(total, '215'); num(kept, '13'); s.unpoint()
  await s.wait(1000)

  // Archived opens from the foot, and the row is in it
  await s.tap(foot.querySelector('button'))
  foot.classList.add('is-open'); fold.classList.remove('is-closed')
  await s.wait(700)
  const first = back.querySelector('.lrow')
  await s.point(first, { dx: 150 })
  first.classList.add('is-hover')
  await s.wait(1200)
})
