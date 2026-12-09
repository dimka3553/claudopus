/* waiting: three tasks need you at once. One question is open at a time: the first is answered (its block folds into one line and its
   task works on, the count falls) and the next card opens by itself; then that one is answered too. About 10 s. */
Scene.page({ pause: 2600 }, async s => {
  const cards = s.$$('#list .card[data-state]').filter(c => c.querySelector('.zone'))
  const folds = c => [...c.querySelectorAll('.zone > .fold')]
  const say = n => {
    const now = s.$('.head-now'), tab = s.$('.tab[data-state="waiting"] .count')
    now.textContent = now.textContent.replace(/^\d+/, n); if (tab) tab.textContent = n
  }
  const start = 3
  await s.cut(() => {
    cards.slice(0, 3).forEach((c, i) => { const [ask, said] = folds(c); c.dataset.state = 'waiting'; c.classList.toggle('is-queued', i > 0); ask.classList.remove('is-closed'); if (said) said.classList.add('is-closed') })
    say(start)
  })
  await s.wait(1600)
  for (const [i, c] of cards.slice(0, 2).entries()) {
    await s.click(c.querySelector('.wait-acts .btn-main') || c.querySelector('.wait-acts .btn'))   // ui.js opens the next card that waits
    c.dataset.state = 'working'; say(start - 1 - i); s.unpoint()
    await s.wait(2200)
  }
  await s.wait(800)
})
