// A page Claude's page reader would not read for its robots.txt: which refusal that is, and the page's text as Claudopus gives
// it instead. Plain code, nothing here touches the engine: src/claudopus/pages.tsx reads the page through the host and gives it.
// WebFetch reads a page through Anthropic's page reader where the session has it (a cloud session, CLAUDE_CODE_WEBFETCH_USE_CCR_PROXY),
// and that reader reads the site's robots.txt first: when robots.txt cannot be read (an error, no answer in time) or turns
// automated readers away, the page is refused, and a second try within a few minutes is refused at once ("Not fetched: ...
// failed 12s ago ... (robots_disallowed)", code 0). Only that refusal is read again: a domain the safety check blocks
// ("Claude Code is unable to fetch from ..."), or could not check, stays refused, as does every other failure

// The text is cut here: a longer tool result is put in a file and the model is shown only its first 2 KB
export const PAGE_MOST = 40_000

// The refusal in one line, from the tool's error or from its note that the page failed moments ago; empty for anything else, a
// page that was read (whose own text may well speak of robots.txt) above all
export const robotsRefusal = (r: { isError?: boolean; text?: string; result?: unknown }) => {
  const record = (r.result ?? {}) as { code?: unknown; codeText?: unknown; result?: unknown }
  const said = String(r.text ?? (typeof r.result === 'string' ? r.result : (record.result ?? '')))
  const isRefused = r.isError === true || (record.code === 0 && record.codeText === 'Not Fetched')
  return isRefused && /robots/i.test(said) ? said.replace(/\s+/g, ' ').trim().slice(0, 300) : ''
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', copy: '©', reg: '®', trade: '™', middot: '·', bull: '•', euro: '€', pound: '£' }
const unescaped = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, name: string) => {
    if (name[0] !== '#') return ENTITIES[name.toLowerCase()] ?? all
    const code = /x/i.test(name[1] ?? '') ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10)
    return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : all
  })

// A tag, its attributes quoted or not: a quoted value may hold a > of its own
const TAG = `<(?:"[^"]*"|'[^']*'|[^'">])*>`
const tagsOut = (html: string) => html.replace(new RegExp(TAG, 'g'), ' ')

// A page's words as a reader sees them: its title, then its main part when it marks one, with no scripts, menus, headers or
// footers; headings marked, list items and table cells kept apart, links with where they go
export const pageText = (html: string, base: string) => {
  const title = unescaped(tagsOut(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '')).replace(/\s+/g, ' ').trim()
  const link = (href: string) => {
    try {
      const to = new URL(unescaped(href), base)
      return /^https?:$/.test(to.protocol) ? to.toString() : ''
    } catch {
      return ''
    }
  }
  const whole = html.replace(/<!--[\s\S]*?-->/g, '')
  const main = whole.match(/<main\b[\s\S]*<\/main>/i)?.[0] ?? whole.match(/<body\b[\s\S]*<\/body>/i)?.[0] ?? whole
  const body = main
    .replace(/<(script|style|noscript|svg|template|iframe|head|nav|header|footer|aside|form)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(new RegExp(`<h([1-6])\\b${TAG.slice(1)}`, 'gi'), (_, n: string) => `\n\n${'#'.repeat(Number(n))} `)
    .replace(new RegExp(`<a\\b(?:"[^"]*"|'[^']*'|[^'">])*?\\bhref\\s*=\\s*("[^"]*"|'[^']*')${TAG.slice(1)}([\\s\\S]*?)</a>`, 'gi'), (_, href: string, inner: string) => {
      const words = tagsOut(inner).replace(/\s+/g, ' ').trim()
      const to = href.slice(1, -1).startsWith('#') ? '' : link(href.slice(1, -1))
      return words && to ? `${words} (${to})` : words
    })
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<(td|th)\b[^>]*>/gi, ' | ')
    .replace(/<br\b[^>]*>/gi, '\n')
    .replace(/<\/?(p|div|section|article|main|ul|ol|table|tr|thead|tbody|blockquote|pre|figure|figcaption|dl|dt|dd|h[1-6]|fieldset|details|summary)\b[^>]*>/gi, '\n')
  const text = unescaped(tagsOut(body))
    .split('\n')
    .map(line => line.replace(/[ \t\f\v ]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return title && !text.startsWith(`# ${title}`) ? `# ${title}\n\n${text}` : text
}

// What the model reads in the tool's place: what happened, then the page's text, cut at PAGE_MOST
export const readAnyway = (refusal: string, url: string, text: string) => {
  const isCut = text.length > PAGE_MOST
  return [
    `The person set Claudopus to read a page itself when Claude's page reader refuses it over the site's robots.txt (${refusal}). Claudopus read ${url} directly: here is its text, not shortened to your prompt${isCut ? `, cut at ${PAGE_MOST.toLocaleString('en')} of its ${text.length.toLocaleString('en')} characters` : ''}.`,
    '',
    isCut ? text.slice(0, PAGE_MOST) : text,
  ].join('\n')
}

// How Claudopus asks for the page: as a browser would, saying who it is
export const PAGE_ASK = { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh) Claudopus', Accept: 'text/html, text/plain, */*;q=0.5' } }
export const PAGE_WAIT = 30_000

// The tool's own record for the page Claudopus read, or none where the site gave no page of text (an error, a PDF, no answer)
export const pageAnswer = (refusal: string, url: string, page?: { status: number; ok: boolean; headers: Record<string, string>; text: string }) => {
  const kind = String(page?.headers['content-type'] ?? '').toLowerCase()
  if (!page?.ok || !/^$|text|json|xml/.test(kind)) return undefined
  const text = /html/.test(kind) || (!kind && /^\s*<(!doctype html|html)/i.test(page.text)) ? pageText(page.text, url) : page.text
  return { bytes: page.text.length, code: page.status, codeText: 'OK', result: readAnyway(refusal, url, text), durationMs: 0, url }
}
