// The memory's topics kept up by Claudopus, the part that needs no engine: the Latest block at the top of a topic's page, a history
// grown too long split, the person's own words kept apart, the topic list tidied, what changed since a chat last saw the lists, and
// how recall matches and ranks lines. src/claudopus reads and writes the files, under their locks

type Topic = { name: string; repo: string; session: string; state: string; summary: string }
type Area = { id: string; name: string; aim: string; next: { text: string; state: string }[]; updated: string }
type Entry = { title: string; at: string; kind: string; outcome: string; report: string; reason: string }

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const oneLine = (text: string) => text.replace(/\s+/g, ' ').replaceAll(' | ', ' / ').trim()
const cut = (text: string, most: number) => {
  const end = text.lastIndexOf(' ', most)
  return text.length <= most ? text : `${text.slice(0, end > most / 2 ? end : most)} …`
}

// ---- The Latest block: at the top of a topic's page, below its title, made from its areas' newest entries and next steps each
// time a result is indexed, and put in place of the one before, so the page's state is current however old its prose is ----

export const LATEST_START = '<!-- Latest: kept by Claudopus from each result; the rest of the page is the tasks\' -->'
export const LATEST_END = '<!-- End of Latest -->'
export const LATEST_ENTRIES = 5
const LATEST = new RegExp(`${LATEST_START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${LATEST_END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n*`)

export const latestBlock = (areas: { area: Area; entries: Entry[] }[], reportsDir: string, now: number) =>
  [
    LATEST_START,
    `## Latest (${new Date(now).toISOString().slice(0, 10)})`,
    ...areas.flatMap(({ area, entries }) => [
      `- ${area.name}${area.aim ? `: ${area.aim}` : ''}`,
      ...entries
        .slice(0, LATEST_ENTRIES)
        .map(e => `  - ${e.at.slice(0, 10)} ${e.title}${e.outcome ? `: ${e.outcome}` : ''}${e.kind === 'aside' ? ` (set aside${e.reason ? `: ${e.reason}` : ''})` : ''}${e.report ? ` · ${reportsDir}/${e.report}/report.md` : ''}`),
    ]),
    LATEST_END,
  ].join('\n')
// The page without its block, and with the block given in its place: after the page's title when it starts with one, else at its top
export const withoutLatest = (page: string) => page.replace(LATEST, '')
export const latestIn = (page: string) => LATEST.exec(page)?.[0]?.trimEnd() ?? ''
export const withLatest = (page: string, block: string) => {
  const rest = withoutLatest(page)
  const title = /^# [^\n]*\n+/.exec(rest)?.[0] ?? ''
  return `${title}${block}\n\n${rest.slice(title.length)}`.replace(/\n*$/, '\n')
}

// ---- A history past HISTORY_MOST: its older half, at an entry's start, goes to a file of its own, once, and a line at the top of
// the history points to it (and to each one before it) ----

