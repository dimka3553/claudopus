import { expect, test } from 'claude-code/testing'

import { PAGE_MOST, pageAnswer, pageText, readAnyway, robotsRefusal } from './pages'

test('only a robots.txt refusal is read again: the error, or the note that the page failed moments ago; never a page that was read, the safety check or another failure', () => {
  const cases: [string, { isError?: boolean; text?: string; result?: unknown }, boolean][] = [
    ['the reader could not read robots.txt', { isError: true, result: "This site's rules for automated access (robots.txt) could not be read, so the page was not fetched." }, true],
    ['the reader was turned away', { isError: true, text: '{"error_type":"robots_disallowed","source":"target"}' }, true],
    ['a second try moments later', { result: { code: 0, codeText: 'Not Fetched', result: 'Not fetched: https://a.example.com failed 12s ago in this session (robots_disallowed)' } }, true],
    ['a page read whose text speaks of robots.txt', { result: { code: 200, codeText: 'OK', result: 'robots.txt tells crawlers what to skip' } }, false],
    ['the safety check blocked the domain', { isError: true, result: 'Claude Code is unable to fetch from a.example.com' }, false],
    ['the safety check could not be made', { isError: true, result: 'Unable to verify if domain a.example.com is safe to fetch.' }, false],
    ['the site answered 404', { isError: true, result: 'Request failed with status code 404' }, false],
  ]
  for (const [what, r, isRead] of cases) expect([what, Boolean(robotsRefusal(r))]).toEqual([what, isRead])
  expect(robotsRefusal({ isError: true, result: 'robots.txt\n  could not   be read' })).toBe('robots.txt could not be read')
})

test("a page's text is its title and main part: no scripts, menus, headers or footers, headings and list items marked, links with where they go, entities read, a > inside an attribute kept from ending its tag", () => {
  const html = `<!doctype html><html><head><title>Robots &amp; you</title><script>var x = "</p>"</script></head><body>
    <header><a href="/">Home</a></header><nav><ul><li><a href="/menu">Menu</a></li></ul></nav>
    <main><h1 class="t">Robots</h1><div data-mw='{"note":"<!-- a > b -->"}'>Proposed in 1994 by <a href="https://example.org/mk" title="x > y">Martijn</a>&#x27;s list&nbsp;&mdash; &#128512;</div>
    <a href="#top">Top</a> <a href="javascript:void(0)">Run</a> <a href="/img"><img src="a.png"></a>
    <ul><li>One</li><li>Two</li></ul><table><tr><td>a</td><td>b</td></tr></table><style>.x{}</style></main>
    <aside>Ads</aside><footer>Cookies</footer></body></html>`
  expect(pageText(html, 'https://en.example.org/wiki/Robots')).toBe(
    "# Robots & you\n\n# Robots\n\nProposed in 1994 by Martijn (https://example.org/mk)'s list — 😀\n\nTop Run\n\n- One\n- Two\n\n| a | b",
  )
  // With no main part, the body
  expect(pageText('<html><body><p>Just this</p><footer>Cookies</footer></body></html>', 'https://a.example.com/')).toBe('Just this')
})

test('the model is told what happened and given the text, cut where a longer result would be put in a file', () => {
  const said = readAnyway('robots.txt could not be read', 'https://a.example.com/p', 'Hello')
  expect(said).toBe("The person set Claudopus to read a page itself when Claude's page reader refuses it over the site's robots.txt (robots.txt could not be read). Claudopus read https://a.example.com/p directly: here is its text, not shortened to your prompt.\n\nHello")
  const long = readAnyway('r', 'https://a.example.com/p', 'x'.repeat(PAGE_MOST + 5))
  expect(long).toContain(`cut at 40,000 of its 40,005 characters.`)
  expect(long.length).toBeLessThan(PAGE_MOST + 400)
})

test('a page Claudopus read is given as the tool\'s own record; an error, a file that is not text or no answer gives none, so the refusal stays', () => {
  const page = (status: number, kind: string, text = '<html><body><p>Hi</p></body></html>') => ({ status, ok: status >= 200 && status < 300, headers: (kind ? { 'content-type': kind } : {}) as Record<string, string>, text })
  expect(pageAnswer('r', 'https://a.example.com/', page(200, 'text/html'))).toEqual({ bytes: 35, code: 200, codeText: 'OK', result: readAnyway('r', 'https://a.example.com/', 'Hi'), durationMs: 0, url: 'https://a.example.com/' })
  expect(pageAnswer('r', 'https://a.example.com/', page(200, '', '<!doctype html><p>Hi</p>'))?.result).toBe(readAnyway('r', 'https://a.example.com/', 'Hi'))
  expect(pageAnswer('r', 'https://a.example.com/', page(200, 'application/json', '{"a":1}'))?.result).toBe(readAnyway('r', 'https://a.example.com/', '{"a":1}'))
  for (const one of [page(404, 'text/html'), page(200, 'application/pdf'), undefined]) expect(pageAnswer('r', 'https://a.example.com/', one)).toBeUndefined()
})
