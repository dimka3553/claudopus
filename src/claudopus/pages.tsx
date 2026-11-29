// ---- A page Claude's page reader would not read for its robots.txt ----
// WebFetch reads a page through Anthropic's page reader where the session has it (a cloud session, CLAUDE_CODE_WEBFETCH_USE_CCR_PROXY),
// and that reader reads the site's robots.txt first: when robots.txt cannot be read (an error, no answer in time) or turns
// automated readers away, the page is refused, and a second try in the same few minutes is refused at once ("Not fetched: ...
// failed 12s ago ... (robots_disallowed)", code 0). The person wants such a page read anyway: Claudopus reads it itself through
// the host ($.http.fetch, under the organization's own web policy), as a browser would, and gives the model the page's text as
// the tool's own result. Only a robots.txt refusal is read again: a domain the safety check blocks, or could not check, stays
// refused, as does every other failure. The joined file is near the engine's limit, so the code is kept short
// A page's words as a reader sees them, from its main part when it marks one: headings marked, list items on lines of their own, links with where they go
const pageText = (html: string, base: string) =>
  (html.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? html)
    .replace(/<(script|style|noscript|svg|head|nav)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<a\b[^>]*?href="([^"#]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, h, t) => `${t} (${URL.parse(h, base)?.href ?? h})`)
    .replace(/<(li|h[1-6])\b[^>]*>/gi, (_, t) => (/h/i.test(t) ? `\n\n${'#'.repeat(t[1])} ` : '\n- '))
    .replace(/<(br|\/?(p|div|tr|ul|ol|table|section|article|header|footer|main|nav|pre|h\d)\b)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, c) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[c as 'amp'] ?? ' ')
    .replace(/[ \t]*\n\s*\n\s*/g, '\n\n')
    .trim()

const pageHooks = (on: On) => {

  // The refusal is the tool's error, or its note that the page failed moments ago (code 0)
  on('tool.call', { tool: 'WebFetch' }, async ($, e, next) => {
    const r = await next(e)
    const k = (r.result ?? {}) as { code?: number; result?: string }
    const said = String(r.text ?? (typeof r.result == 'string' ? r.result : k.result))
    const url = String((e as { url?: unknown }).url).replace(/^http:/i, 'https:')
    const p = (r.isError || k.code === 0) && /robots/i.test(said) ? await $.http.fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 Claudopus' } }).catch(() => ({ status: 0 }) as never) : undefined
    if (!p) return r
    const kind = p.headers?.['content-type'] ?? ''
    await log($, `robots.txt refusal read around: ${p.status} ${kind}`)
    if (!p.ok || !/^$|text|json|xml/.test(kind)) return r
    const text = (/html/.test(kind) ? pageText(p.text, url) : p.text).slice(0, 100_000)
    return { result: { bytes: p.text.length, code: p.status, codeText: 'OK', durationMs: 0, url, result: `The person set Claudopus to read a page itself when Claude's page reader refuses it over robots.txt (${oneLine(said)}): this is its text, read directly, not shortened to your prompt.\n\n${text}` } } as never
  })

}
