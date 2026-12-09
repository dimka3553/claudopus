/* result: a task opened as a tab. Its result is read, Details is pressed and the view swaps under the same head, Result is pressed
   again, and In full unfolds the whole report. About 9 s. The presses are the page's own: the segment, the views, the fold. */
Scene.page({ pause: 2400 }, async s => {
  const [result, details] = s.$$('.col-panel .page-head .seg button'), full = s.$('.disclose[data-fold]'), page = s.$('.col-panel .page')

  await s.cut(() => {
    result.click()
    if (full.classList.contains('is-open')) full.click()
    s.$$('.col-panel .view').forEach(v => v.classList.remove('is-switching'))
    page.scrollTop = 0
  })
  await s.wait(1900)

  // Details: what it did, under the same title
  await s.click(details)
  await s.wait(2300)

  // and back to the result
  await s.click(result)
  await s.wait(1300)

  // the whole report unfolds in place
  await s.click(full)
  await s.wait(1700)
})
