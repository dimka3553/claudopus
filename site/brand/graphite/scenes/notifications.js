/* notifications: a banner of the Mac arrives at the top right and goes; then a toast comes into the window's lower right, stays
   and leaves the way it came. About 8 s, then again. A toast stays four seconds in the app; here a little less. */
Scene.page({ pause: 2200 }, async s => {
  const note = s.$('.notes-over .macnote'), toast = s.$('.toasts .toast')
  const come = e => { e.classList.remove('is-out'); e.hidden = false; s.replay(e, 'is-in') }
  const go = async e => { e.classList.remove('is-in'); e.classList.add('is-out'); await s.wait(260); e.hidden = true }

  await s.cut(() => [note, toast].forEach(e => { e.hidden = true; e.classList.remove('is-in', 'is-out') }))
  await s.wait(700)

  come(note)
  await s.wait(2500)
  await go(note)
  await s.wait(500)

  come(toast)
  await s.wait(2600)
  await go(toast)
  await s.wait(400)
})
