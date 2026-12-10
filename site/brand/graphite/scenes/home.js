/* home: a message is sent, one line comes back and four cards arrive together, each whole (a card is never closed). One hands in: its
   card turns to Delivered and its result lands in the chat as the reply box. One stops for you: its block opens on its card, the same
   question lands in the chat once, and Push it is pressed there, which answers both. About 16 s, then it starts again.
   Every change is the app's own: a state, a class, a fold. */
Scene.page({ pause: 2800 }, async s => {
  const $ = s.$, $$ = s.$$
  const box = $('.composer textarea'), send = $('.composer .send'), chat = $('.chat')
  const [you, said, result, ask] = [$('.msg-you'), $('.chat-inner > .msg'), $('.chat-inner > .result'), $('.chat-inner > .chat-ask')]
  const slots = $$('#list .cards > .slot'), [c1, c2] = slots.map(x => x.querySelector('.card'))
  const zone = c1.querySelector('.zone'), [block, rows] = [...zone.querySelectorAll(':scope > .fold')], words = you.textContent
  const head = (counts, mood) => {
    $('.head-now').innerHTML = typeof counts === 'string' ? counts : counts.map(([k, w]) => `<span data-state="${k}">${w}</span>`).join('<i> · </i>')
    $$('.col-panel .mark').forEach(m => m.dataset.mood = mood)
  }
  const count = n => Object.entries(n).forEach(([k, v]) => { const c = $(`.tab[data-state="${k}"] .count`); if (c) c.textContent = v || '' })
  const hide = e => { e.style.display = 'none'; e.classList.remove('is-landing') }
  const land = e => { e.style.display = ''; s.replay(e, 'is-landing'); if (chat) chat.scrollTop = chat.scrollHeight }

  await s.cut(() => {
    box.value = ''
    ;[you, said, result, ask].forEach(hide)
    slots.forEach(x => { x.classList.remove('is-arriving'); x.classList.add('is-closed') })
    clearTimeout(zone.thenTimer); clearTimeout(ask.thenTimer)
    c1.dataset.state = 'working'; c1.dataset.was = ''; c1.classList.remove('is-asking'); block.classList.add('is-closed'); rows.classList.add('is-closed')
    ask.classList.remove('is-answered'); ask.dataset.state = 'waiting'
    c2.dataset.state = 'working'; c2.classList.remove('is-changing')
    head('Nothing waits for you', 'idle'); count({ waiting: '', delivered: '', working: '' })
  })
  await s.wait(500)

  // the message is typed and sent
  await s.type(box, words, 11)
  await s.wait(250)
  await s.tap(send)
  box.value = ''; land(you); s.unpoint()
  await s.wait(700)

  // four tasks start: one line in the chat, and their cards arrive together
  land(said)
  slots.forEach(x => { x.classList.remove('is-closed'); s.replay(x, 'is-arriving') })
  head([['working', '4 working']], 'working'); count({ working: 4 })
  await s.wait(2400)

  // one hands in: its card turns to Delivered, with its first words and its buttons, and its result lands in the chat
  c2.dataset.state = 'delivered'; s.replay(c2, 'is-changing')
  count({ working: 3, delivered: 1 }); head([['working', '3 working'], ['delivered', '1 delivered']], 'working')
  await s.wait(300)
  land(result)
  await s.wait(2600)

  // one stops for you: its block opens on its card, and the question lands in the chat once
  c1.dataset.state = 'waiting'; block.classList.remove('is-closed'); s.replay(block.querySelector('.wait'), 'is-appearing'); s.replay(c1, 'is-asking')
  count({ working: 2, waiting: 1 }); head([['waiting', '1 waiting'], ['working', '2 working'], ['delivered', '1 delivered']], 'waiting')
  land(ask)
  await s.wait(2600)

  // Push it, pressed in the chat: the block there turns quiet, the card's folds to two grey rows, and the task works on
  await s.click(ask.querySelector('[data-answer="Push it"]'))
  count({ working: 3, waiting: '' }); head([['working', '3 working'], ['delivered', '1 delivered']], 'working')
  s.unpoint()
  await s.wait(2600)
})
