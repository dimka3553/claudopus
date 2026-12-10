/* result: a task's report, opened as a tab. Nothing on it folds and it has no second view, so the scene only reads it: the page
   scrolls through its bands (The whole task, You asked, Pictures, Files, In detail, Each time it handed in, Follow-up) and the
   pointer rests on a picture's name, the button that opens it full size. About 14 s. */
Scene.page({ pause: 2400 }, async s => {
  const page = s.$('.col-panel .page')
  const band = k => s.$(`.col-panel .band[data-band="${k}"]`)
  const to = async (el, ms = 1700) => {
    if (!el || !page) return
    const top = Math.max(0, el.getBoundingClientRect().top - page.getBoundingClientRect().top + page.scrollTop - 20)
    if (s.instant) page.scrollTop = top; else page.scrollTo({ top, behavior: 'smooth' })
    await s.wait(ms)
  }

  await s.cut(() => { if (page) page.scrollTop = 0; s.$$('.pic-name.is-hover').forEach(e => e.classList.remove('is-hover')) })
  await s.wait(1900)

  // what you asked, and the answer drawn under it
  await to(band('asked'), 2200)

  // the pictures, each as wide as the page under its name; the name opens it full size
  await to(band('pictures'), 1300)
  const name = s.$('.col-panel .band[data-band="pictures"] .pic-name')
  if (name) { await s.point(name, { dx: -40 }); name.classList.add('is-hover'); await s.wait(900); await s.tap(name, { dx: -40, ms: 0 }); name.classList.remove('is-hover'); s.unpoint() }
  await s.wait(500)

  // the rest of the report, in its order
  await to(band('files'), 1400)
  await to(band('detail'), 2200)
  await to(band('handed'), 1500)
  await to(band('follow'), 1700)
})
