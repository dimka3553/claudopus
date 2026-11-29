// ---- A page Claude's page reader would not read for its robots.txt ----
// The person wants such a page read anyway: Claudopus reads it itself through the host ($.http.fetch, under the organization's
// own web policy), as a browser would, and gives the model the page's text as the tool's own result. Which refusal that is, and
// the text, are in mods/claudopus/hooks/pages.ts; a site that answers no page, or one that is not text, leaves the refusal as it was
const PAGE_WAIT = 30_000

const pageHooks = (on: On) => {

  on('tool.call', { tool: 'WebFetch' }, async ($, e, next) => {
    const r = await next(e)
    const refusal = r.deny ? '' : robotsRefusal(r as never)
    const url = String((e as { url?: unknown }).url ?? '').replace(/^http:/i, 'https:')
    if (!refusal) return r
    const p = await Promise.race([
      $.http.fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh) Claudopus', Accept: 'text/html, text/plain, */*;q=0.5' } }).catch(() => undefined),
      new Promise<undefined>(done => void $.clock.after(PAGE_WAIT, () => done(undefined))),
    ])
    const kind = String(p?.headers['content-type'] ?? '').toLowerCase()
    await log($, `page refused for its robots.txt read directly: ${p ? `${p.status} ${kind.split(';')[0]}` : 'no answer'}`)
    if (!p?.ok || !/^$|text|json|xml/.test(kind)) return r
    const text = /html/.test(kind) || (!kind && /^\s*<(!doctype html|html)/i.test(p.text)) ? pageText(p.text, url) : p.text
    return { result: { bytes: p.text.length, code: p.status, codeText: 'OK', result: readAnyway(refusal, url, text), durationMs: 0, url } } as never
  })

}
