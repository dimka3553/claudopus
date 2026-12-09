/* screen: the task's own screen is watched while its pointer works on the page inside it: it goes to a field, presses, and the field
   fills. Take control is pressed and the view says you have control; your pointer ticks the one thing only you can; Hand back, and
   the task goes on. About 10 s. The pointers inside the screen are the screen's own picture, drawn by the page (.ts-cursor); the
   ring is the person pressing the bar's button. */
Scene.page({ pause: 2400 }, async s => {
  const view = s.$('.viewer[data-mode]'), screen = s.$('.tscreen')
  const [email, pass] = s.$$('.ts-in'), check = s.$('.ts-check'), go = s.$('.ts-go')
  const mailText = email.querySelector('span'), passText = pass.querySelector('.typing')
  const task = s.$('.ts-cursor.is-task'), you = s.$('.ts-cursor.is-you')
  const take = s.$('[data-control="yours"]'), back = s.$('[data-control="task"]')
  const put = (c, x, y) => { c.style.setProperty('--cx', x + '%'); c.style.setProperty('--cy', y + '%') }
  const move = async (c, x, y) => { put(c, x, y); await s.wait(460) }
  const press = async (c, then) => { c.classList.add('is-down'); await s.wait(110).finally(() => c.classList.remove('is-down')); then(); await s.wait(60) }
  const focus = f => [email, pass].forEach(x => x.classList.toggle('is-focus', x === f))

  await s.cut(() => {
    if (view.dataset.mode === 'yours') back.click()
    screen.classList.add('is-played')
    mailText.textContent = ''; passText.textContent = ''
    focus(null); check.classList.remove('is-hover', 'is-on'); go.classList.remove('is-down')
    put(task, 70, 30); put(you, 62, 57)
  })
  await s.wait(500)

  // the task's pointer goes to the first field, presses it, and the field fills
  await move(task, 57, 49)
  await press(task, () => focus(email))
  await s.type(mailText, 'alex@clipify.app', 42)
  await s.wait(250)

  // the next field
  await move(task, 62, 57)
  await press(task, () => focus(pass))
  await s.type(passText, '••••••••••••', 55)
  await s.wait(700)

  // Take control: the bar says so, the screen takes an ink ring, and the pointer inside is yours
  await s.click(take)
  focus(null); s.unpoint()
  await s.wait(350)
  await move(you, 36.6, 72); check.classList.add('is-hover')
  await s.wait(200)
  await press(you, () => check.classList.add('is-on'))
  await s.wait(800)

  // Hand back: the task goes on from where it was
  await s.click(back)
  check.classList.remove('is-hover'); s.unpoint()
  await s.wait(250)
  await move(task, 50, 82)
  await press(task, () => go.classList.add('is-down'))
  await s.wait(140); go.classList.remove('is-down')
  await s.wait(700)
})
