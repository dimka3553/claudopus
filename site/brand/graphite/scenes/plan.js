/* plan: the to-do that is being worked on hands in, Mark as done is pressed and its row turns done, the phase's count, the plan's count
   and the plan's bar move on, and the next to-do becomes the current one. About 9 s, then it starts again.
   Every change is the app's own: a row's state, a fold, a figure replaced. */
Scene.page({ pause: 2200 }, async s => {
  const $ = s.$, $$ = s.$$
  const phase = $$('.phase')[1], [, doing, next] = [...phase.querySelectorAll('.ptodo')]
  const phaseN = phase.querySelector('.phase-head .tick-num'), facts = $$('.page-sub .facts > span'), planN = facts[0].querySelector('.tick-num'), handed = facts[2]
  const segs = $$('.plan-bar .bar-seg > i'), from = doing.querySelector('.from'), note = next.querySelector('.note')
  const icon = (n, cls = 'ic') => `<svg class="${cls}"><use href="#${n}"/></svg>`
  const mark = { '': '<span class="circle"></span>', working: '<span class="dots"><i></i><i></i><i></i></span>', delivered: icon('half'), done: icon('check') }
  const right = { '': '<button class="btn btn-sm btn-quiet">Start</button>', working: '<span class="word tick-num">Working</span>', delivered: `<span class="word tick-num">Delivered</span><button class="btn btn-sm">${icon('check', 'ic ic-s')}Mark as done</button>`, done: '' }
  const said = { working: '<span class="live-text">I rewrote the plans table. Now I\'m cutting the questions to five.</span>', delivered: 'Each plan leads with what it is for, and five questions are left.' }
  const set = (row, state) => {
    if (state) row.dataset.state = state; else delete row.dataset.state
    row.classList.toggle('is-done', state === 'done')
    row.querySelector('.g').innerHTML = mark[state]; row.querySelector('.r').innerHTML = right[state]
    s.replay(row.querySelector('.r .word'), 'is-ticking')
  }
  const seg = (i, state) => { const e = segs[i]; e.classList.toggle('rest', !state); e.classList.toggle('now', state === 'working'); if (state) e.dataset.state = state; else delete e.dataset.state }
  const num = (e, v) => { e.textContent = v; s.replay(e, 'is-ticking') }

  await s.cut(() => {
    $('.page').scrollTop = 0
    set(doing, 'working'); from.innerHTML = said.working; from.classList.remove('is-landing'); from.closest('.fold').classList.remove('is-closed')
    set(next, ''); note.hidden = false; next.querySelector('.fold').classList.add('is-closed')
    $$('.ptodo.is-hover').forEach(x => x.classList.remove('is-hover'))
    seg(5, 'working'); seg(6, '')
    ;[phaseN, planN].forEach(e => e.classList.remove('is-ticking')); phaseN.textContent = '1'; planN.textContent = '3'; handed.textContent = '1 delivered'
  })
  await s.wait(1500)

  // the to-do's task hands in: the row says Delivered and offers Mark as done
  set(doing, 'delivered'); from.innerHTML = said.delivered; s.replay(from, 'is-landing'); seg(5, 'delivered')
  handed.innerHTML = '<span class="tick-num is-ticking">2</span> delivered'
  await s.wait(1900)

  // it is ticked: the row turns done, its line folds away, the counts and the bar move on
  doing.classList.add('is-hover')
  await s.tap(doing.querySelector('.r .btn'))
  doing.classList.remove('is-hover')
  set(doing, 'done'); from.closest('.fold').classList.add('is-closed'); seg(5, 'done')
  num(phaseN, '2'); num(planN, '4'); handed.innerHTML = '<span class="tick-num is-ticking">1</span> delivered'
  s.unpoint()
  await s.wait(1700)

  // the next to-do becomes the current one
  set(next, 'working'); note.hidden = true; next.querySelector('.fold').classList.remove('is-closed'); seg(6, 'working')
  await s.wait(2600)
})
