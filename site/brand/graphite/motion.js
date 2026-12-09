/* Codopus · Graphite 3 · motion.js: the scenes of motion.html and of the system book. Written by make-motion.js; needs scene.js. */
(() => {
Scene.define('press', async s => {
      const b = s.$$('.btn'), load = s.$('.m-load')
      s.quiet(() => load.classList.remove('is-loading'))
      await s.wait(400)
      for (const x of b.slice(0, 3)) { await s.tap(x); await s.wait(260) }
      await s.tap(load); load.classList.add('is-loading'); s.unpoint()
      await s.wait(1900); load.classList.remove('is-loading')
      await s.wait(300)
    })
Scene.define('tabs', async s => {
      const tabs = s.$('.tabs'), list = s.$('.view')
      const go = want => { tabs.pick(s.$(`.tab[data-state="${want}"]`)); s.$$('.mini-row').forEach(r => { r.hidden = want !== 'all' && r.dataset.state !== want }); s.replay(list, 'is-switching') }
      s.quiet(() => go('all')); list.classList.remove('is-switching')
      await s.wait(500)
      for (const want of ['waiting', 'delivered', 'working', 'all']) { await s.tap(s.$(`.tab[data-state="${want}"]`)); go(want); await s.wait(900) }
    })
Scene.define('toggle', async s => {
      const sw = s.$('.switch'), seg = s.$('.seg'), bs = [...seg.querySelectorAll('button')]
      s.quiet(() => { sw.setAttribute('aria-checked', 'false'); seg.pick(bs[0]) })
      await s.wait(400)
      await s.tap(sw); sw.setAttribute('aria-checked', 'true'); await s.wait(700)
      for (const b of [bs[2], bs[1], bs[3]]) { await s.tap(b); seg.pick(b); await s.wait(600) }
    })
Scene.define('field', async s => {
      const fld = s.$('.field'), send = s.$('.btn')
      s.quiet(() => { fld.value = ''; fld.classList.remove('is-focus', 'is-wrong') })
      await s.wait(400)
      await s.tap(fld); fld.classList.add('is-focus'); await s.wait(300)
      await s.type(fld, '48213', 90); await s.wait(300)
      await s.tap(send); fld.classList.add('is-wrong'); await s.wait(1300)
      await s.point(fld); await s.type(fld, '482139', 0); fld.classList.remove('is-wrong'); await s.wait(700)
      fld.classList.remove('is-focus')
    })
Scene.define('todos', async s => {
      const titles = ['Read the page', 'Rewrite the hero', 'Rewrite the plans', 'Cut the questions', 'Build and look']
      const segs = s.$$('.strip i'), gauge = s.$('.gauge'), no = s.$('.n-no'), title = s.$('.n-title'), time = s.$('.n-time')
      const set = (n, tick) => {
        segs.forEach((x, i) => { x.className = i < n ? 'd' : i === n ? 'c' : '' }); gauge.style.setProperty('--v', n / 5 * 100)
        no.textContent = Math.min(n + 1, 5); title.textContent = titles[Math.min(n, 4)]; time.textContent = `${1 + n * 2}m`
        if (tick) { s.replay(no, 'is-ticking'); s.replay(title, 'is-ticking') }
      }
      s.quiet(() => set(0))
      for (let n = 1; n <= 4; n++) { await s.wait(1100); set(n, true) }
      await s.wait(600)
    })
Scene.define('bar', async s => {
      const bar = s.$('.bar'), meta = s.$('.n-meta'), row = s.$('.row-2'), time = s.$('.n-time')
      const set = n => { const p = Math.round(n / 63 * 100); bar.style.setProperty('--v', p + '%'); meta.textContent = `${n} of 63 pages · ${p}%`; time.textContent = `0m ${String(Math.round(n * 0.9)).padStart(2, '0')}s` }
      s.quiet(() => { bar.classList.remove('bar-stalled'); row.classList.remove('is-stalled'); set(4) })
      for (const n of [17, 29, 38]) { await s.wait(900); set(n) }
      await s.wait(900); bar.classList.add('bar-stalled'); row.classList.add('is-stalled'); meta.textContent = 'nothing new for 29m'
      await s.wait(1700); bar.classList.remove('bar-stalled'); row.classList.remove('is-stalled')
      for (const n of [49, 63]) { set(n); await s.wait(900) }
    })
Scene.define('head', async s => {
      const now = s.$('.head-now'), mark = s.$('.mark'), tab = k => s.$(`.tab[data-state="${k}"]`)
      const count = (k, v) => { let c = tab(k).querySelector('.count'); if (!c) { tab(k).insertAdjacentHTML('beforeend', ' <span class="count tick-num"></span>'); c = tab(k).querySelector('.count') } if (c.textContent === String(v || '')) return; c.textContent = v || ''; s.replay(c, 'is-ticking') }
      const say = (state, text, mood) => { if (state) now.dataset.state = state; else delete now.dataset.state; now.textContent = text; mark.dataset.mood = mood }
      const set = (st, text, mood, n) => { say(st, text, mood); Object.entries(n).forEach(([k, v]) => count(k, v)) }
      s.quiet(() => set('', 'Nothing waits for you', 'idle', { waiting: '', delivered: '', working: '' }))
      await s.wait(900); set('working', '4 working', 'working', { working: 4 })
      await s.wait(1700); set('waiting', '1 waiting', 'waiting', { working: 3, waiting: 1 })
      await s.wait(2300); set('working', '3 working', 'working', { waiting: '', working: 3 })
      await s.wait(1500); set('done', 'Just finished', 'finished', { working: 2, delivered: 1 })
      await s.wait(2300); set('working', '2 working', 'working', {})
      await s.wait(500)
    })
Scene.define('update', async s => {
      const all = s.$$('.up-s'), st = k => all.find(x => x.dataset.s === k), show = k => all.forEach(x => x.classList.toggle('is-on', x.dataset.s === k))
      const bar = st('updating').querySelector('.bar'), pct = st('updating').querySelector('.pct')
      const fill = p => { bar.style.setProperty('--v', p + '%'); pct.textContent = `${p}% · ${(7.4 * p / 100).toFixed(1).replace(/\.0$/, '')} MB` }
      s.quiet(() => { show('out'); fill(0) })
      await s.wait(1000)
      await s.tap(st('out').querySelector('.acts > .btn:last-child')); show('updating'); s.unpoint()
      await s.wait(500)
      for (const p of [30, 64, 100]) { fill(p); s.replay(pct, 'is-ticking'); await s.wait(600) }
      show('ready')
      await s.wait(1100)
      await s.tap(st('ready').querySelector('.acts > .btn:last-child')); show('installing'); s.unpoint()
      await s.wait(1300)
      show('done')
      await s.wait(1500)
    })
Scene.define('arrive', async s => {
      const slot = s.$('.m-new')
      s.quiet(() => { slot.classList.remove('is-arriving'); slot.classList.add('is-closed') })
      await s.wait(800)
      slot.classList.remove('is-closed'); s.replay(slot, 'is-arriving')
      await s.wait(900); slot.classList.remove('is-arriving')
    })
Scene.define('states', async s => {
      const slot = s.$('.m-slot'), card = s.$('.card'), ask = s.$('.m-ask'), line = s.$('.m-line')
      const start = () => { card.dataset.state = 'working'; line.classList.remove('is-closed'); card.classList.remove('is-changing', 'is-moment', 'is-asking'); ask.classList.add('is-closed'); slot.classList.remove('is-closed', 'is-arriving') }
      s.quiet(start)
      await s.wait(1100)
      card.dataset.state = 'waiting'; line.classList.add('is-closed'); ask.classList.remove('is-closed'); s.replay(s.$('.wait'), 'is-appearing'); s.replay(card, 'is-asking')
      await s.wait(2000)
      await s.tap(s.$('.m-push')); ask.classList.add('is-closed'); line.classList.remove('is-closed'); card.dataset.state = 'working'; s.unpoint()
      await s.wait(1500)
      card.dataset.state = 'delivered'; s.replay(card, 'is-changing')
      await s.wait(1900)
      await s.tap(s.$('.m-done')); card.dataset.state = 'done'; s.replay(card, 'is-moment'); s.unpoint()
      await s.wait(2000)
      slot.classList.add('is-closed')
      await s.wait(900)
      s.quiet(() => { card.dataset.state = 'working'; card.classList.remove('is-changing', 'is-moment', 'is-asking') })
      slot.classList.remove('is-closed'); s.replay(slot, 'is-arriving')
      await s.wait(500); slot.classList.remove('is-arriving')
    })
Scene.define('rows', async s => {
      const well = s.$('.m-well'), r1 = s.$('.m-r1'), r2 = s.$('.m-r2')
      s.quiet(() => [well, r1, r2].forEach(x => x.classList.add('is-closed')))
      await s.wait(900)
      well.classList.remove('is-closed'); r1.classList.remove('is-closed'); s.replay(r1.firstElementChild, 'is-landing')
      await s.wait(1500)
      r2.classList.remove('is-closed'); s.replay(r2.firstElementChild, 'is-landing')
      await s.wait(1900)
      r1.classList.add('is-closed')
      await s.wait(900)
      s.quiet(() => r1.classList.remove('is-closed'))
    })
Scene.define('order', async s => {
      const list = s.$('.m-list'), slots = s.$$('.slot'), last = slots[2], card = last.querySelector('.card')
      s.quiet(() => { slots.forEach(x => { x.style.translate = ''; x.classList.remove('is-moving'); list.appendChild(x) }); card.dataset.state = 'working'; card.classList.remove('is-changing') })
      await s.wait(1200)
      card.dataset.state = 'waiting'; s.replay(card, 'is-changing')
      await s.wait(500)
      if (s.instant) list.prepend(last); else window.reorder(list, () => list.prepend(last))
      await s.wait(1400)
    })
Scene.define('ask', async s => {
      const ask = s.$('.m-ask'), said = s.$('.m-said'), w = s.$('.wait-solo')
      s.quiet(() => { ask.classList.add('is-closed'); said.classList.add('is-closed') })
      await s.wait(700)
      ask.classList.remove('is-closed'); s.replay(w, 'is-appearing')
      await s.wait(1900)
      await s.tap(s.$('.m-push')); ask.classList.add('is-closed'); said.classList.remove('is-closed'); s.unpoint()
      await s.wait(1700)
      await s.tap(s.$('.m-back')); said.classList.add('is-closed'); ask.classList.remove('is-closed'); s.replay(w, 'is-appearing')
      await s.wait(900)
    })
Scene.define('chat', async s => {
      const [you, msg, started, result] = [s.$('.msg-you'), s.$('.msg'), s.$('.started'), s.$('.result')], row = s.$('.started-row')
      const work = '<span class="dots"><i></i><i></i><i></i></span>', half = '<svg class="ic ic-s"><use href="#half"/></svg>'
      const land = e => { e.style.visibility = ''; s.replay(e, 'is-landing') }
      s.quiet(() => { [you, msg, started, result].forEach(e => { e.style.visibility = 'hidden'; e.classList.remove('is-landing') }); row.dataset.state = 'working'; row.querySelector('.g').innerHTML = work; row.querySelector('b').textContent = 'Working' })
      await s.wait(700); land(you)
      await s.wait(900); land(msg); land(started)
      await s.wait(1800); row.dataset.state = 'delivered'; row.querySelector('.g').innerHTML = half; row.querySelector('b').textContent = 'Delivered'
      await s.wait(350); land(result)
      await s.wait(1200)
    })
Scene.define('console', async s => {
      const fold = s.$('.console > .fold'), lv = s.$$('.fig .lvl'), txt = s.$$('.fig > span:not(.lvl):not(.tip)')
      const set = a => a.forEach(([v, o, t], i) => { lv[i].style.setProperty('--v', v + '%'); lv[i].style.setProperty('--o', o + '%'); txt[i].firstChild.textContent = t })
      const A = [[78, 31, '12.4 GB'], [37, 22, '37%'], [12, 4, '12%']], B2 = [[84, 40, '13.6 GB'], [71, 58, '71%'], [38, 30, '38%']]
      s.quiet(() => { fold.classList.add('is-closed'); set(A) })
      await s.wait(800); set(B2)
      await s.wait(1400); fold.classList.remove('is-closed')
      await s.wait(2000)
      await s.tap(s.$('.marker .btn-main')); fold.classList.add('is-closed'); s.unpoint()
      await s.wait(700); set(A)
      await s.wait(1100)
    })
Scene.define('menu', async s => {
      const btn = s.$('.m-open'), menu = s.$('.menu'), items = s.$$('.menu-item'), check = '<svg class="ic ic-s"><use href="#check"/></svg>'
      const pick = i => { items.forEach((x, j) => { x.classList.remove('is-hover'); x.querySelector('.end').innerHTML = j === i ? check : '' }); btn.firstElementChild.textContent = items[i].firstChild.textContent }
      s.quiet(() => { menu.classList.remove('is-open'); pick(0) })
      await s.wait(600)
      await s.tap(btn); menu.classList.add('is-open')
      for (const i of [1, 2]) { await s.point(items[i], { ms: 300 }); items.forEach((x, j) => x.classList.toggle('is-hover', j === i)); await s.wait(250) }
      await s.tap(items[2]); pick(2); menu.classList.remove('is-open'); s.unpoint()
      await s.wait(900)
    })
Scene.define('tip', async s => {
      const tip = s.$('.tip'), card = s.$('.m-card'), fig = s.$('.m-fig')
      s.quiet(() => { tip.classList.remove('is-open'); card.hidden = true; card.classList.remove('is-pop', 'is-unpop'); fig.classList.remove('is-hover') })
      await s.wait(500)
      await s.point(s.$('.m-t .btn')); await s.wait(350); tip.classList.add('is-open')
      await s.wait(1500); tip.classList.remove('is-open')
      await s.point(fig); fig.classList.add('is-hover'); await s.wait(200); card.hidden = false; s.replay(card, 'is-pop')
      await s.wait(2000)
      s.unpoint(); fig.classList.remove('is-hover'); card.classList.remove('is-pop'); card.classList.add('is-unpop')
      await s.wait(500)
      s.quiet(() => { card.classList.remove('is-unpop'); card.hidden = s.instant ? false : true })
    })
Scene.define('toast', async s => {
      const t = s.$('.toast')
      s.quiet(() => { t.classList.remove('is-in', 'is-out'); t.style.visibility = s.instant ? '' : 'hidden' })
      await s.wait(700); t.style.visibility = ''; s.replay(t, 'is-in')
      await s.wait(2600); t.classList.remove('is-in'); t.classList.add('is-out')
      await s.wait(700)
      s.quiet(() => { t.classList.remove('is-out') }); if (!s.instant) { s.replay(t, 'is-in') }
      await s.wait(400)
    })
Scene.define('sheet', async s => {
      const w = s.$('.window'), open = s.$('.edge-tab') || s.$('[data-sheet]'), shut = s.$('.col-panel [data-sheet]')
      s.quiet(() => w.classList.add('is-shut'))
      await s.wait(800)
      await s.tap(open); w.classList.remove('is-shut'); s.unpoint()
      await s.wait(2400)
      if (shut) await s.tap(shut)
      w.classList.add('is-shut'); s.unpoint()
      await s.wait(900)
      s.quiet(() => { if (s.instant) w.classList.remove('is-shut') })
    })
Scene.define('skel', async s => {
      const card = s.$('.m-skel'), ph = s.$('.m-ph'), real = s.$('.m-real')
      s.quiet(() => { ph.hidden = false; real.hidden = true; real.classList.remove('is-fading-in'); card.dataset.state = 'stopped'; card.style.setProperty('--s', 'var(--fill-3)') })
      await s.wait(2200)
      ph.hidden = true; real.hidden = false; card.dataset.state = 'done'; card.style.removeProperty('--s'); s.replay(real, 'is-fading-in')
      await s.wait(900)
    })
Scene.define('search', async s => {
      const field = s.$('.tabsearch'), inp = field.querySelector('input')
      s.quiet(() => { field.classList.remove('is-open', 'is-focus'); inp.value = '' })
      await s.wait(900)
      await s.tap(field); field.classList.add('is-open', 'is-focus'); s.unpoint()
      await s.wait(700)
      await s.type(inp, 'sign', 120)
      await s.wait(1300)
      await s.tap(field.querySelector('.x')); inp.value = ''; field.classList.remove('is-open', 'is-focus'); s.unpoint()
      await s.wait(900)
    })
Scene.define('chart', async s => {
      const figs = s.$('.pfigs'), bars = s.$('.dbars'), day = s.$$('.dbar')
      s.quiet(() => { day.forEach(d => d.classList.remove('is-hover')); figs.classList.remove('is-drawing'); bars.classList.remove('is-drawing') })
      await s.wait(300)
      s.replay(figs, 'is-drawing'); s.replay(bars, 'is-drawing')
      await s.wait(1700)
      await s.point(day[13]); day[13].classList.add('is-hover')
      await s.wait(1100)
      day[13].classList.remove('is-hover'); await s.point(day[16]); day[16].classList.add('is-hover')
      await s.wait(1100)
      day[16].classList.remove('is-hover'); s.unpoint()
      await s.wait(700)
    })
})()
