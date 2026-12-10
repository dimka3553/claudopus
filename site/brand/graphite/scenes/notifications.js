/* notifications: a notification of the Mac arrives at the top right when a task finishes, and goes; then one arrives for a task
   that asks, and goes the same way. About 8 s, then again. */
Scene.page({ pause: 2200 }, async s => {
  const notes = s.$$('.notes-over .macnote')
  const come = e => { e.classList.remove('is-out'); e.hidden = false; s.replay(e, 'is-in') }
  const go = async e => { e.classList.remove('is-in'); e.classList.add('is-out'); await s.wait(260); e.hidden = true }

  await s.cut(() => notes.forEach(e => { e.hidden = true; e.classList.remove('is-in', 'is-out') }))
  await s.wait(700)

  for (const note of notes) {
    come(note)
    await s.wait(2500)
    await go(note)
    await s.wait(500)
  }
})