export const HISTORY_MOST = 200_000
const POINTER = 'Older entries: '
export const splitHistory = (text: string, older: string, most = HISTORY_MOST) => {
  if (text.length <= most) return undefined
  const head = (/^(?:Older entries: [^\n]*\n)+\n*/.exec(text)?.[0] ?? '')
  const starts = [...text.slice(head.length).matchAll(/(?:^|\n)(?=## \d{4}-\d\d-\d\d)/g)].map(m => head.length + (m.index ?? 0) + (m[0].length ? 1 : 0))
  const half = head.length + (text.length - head.length) / 2
  const at = starts.filter(n => n > head.length).sort((a, b) => Math.abs(a - half) - Math.abs(b - half))[0]
  if (!at) return undefined
  const moved = text.slice(head.length, at)
  const last = [...moved.matchAll(/^## (\d{4}-\d\d-\d\d)/gm)].at(-1)?.[1] ?? ''
  return { moved, kept: `${head.replace(/\n*$/, '\n')}${POINTER}${older}${last ? ` (up to ${last})` : ''}\n\n${text.slice(at)}`.replace(/^\n+/, '') }
}

// ---- The person's own words, kept apart from Claude's replies: a chat's (words/<chat>.said.md) and an area's (progress/areas/<id>.said.md) ----

// A message as it is kept: dated, a long paste as its first lines and the path of the whole of it
export const saidEntry = (at: number, how: string, text: string, paste = '') =>
  `## ${new Date(at).toISOString()}${how}\n${paste ? `${text.slice(0, 600).trimEnd()}\n[the whole paste: ${paste}]` : text.trim()}\n\n`

// ---- The topic list tidied once a day: a topic named by its slug takes its page's title, an empty summary its page's first line ----

export const pageTitle = (page: string) => oneLine(/^# (.+)$/m.exec(withoutLatest(page))?.[1] ?? '').replace(/[*_`]/g, '')
const pageLine = (page: string) =>
  oneLine(
    withoutLatest(page)
      .split('\n')
      .map(line => line.replace(/^[-*>\s]+/, '').replace(/[*_`]/g, '').trim())
      .find(line => line && !line.startsWith('#') && !line.startsWith('<!--') && !/^[\w ]{1,20}:$/.test(line)) ?? '',
  )
export const tidyTopics = (list: Topic[], pages: Map<string, string>) => {
  const renames: { from: string; to: string }[] = []
  const taken = new Set(list.map(one => slug(one.name)))
  const tidied = list.map(one => {
    const page = pages.get(one.name) ?? ''
    let next = one
    const title = cut(pageTitle(page), 60)
    if (one.name === slug(one.name) && title && slug(title) !== one.name && !taken.has(slug(title))) {
      taken.add(slug(title))
      renames.push({ from: one.name, to: title })
      next = { ...next, name: title }
    }
    if (!one.summary.trim() && pageLine(page)) next = { ...next, summary: cut(pageLine(page), 120) }
    return next
  })
  return { list: tidied, renames, isChanged: tidied.some((one, n) => one !== list[n]) }
}
// The topics a chat is given: one done for DONE_QUIET with no change to its page or history is only named on one line
export const DONE_QUIET = 14 * 86_400_000
export const topicsShown = (list: Topic[], changedAt: Map<string, number>, now: number) => {
  const isDone = (one: Topic) => /^done\b/i.test(one.state.trim()) && now - (changedAt.get(one.name) ?? 0) >= DONE_QUIET
  return { shown: list.filter(one => !isDone(one)), done: list.filter(isDone).map(one => one.name) }
}

// ---- What changed in the topic list and the areas since a chat last saw them: each as a key of its name and state, so the keys
// not seen then are what is new or changed ----

export const listKeys = (topics: Topic[], areas: Area[]) => [...topics.map(one => `t:${slug(one.name)}|${one.state}`), ...areas.map(one => `a:${one.id}|${one.updated}`)]
export const listChanges = (topics: Topic[], areas: Area[], seen: string[]) => {
  const was = new Set(seen)
  const known = new Set(seen.map(key => key.split('|')[0]))
  const name = (key: string, label: string) => `${label}${known.has(key) ? '' : ' (new)'}`
  const changedTopics = topics.filter(one => !was.has(`t:${slug(one.name)}|${one.state}`)).map(one => name(`t:${slug(one.name)}`, `${one.name}${one.state ? ` (${cut(one.state, 40)})` : ''}`))
  const changedAreas = areas.filter(one => !was.has(`a:${one.id}|${one.updated}`)).map(one => name(`a:${one.id}`, one.name))
  if (!changedTopics.length && !changedAreas.length) return ''
  return cut([changedTopics.length ? `topics ${changedTopics.join(', ')}` : '', changedAreas.length ? `areas ${changedAreas.join(', ')}` : ''].filter(Boolean).join('; '), 500)
}

// ---- recall: a phrase found whole, or else each of its words, in any order on one line, by a simple stem (a plural's s, -ing,
// -ed), with no regard to case ----

export const stemOf = (word: string) => {
  const w = word.toLowerCase()
  const bare =
    w.length > 5 && w.endsWith('ing') ? w.slice(0, -3)
    : w.length > 4 && w.endsWith('ied') ? w.slice(0, -3)
    : w.length > 4 && w.endsWith('ies') ? w.slice(0, -3)
    : w.length > 4 && w.endsWith('ed') ? w.slice(0, -2)
    : w.length > 4 && /(?:s|x|z|ch|sh)es$/.test(w) ? w.slice(0, -2)
    : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1)
    : w
  if (bare.length < 3) return w
  // (running and stopped come to run and stop)
  return bare.length > 3 && /([b-df-hj-np-tv-z])\1$/.test(bare) && bare !== w ? bare.slice(0, -1) : bare
}
export const recallStems = (query: string) => [...new Set(query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(one => one.length > 1).map(stemOf))]
export const holdsStems = (line: string, stems: string[]) => {
  const low = line.toLowerCase()
  return stems.every(stem => low.includes(stem))
}

// ---- What a task is told of its topic as it starts, with no word of it from the chat: which topic its instructions are about,
// that topic's page whole, and what is true of its repo now, read from git at that moment. A page says what was true when a task
// last wrote it (28 Nov: a page named 0.2.321 as the newest of 331 releases, and a post went out with a count from an older
// source), so a version, a count and a date are read, never remembered ----

// The repo's main, here and online, whichever names it has; and only its release commits, "<name> 1.2.3: what changed"
export const MAIN_LOG = ['log', '--format=%cs%x09%<(70,trunc)%s%x09%an', '--glob=refs/heads/mai[n]', '--glob=refs/heads/maste[r]', '--glob=refs/remotes/origin/mai[n]', '--glob=refs/remotes/origin/maste[r]']
export const RELEASES_ONLY = ['-E', '--grep=^([A-Za-z][A-Za-z0-9 ._-]* )?v?[0-9]+\\.[0-9]+\\.[0-9]+[:,]']
const RELEASE = /^(?:([A-Za-z][\w .-]*?) )?v?(\d+)\.(\d+)\.(\d+)[:,]/
const releasesIn = (log: string) =>
  log.split('\n').flatMap(line => {
    const [at = '', subject = ''] = line.split('\t')
    const m = RELEASE.exec(subject)
    return m ? [{ at, name: m[1] ?? '', parts: [Number(m[2]), Number(m[3]), Number(m[4])] }] : []
  })
// The newest version of a repo and how many it has had: each version once, however many commits carry its number
export const releasesOf = (log: string) => {
  const all = releasesIn(log)
  const versions = new Map<string, { at: string; parts: number[] }>()
  for (const one of all.filter(one => one.name === all[0]?.name)) if (!versions.has(one.parts.join('.'))) versions.set(one.parts.join('.'), one)
  const list = [...versions.values()].sort((a, b) => b.parts[0]! - a.parts[0]! || b.parts[1]! - a.parts[1]! || b.parts[2]! - a.parts[2]!)
  const top = list[0]
  if (!top) return undefined
  return { name: all[0]?.name ?? '', version: top.parts.join('.'), at: top.at, count: list.length, since: list.map(one => one.at).sort()[0] ?? top.at, thatDay: list.filter(one => one.at === top.at).length }
}
// The git calls that read a repo as a task starts. First what is online is fetched, so what a teammate pushed counts though nobody
// here pulled it; then main's releases, its newest commit, and the commits since the topic's notes were last touched (`since`, 0 for
// no notes), which the notes know nothing of unless a task here made them
export const SINCE_MOST = 200
export const factCalls = (repo: string, since: number) => {
  const log = (...more: string[]) => ['git', '-C', repo, ...MAIN_LOG, ...more]
  return { fetch: ['git', '-C', repo, 'fetch', '--quiet', '--no-tags', 'origin'], releases: log(...RELEASES_ONLY), newest: log('-1'), since: since > 0 ? log('--no-merges', '-n', String(SINCE_MOST), `--since=${new Date(since).toISOString()}`) : [] }
}
// What main gained since a topic's notes were last touched: how many commits, by whom, and each one's newest that is no release
export const gainedSince = (log: string, since: number) => {
  const rows = log.split('\n').flatMap(line => {
    const [at = '', subject = '', by = ''] = line.split('\t')
    return at && subject ? [{ subject: subject.trim(), by: by.trim() || 'someone' }] : []
  })
  if (!rows.length || since <= 0) return ''
  const by = new Map<string, number>()
  for (const one of rows) by.set(one.by, (by.get(one.by) ?? 0) + 1)
  const top = [...by].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const people = top.map(([name, n]) => `${name} ${n}`).join(', ')
  // (each person's newest that is no release, so the work of the one who made least is still named)
  const shown = top.map(([name]) => `${name} "${(rows.find(one => one.by === name && !RELEASE.test(one.subject)) ?? rows.find(one => one.by === name))?.subject}"`).join(', ')
  return `Since this topic's notes were last touched, on ${new Date(since).toISOString().slice(0, 10)}, main gained ${rows.length >= SINCE_MOST ? `over ${SINCE_MOST}` : rows.length} ${rows.length === 1 ? 'commit' : 'commits'} (${people}), the newest of each: ${shown}. The notes hold only what tasks here recorded, so they know nothing of what someone else changed: look at what bears on your work with \`git log\` and \`git diff\` before you rely on them, and say in \`add\` what it changes.`
}
// What is true of a repo now, on one line, and under it what its main gained since the notes; nothing for a folder git says nothing of
export const liveFacts = (repo: string, releases: string, newest: string, gained = '') => {
  const r = releasesOf(releases)
  const [at = '', subject = ''] = (newest.split('\n')[0] ?? '').split('\t')
  const parts = [
    r ? `${r.name ? `${r.name} ` : ''}${r.version} is the newest release on main, of ${r.at}; ${r.count === 1 ? '1 release' : `${r.count} releases`} since ${r.since}, ${r.thatDay} of them on ${r.at}` : '',
    // (said only when it is not that release itself)
    at && subject && !(r && RELEASE.exec(subject)?.slice(2).map(Number).join('.') === r.version) ? `the newest commit on main is of ${at}: "${subject.trim()}"` : '',
  ].filter(Boolean)
  return parts.length ? `- ${repo}: ${parts.join('; ')}.${gained ? `\n  ${gained}` : ''}` : ''
}
// How far behind a page is: the newest version it names in the repo's own numbering, when that is older than the newest release
export const pageBehind = (page: string, releases: string) => {
  const r = releasesOf(releases)
  const [major, minor, patch] = (r?.version ?? '').split('.')
  if (!r || patch === undefined) return ''
  const named = [...withoutLatest(page).matchAll(new RegExp(`(?<![\\d.])${major}\\.${minor}\\.(\\d+)(?![\\d])`, 'g'))].map(m => Number(m[1]))
  const last = Math.max(-1, ...named.filter(n => n <= Number(patch)))
  const behind = Number(patch) - last
  return last >= 0 && behind > 0 ? `Its page was last written at ${major}.${minor}.${last}, ${behind === 1 ? '1 release' : `${behind} releases`} ago` : ''
}
// The topics a task's title and instructions are about: those they name, by page or by name; else, at most three they share two
// words or more with (a topic's name counting twice and its folder's name three times), the likeliest first
const topicWords = (text: string, left: Set<string>) => new Set(slug(text).split('-').filter(word => word.length >= 4 && !left.has(word) && !['with', 'from', 'that', 'this', 'into', 'your', 'what', 'when', 'work', 'task', 'tasks', 'make', 'done'].includes(word)))
export const topicsFor = (title: string, prompt: string, list: Topic[], person = '') => {
  const text = `${title}\n${prompt.slice(0, 6000)}`.toLowerCase()
  const isWhole = (name: string) => {
    const at = text.indexOf(name.toLowerCase())
    return name.length >= 4 && at >= 0 && !/[\p{L}\p{N}]/u.test(text[at - 1] ?? ' ') && !/[\p{L}\p{N}]/u.test(text[at + name.length] ?? ' ')
  }
  const byPage = list.filter(one => text.includes(`streams/${slug(one.name)}.md`))
  const named = [...byPage, ...list.filter(one => !byPage.includes(one) && isWhole(one.name))].slice(0, 3)
  if (named.length) return { named, guessed: [] as Topic[] }
  const left = new Set(slug(person).split('-'))
  const words = topicWords(text, left)
  const guessed = list
    .map(one => {
      const folder = topicWords(one.repo.split('/').at(-1) ?? '', left)
      const strong = [...topicWords(one.name, left)].filter(word => !folder.has(word))
      const weak = [...topicWords(one.summary, left)].filter(word => !folder.has(word) && !strong.includes(word))
      const count = (list: Iterable<string>) => [...list].filter(word => words.has(word)).length
      const shared = (count(folder) || (one.repo.length > 3 && text.includes(one.repo.toLowerCase())) ? 3 : 0) + count(strong) * 2 + count(weak)
      return { one, shared }
    })
    .filter(({ shared }) => shared >= 2)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 3)
    .map(({ one }) => one)
  return { named: [] as Topic[], guessed }
}
// The most of a page a task is handed whole
const PAGE_GIVEN = 12_000
const topicLine = (one: Topic, dir: string) => [one.name, one.repo || 'no folder', one.state || 'no state yet', `${dir}/streams/${slug(one.name)}.md`].join(' | ')
export const startTold = (named: Topic[], guessed: Topic[], facts: string[], behind: string, page: string, dir: string) => {
  const own = named[0]
  const now = facts.filter(Boolean)
  if (!own && !guessed.length && !now.length) return ''
  return [
    'What Claudopus read for you as this task started, without the chat:',
    own ? `- Your topic: ${topicLine(own, dir)}. Record it under that name with \`update\` at the end.` : '',
    ...named.slice(1).map(one => `- Also named: ${topicLine(one, dir)}`),
    guessed.length ? `- Your instructions name no topic. They seem to be about ${guessed.length === 1 ? 'this one' : 'one of these, the likeliest first'}: read its page before you start, and record it under that name with \`update\` at the end.\n${guessed.map(one => `  - ${topicLine(one, dir)}`).join('\n')}` : '',
    now.length ? `- True now, read from git as you started:\n${now.map(line => `  ${line}`).join('\n')}` : '',
    behind ? `- ${behind}: where it differs from these lines or from its own Latest block, they are right, and say in \`add\` at the end what in it no longer holds, and Claudopus puts the page right.` : '',
    now.length ? '- A version, a count or a date in a topic\'s page, its history, a file of notes or an earlier result was true when it was written: these lines win over it. Any other figure that changes, read from its source as you use it, and say in your report where it came from.' : '',
    own && page.trim() ? `The page of "${own.name}", whole${page.length > PAGE_GIVEN ? ' but for its end' : ''}, so do not read it again:\n"""\n${page.slice(0, PAGE_GIVEN).trim()}\n"""` : '',
  ].filter(Boolean).join('\n')
}

// ---- The texts a model is asked with to keep a topic's page: made short once it has grown, and brought up to date after each record ----

export const PAGE_SYSTEM = `You keep the notes page of one topic of a person's work, which a fresh AI agent reads before it starts work on that topic. The page has grown too long; the whole of it is kept in the topic's history file, which agents search when they need the past. Write the new short page from it: plain markdown, at most 6000 characters, in this order:
1. "# <topic name>" and one line on what the topic is for.
2. Where things are: repos, branches that matter now, key folders and files, by full path or name.
3. Now: the current state of each line of work, newest facts winning over older ones.
4. Decided: standing decisions and the person's preferences an agent must not undo, with short quotes of their own words where they set a rule.
5. Open: what is waiting, on whom, and the next step for each.
6. Last line: "History: everything before <date> is in <history file>; search it with recall or grep."
Keep only what a fresh agent needs to start correctly. Never invent anything; where the page contradicts itself, the newest entry wins. Reply with the page and nothing else.`
// What brings a page up to date with what a task has just recorded
export const PAGE_FRESH = `You keep the notes page of one topic of a person's work, which a fresh AI agent reads before it starts work on that topic. A task has just finished and recorded what it found, decided, built and left open. Bring the page up to date with that record: plain markdown, at most 6000 characters, in the page's own order ("# <topic name>" and one line on what the topic is for; Where things are; Now; Decided; Open; the History line).
Change only what the record changes: put in what is new, and correct or take out what it made untrue or finished (an open point now done, a state that moved on, a branch merged or removed, a path that changed). Keep everything else word for word, above all Decided and the person's own words. Where the record and the page disagree, the record wins.
Name no version, count or other figure as the newest or the current one: the agent is given those, read live, as it starts, so take such a line out or say where the figure is read. A version may still name a dated event.
With no page yet, write one from the record, ending with "History: streams/<file given>; search it with recall or grep." Never invent anything. Reply with the page and nothing else.`
