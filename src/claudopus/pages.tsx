// ---- A page Claude's page reader would not read for its robots.txt ----
// The person wants such a page read anyway: Claudopus reads it itself through the host ($.http.fetch, under the organization's
// own web policy), as a browser would, and gives the model the page's text as the tool's own result. Which refusal that is, and
// the text, are in mods/claudopus/hooks/pages.ts; a site that answers no page, or one that is not text, leaves the refusal as it was
const pageHooks = (on: On) => {

  on('tool.call', { tool: 'WebFetch' }, async ($, e, next) => {
    const r = await next(e)
    const refusal = r.deny ? '' : robotsRefusal(r as never)
    if (!refusal) return r
    const url = String((e as { url?: unknown }).url).replace(/^http:/i, 'https:')
    const page = await Promise.race([$.http.fetch(url, PAGE_ASK).catch(() => undefined), new Promise<undefined>(done => void $.clock.after(PAGE_WAIT, () => done(undefined)))])
    await log($, `page refused for its robots.txt read directly: ${page?.status ?? 'no answer'}`)
    const result = pageAnswer(refusal, url, page)
    return result ? ({ result } as never) : r
  })

}
