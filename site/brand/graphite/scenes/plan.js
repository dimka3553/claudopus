/* plan: the to-do that is being worked on hands in, Mark as done is pressed on its row and the row turns done, the phase's count, the
   plan's count and the plan's bar move on, and the next to-do starts. Then Mark as done is pressed on the plan itself: the green
   Done shows under its title and the button becomes Reopen. About 13 s, then it starts again.
   Every change is the app's own: a row's state, a fold, a figure replaced. */
Scene.page({ pause: 2400 }, async s => {
  const $ = s.$, $$ = s.$$
  const phase = $$('.phase')[1], [, doing, next] = [...phase.querySelectorAll('.ptodo')]
  const phaseN = phase.querySelector('.phase-head .tick-num'), planN = $('.page-sub .facts .tick-num')
  const fact = k => $(`.page-sub .facts [data-n="${k}"]`)
  const segs = $$('.plan-bar .bar-seg > i'), from = doing.querySelector('.from'), note = next.querySelector('.note'), nextFold = next.querySelector('.fold')
  const title = $('.page-title'), acts = $('.plan-acts'), planBtn = acts && acts.querySelector('[data-plan-done]'), planWas = planBtn ? planBtn.outerHTML : ''
  const icon = (n, cls = 'ic') => `<svg class="${cls}"><use href="#${n}"/></svg>`
  const mark = { '': '<span class="circle"></span>', working: '<span class="dots"><i></i><i></i><i></i></span>', delivered: icon('half'), done: icon('check') }
  const right = { '': '<button class="btn btn-sm btn-quiet">Start</button>', working: '<span class="word tick-num">Working</span>', delivered: `<span class="word tick-num">Delivered</span><button class="btn btn-sm">${icon('check', 'ic ic-s')}Mark as done</button>`, done: '<span class="word tick-num">Done</span>' }
  const said = { working: '<span class="live-text">4 of 6 to-dos · I rewrote the plans table. Now I\'m cutting the questions to five.</span>', delivered: 'Each plan leads with what it is for, and five questions are left.' }
  const set = (row, state) => {
    if (state) row.dataset.state = state; else delete row.dataset.state
    row.classList.toggle('is-done', state === 'done')
    row.querySelector('.g').innerHTML = mark[state]; row.querySelector('.r').innerHTML = right[state]
    s.replay(row.querySelector('.r .word'), 'is-ticking')
  }
  const seg = (i, state) => { const e = segs[i]; if (!e) return; e.classList.toggle('rest', !state); e.classList.toggle('now', state === 'working'); if (state) e.dataset.state = state; else delete e.dataset.state }
  const num = (e, v) => { if (!e) return; e.textContent = v; s.replay(e, 'is-ticking') }
  const says = (k, words) => { const e = fact(k); if (!e) return; e.style.display = words ? '' : 'none'; if (words) e.innerHTML = words }
  const planDone = on => {
    const old = $('.page-head .plan-done'); if (old) old.remove()
    const btn = acts && acts.querySelector('[data-plan-done], [data-reopen]')
    if (on) title.insertAdjacentHTML('afterend', `<div class="plan-done is-landing" data-state="done">${icon('check', 'ic ic-s')}Done</div>`)
    if (btn) btn.outerHTML = on ? '<button class="btn btn-quiet" data-reopen>Reopen</button>' : planWas
  }

  await s.cut(() => {
    $('.page').scrollTop = 0
    planDone(false)
    set(doing, 'working'); from.innerHTML = said.working; from.classList.remove('is-landing')
    set(next, ''); if (note) note.hidden = false; if (nextFold) nextFold.classList.add('is-closed')
    $$('.ptodo.is-hover').forEach(x => x.classList.remove('is-hover'))
    seg(5, 'working'); seg(6, '')
    ;[phaseN, planN].forEach(e => e.classList.remove('is-ticking')); phaseN.textContent = '1'; planN.textContent = '3'
    says('delivered', '1 delivered'); says('working', '1 working')
  })
  await s.wait(1500)

  // the to-do's task hands in: the row says Delivered and offers Mark as done
  set(doing, 'delivered'); from.innerHTML = said.delivered; s.replay(from, 'is-landing'); seg(5, 'delivered')
  says('delivered', '<span class="tick-num is-ticking">2</span> delivered'); says('working', '')
  await s.wait(1900)

  // it is marked done: the row turns done, the counts and the bar move on
  doing.classList.add('is-hover')
  await s.tap(doing.querySelector('.r .btn'))
  doing.classList.remove('is-hover')
  set(doing, 'done'); seg(5, 'done')
  num(phaseN, '2'); num(planN, '4'); says('delivered', '<span class="tick-num is-ticking">1</span> delivered')
  s.unpoint()
  await s.wait(1700)

  // the next to-do starts
  set(next, 'working'); if (note) note.hidden = true; if (nextFold) nextFold.classList.remove('is-closed'); seg(6, 'working')
  says('working', '1 working')
  await s.wait(2200)

  // the plan itself is marked done: the green Done under its title, and Reopen in the button's place
  await s.tap(acts && acts.querySelector('[data-plan-done]'))
  planDone(true)
  s.unpoint()
  await s.wait(2600)
})
