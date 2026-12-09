/* home: a message is sent, four cards arrive together, one hands in and its result lands in the chat, one starts waiting and its
   block opens, Push it is pressed. About 14 s, then it starts again. Every change is the app's own: a state, a class, a fold. */
Scene.page({ pause: 2800 }, async s => {
  const $ = s.$, $$ = s.$$
  const box = $('.composer textarea'), send = $('.composer .send')
  const [you, said, started, result, ready] = [$('.msg-you'), $$('.chat-inner > .msg')[0], $('.started'), $('.chat-inner > .result'), $$('.chat-inner > .msg')[1]]
  const slots = $$('#list .cards > .slot'), [c1, c2] = slots.map(x => x.querySelector('.card'))
  const [ask, answered] = [...c1.querySelectorAll('.zone > .fold')], chips = c2.querySelector('.chips'), foot = c2.querySelector('.until-done')
  const marker = $('#marker-fold'), rows = $$('.started-row'), words = you.textContent
  const glyph = { working: '<span class="dots"><i></i><i></i><i></i></span>', waiting: '<span class="dot dot-live"></span>', delivered: '<svg class="ic ic-s"><use href="#half"/></svg>' }
  const row = (i, state) => { const r = rows[i]; r.dataset.state = state; r.querySelector('.g').innerHTML = glyph[state]; r.querySelector('.st b').textContent = state[0].toUpperCase() + state.slice(1) }
  const head = (state, text, mood) => { const n = $('.head-now'); if (state) n.dataset.state = state; else delete n.dataset.state; n.textContent = text; $$('.col-panel .mark').forEach(m => m.dataset.mood = mood) }
  const count = n => Object.entries(n).forEach(([k, v]) => { const c = $(`.tab[data-state="${k}"] .count`); if (c) c.textContent = v || '' })
  const land = e => { e.hidden = false; s.replay(e, 'is-landing') }

  await s.cut(() => {
    box.value = ''
    ;[you, said, started, result, ready].forEach(e => { e.hidden = true; e.classList.remove('is-landing') })
    slots.forEach(x => { x.classList.remove('is-arriving'); x.classList.add('is-closed') })
    c1.dataset.state = 'working'; c1.classList.remove('is-asking'); ask.classList.add('is-closed'); answered.classList.add('is-closed')
    c2.dataset.state = 'working'; c2.classList.remove('is-changing'); chips.hidden = true; foot.classList.add('is-closed')
    marker.classList.add('is-closed')
    rows.forEach((r, i) => row(i, 'working'))
    head('', 'Nothing waits for you', 'idle'); count({ waiting: '', delivered: '', working: '' })
  })
  await s.wait(500)

  // the message is typed and sent
  await s.type(box, words, 11)
  await s.wait(250)
  await s.tap(send)
  box.value = ''; land(you); s.unpoint()
  await s.wait(700)

  // four tasks start: their cards arrive together
  land(said); land(started)
  slots.forEach(x => { x.classList.remove('is-closed'); s.replay(x, 'is-arriving') })
  head('working', '4 working', 'working'); count({ working: 4 })
  await s.wait(2200)

  // one hands in: the card turns to Delivered and its result lands in the chat
  c2.dataset.state = 'delivered'; s.replay(c2, 'is-changing'); land(chips); foot.classList.remove('is-closed')
  row(1, 'delivered'); count({ working: 3, delivered: 1 }); head('working', '3 working', 'working')
  await s.wait(300)
  land(result)
  await s.wait(2300)

  // one needs a go-ahead: its block opens, the head and the marker line say so
  c1.dataset.state = 'waiting'; ask.classList.remove('is-closed'); s.replay(ask.querySelector('.wait'), 'is-appearing'); s.replay(c1, 'is-asking')
  row(0, 'waiting'); count({ working: 2, waiting: 1 }); head('waiting', '1 waiting', 'waiting')
  marker.classList.remove('is-closed'); land(ready)
  await s.wait(2400)

  // Push it: the block folds into one line and the task works on
  await s.click(c1.querySelector('[data-answer="Push it"]'))
  c1.dataset.state = 'working'; row(0, 'working'); count({ working: 3, waiting: '' }); head('working', '3 working', 'working')
  await s.wait(600)
})
