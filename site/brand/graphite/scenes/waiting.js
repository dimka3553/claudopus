/* waiting: three tasks need you at once. The first two are answered in turn (each block folds into one line and its task works on,
   the counts fall), then the first answer is taken back. About 10 s. */
Scene.page({ pause: 2600 }, async s => {
  const cards = s.$$('#list .card[data-state]').filter(c => c.querySelector('.zone'))
  const folds = c => [...c.querySelectorAll('.zone > .fold')]
  const say = n => {
    const now = s.$('.head-now'), tab = s.$('.tab[data-state="waiting"] .count'), mk = s.$('.marker .n')
    now.textContent = now.textContent.replace(/^\d+/, n); if (tab) tab.textContent = n; if (mk) mk.textContent = mk.textContent.replace(/^\d+/, n)
  }
  const start = 3
  await s.cut(() => {
    cards.slice(0, 3).forEach(c => { const [ask, said] = folds(c); c.dataset.state = 'waiting'; ask.classList.remove('is-closed'); if (said) said.classList.add('is-closed') })
    say(start)
  })
  await s.wait(1400)
  for (const [i, c] of cards.slice(0, 2).entries()) {
    await s.click(c.querySelector('.wait-acts .btn-main') || c.querySelector('.wait-acts .btn'))
    c.dataset.state = 'working'; say(start - 1 - i); s.unpoint()
    await s.wait(1800)
  }
  const back = cards[0].querySelector('[data-take-back]')
  if (back) { await s.click(back); cards[0].dataset.state = 'waiting'; say(start - 1); s.unpoint() }
  await s.wait(1200)
})
