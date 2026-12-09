/* updates: the update line goes through its states in place. There is an update; Update is pressed and the buttons give way to
   the bar, whose figures count with it; the download is there and Install is pressed; it installs; it says it is updated.
   About 11 s, then again. The line's height never changes, and the head above it is not touched. */
Scene.page({ pause: 2600 }, async s => {
  const line = s.$('.upline'), all = [...line.querySelectorAll('.up-s')]
  const st = k => all.find(x => x.dataset.s === k)
  const show = k => all.forEach(x => x.classList.toggle('is-on', x.dataset.s === k))
  const bar = st('updating').querySelector('.bar'), pct = st('updating').querySelector('.pct')
  const words = p => `${p}% · ${(7.4 * p / 100).toFixed(1).replace(/\.0$/, '')} MB`
  const btn = k => st(k).querySelector('.acts > .btn:last-child')   // a state's one framed button: Update, Install

  await s.cut(() => { show('out'); line.classList.remove('is-hover'); bar.style.setProperty('--v', '0%'); pct.textContent = words(0); pct.classList.remove('is-ticking') })
  await s.wait(900)

  // Update: the buttons give way to the progress
  await s.point(btn('out')); line.classList.add('is-hover')
  await s.wait(350)
  await s.tap(btn('out'))
  show('updating'); line.classList.remove('is-hover'); s.unpoint()
  await s.wait(500)
  for (const p of [22, 48, 76, 100]) {
    bar.style.setProperty('--v', `${p}%`); pct.textContent = words(p); s.replay(pct, 'is-ticking')
    await s.wait(700)
  }
  await s.wait(200)

  // downloaded: it asks once before it installs
  show('ready')
  await s.wait(1100)
  await s.tap(btn('ready'))
  show('installing'); s.unpoint()
  await s.wait(1400)

  // updated
  show('done')
  await s.wait(1600)
})
