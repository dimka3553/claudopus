/* waiting: three tasks need you at once, and each card shows its block open. They are answered in turn: the question (its block in
   the chat turns quiet with it), the payment, then the sign-in, whose fields open above the message box. Each block folds to its two
   grey rows and its task works on; the head counts down. About 14 s. */
Scene.page({ pause: 2600 }, async s => {
  const cards = s.$$('#list .card').filter(c => c.querySelector('.zone')).slice(0, 3)
  const parts = c => { const zone = c.querySelector('.zone'), [ask, row] = [...zone.querySelectorAll(':scope > .fold')]; return { zone, ask, row, said: row.querySelector('.said') } }
  const chatAsk = s.$('.chat-inner > .chat-ask'), boxes = s.$('.console > .ask-box'), chat = s.$('.chat')
  const fields = boxes ? [...boxes.querySelectorAll('input')] : [], was = fields.map(f => f.value)
  const say = (waiting, working) => {
    const now = s.$('.head-now'), tab = k => s.$(`.tab[data-state="${k}"] .count`)
    now.innerHTML = [waiting && ['waiting', `${waiting} waiting`], ['working', `${working} working`]].filter(Boolean).map(([k, w]) => `<span data-state="${k}">${w}</span>`).join('<i> · </i>')
    s.$$('.col-panel .mark').forEach(m => m.dataset.mood = waiting ? 'waiting' : 'working')
    if (tab('waiting')) tab('waiting').textContent = waiting || ''
    if (tab('working')) tab('working').textContent = working
  }

  await s.cut(() => {
    cards.forEach(c => { const p = parts(c); clearTimeout(p.zone.thenTimer); c.dataset.state = 'waiting'; c.dataset.was = ''; p.ask.classList.remove('is-closed'); p.row.classList.add('is-closed') })
    if (chatAsk) { clearTimeout(chatAsk.thenTimer); chatAsk.classList.remove('is-answered'); chatAsk.dataset.state = 'waiting' }
    if (boxes) boxes.style.display = 'none'
    fields.forEach((f, i) => { f.value = was[i]; f.classList.remove('is-focus') })
    if (chat) chat.scrollTop = chat.scrollHeight
    const list = s.$('#list'); if (list) list.scrollTop = 0
    say(3, 1)
  })
  await s.wait(1800)

  // the question and the payment: a press on the ink button folds the block and the task works on
  for (const [i, c] of cards.slice(0, 2).entries()) {
    await s.click(c.querySelector('.wait-acts [data-answer]'))
    say(2 - i, 2 + i); s.unpoint()
    await s.wait(2200)
  }

  // the sign-in: Type it opens its fields above the message box; what is typed there answers it
  const third = cards[2]
  if (third && boxes) {
    const p = parts(third)
    third.scrollIntoView({ block: 'nearest' })
    await s.tap(third.querySelector('[data-opens]'))
    boxes.style.display = ''; s.replay(boxes, 'is-landing')
    const empty = fields.filter(f => !f.value)
    for (const [i, f] of empty.entries()) { f.classList.add('is-focus'); await s.type(f, i ? '482139' : 'correct horse', 60); f.classList.remove('is-focus'); await s.wait(200) }
    await s.tap(boxes.querySelector('.ask-box-acts .btn'))
    boxes.style.display = 'none'
    p.said.textContent = 'You gave the sign-in for northwind.example'
    p.ask.classList.add('is-closed'); p.row.classList.remove('is-closed'); third.dataset.state = 'working'
    say(0, 4); s.unpoint()
  }
  await s.wait(2400)
})
