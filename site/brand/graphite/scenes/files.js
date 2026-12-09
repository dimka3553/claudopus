/* files: a folder opens in the tree, a file in it is picked and shows in the viewer, its menu opens beside its row and closes.
   About 8 s. The presses are the page's own: the folder's fold, the picked row, the viewer's view, the menu. */
Scene.page({ pause: 2400 }, async s => {
  const menu = s.$('#file-menu'), stage = s.$('.viewer-stage')
  const row = name => s.$$('.files-side .frow').find(r => r.querySelector('.n').textContent === name)
  const folder = row('Invoices'), file = row('invoice-october.pdf'), first = row('invoice-november.pdf'), add = menu.querySelectorAll('.menu-item')[1]
  const calm = () => { s.$$('.files-side .is-hover').forEach(e => e.classList.remove('is-hover')); add.classList.remove('is-hover') }

  await s.cut(() => {
    calm()
    if (menu.classList.contains('is-open')) stage.click()
    if (folder.classList.contains('is-open')) folder.click()
    first.click()
    s.$$('.viewer-stage .view').forEach(v => v.classList.remove('is-switching'))
  })
  await s.wait(900)

  // the folder opens
  await s.point(folder, { dx: -60 }); folder.classList.add('is-hover')
  await s.click(folder, { dx: -60, ms: 0 })
  await s.wait(800)

  // a file in it is picked and shows in the viewer
  await s.point(file, { dx: -40 }); calm(); file.classList.add('is-hover')
  await s.click(file, { dx: -40, ms: 0 })
  await s.wait(1500)

  // its menu: the row's "more" under the pointer
  await s.click(file.querySelector('.more'))
  await s.wait(500)
  await s.point(add, { dx: -40 }); add.classList.add('is-hover')
  await s.wait(900)

  // a press beside it closes the menu
  add.classList.remove('is-hover')
  await s.click(stage, { dx: -120, dy: 180 })
  calm()
  await s.wait(700)
})
