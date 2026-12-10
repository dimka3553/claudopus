// A result at a glance (6 Dec, the person: results "in a way where it's very clear for me whether it's good to push or not good to
// push"): what a task's short result says, read into its parts, so the chat's Result box and the result's page open with the answer
// (its first line in bold, the rest of it under that), where it is, what is left for the person to do, the before and after, what
// is not done, and the presses its task's card has, with the rest folded under In full. Only a part that says something is drawn:
// no label stands over nothing, or over what is already on screen (7 Dec, the person, of "See it: 1 picture, shown with this
// reply" and "Your move: nothing": "I can see with my own eyes what I can see"). A result whose short result has none of the
// labelled lines is drawn as it is. Pure: what needs the engine, the parts of src/codopus keep (results-tab.tsx, colours.tsx)
import type { ElementTable } from 'claude-code'

type Ui = ElementTable

// Where a result's work is, by the words its `Where it is:` line uses
export type Place = 'live' | 'staging' | 'pr' | 'branch' | 'mac' | ''
// One change of several, each on a `- ` line of its own before the labels, with where it is in brackets at its end
export type Change = { text: string; place: Place; where: string }
export type Glance = {
  // What the person has now: the lines before the first label, the files named on lines of their own left out
  lead: string
  // Several changes, each a `- ` line of the lead (two or more): the lead's other lines then lead in to them
  changes: Change[]
  // The full paths the lead names on lines of their own: files made for the person to open
  files: string[]
  // The pictures it names on lines of their own (under `See it:` in results from before 7 Dec), and what that label said in words
  see: string[]
  seeSaid: string
  // `Try it:` as written, and what it opens: every link it gives, else its first full path; `target` the first of them
  tryIt: string
  target: string
  targets: string[]
  // `Where it is:` as written, and the place it names
  where: string
  place: Place
  notDone: string
  yourMove: string
  // The short result's labelled lines as written, and the text after its line of dashes
  labelled: string
  rest: string
}

// The lines a task labels: where it is, always; the others only where they say something. `See it` and `Your move` are how results
// from before 7 Dec wrote their pictures and what is left for the person to do
export const GLANCE_LABELS = ['See it', 'Try it', 'Where it is', 'Not done', 'Your move', 'For you to do'] as const
// A label line, as a task writes it or as the chat passes it on: plain, bold, or as a list item
const LABEL = /^\s*(?:[-*]\s+)?(?:\*\*|__)?(See it|Try it|Where it is|Not done|Your move|For you to do)\s*:\s*(?:\*\*|__)?\s*(.*)$/i
const RULE = /^[ \t]*-{3,}[ \t]*$/
const LINK = /https?:\/\/[^\s`'"()<>[\]{}|,;*\\]+/
const PATH = /(?:^|[\s`'"(])((?:\/|~\/|[A-Za-z]:\/)[^\s`'"()<>|*]+)/
const PICTURE = /\.(png|jpe?g|gif|webp|svg)$/i
// A line that is only a full path, maybe in backticks or after a list mark
const PATH_ALONE = /^\s*(?:[-*]\s+)?`?((?:\/|~\/|[A-Za-z]:\/)[^\s`]+)`?\s*$/

// The place a few words name. Words that say where it is not ("not live yet", "not on main") are left out first, and the places a
// piece passes through before it is live are looked for before live, so "on staging, not yet live" is on staging
export const placeOf = (words: string): Place => {
  const said = ` ${words.toLowerCase()} `.replace(/\bnot (?:yet )?(?:live|released|deployed|pushed|merged|on main)\b/g, ' ').replace(/\bnothing (?:is )?(?:live|released|pushed)\b/g, ' ')
  if (/\bstaging\b/.test(said)) return 'staging'
  if (/\bpull request\b|\bpr\b|\bmerge request\b/.test(said)) return 'pr'
  if (/\bbranch\b/.test(said)) return 'branch'
  if (/\bthis (?:computer|mac|pc|machine)\b|\bonly here\b|\blocal(?:ly)?\b|\bon (?:your|my) mac\b/.test(said)) return 'mac'
  if (/\blive\b|\bon main\b|\breleased\b|\bdeployed\b|\bpushed\b|\bmerged\b|\bpublished\b/.test(said)) return 'live'
  return ''
}
// The words a place is shown with; `mac` names this computer as the person calls it
export const placeWords = (place: Place, mac = 'this Mac') =>
  place === 'live' ? 'Live' : place === 'staging' ? 'On staging' : place === 'pr' ? 'In a pull request' : place === 'branch' ? 'Saved as a branch' : place === 'mac' ? `Only on ${mac}` : ''
// Whether a press can still put it on main: anything not live yet
export const isPushable = (place: Place) => place !== 'live' && place !== ''

// A file to open: a whole path, in a folder, never a command such as /reload-plugins (7 Dec: Try it opened nothing, as the
// result's Try it said "type /reload-plugins")
const FILE_LIKE = /^(?:~\/|[A-Za-z]:\/)[^/]|^\/[^/\s]+\/[^/\s]/
const firstPath = (text: string) => [PATH.exec(text)?.[1]?.replace(/[.:,;!?)]+$/, '') ?? ''].find(path => FILE_LIKE.test(path)) ?? ''
// Every link a line gives, in its order, each once (10 Dec: Try it gave two pages, and its press opened neither)
const TRY_MOST = 4
const allLinks = (text: string) => [...new Set((text.match(new RegExp(LINK.source, 'g')) ?? []).map(link => link.replace(/[.:,;!?)]+$/, '')))].slice(0, TRY_MOST)

// The link a result leads to, ended on its card's line (10 Dec, the person, of a card that said only "Your Codopus usage dashboard
// is up.", its link inside the report: "a link here would be useful"): the first page Try it opens, else a link on a line of its
// own, else the first link of the answer or of where it is; never one under Not done or what is left for the person to do, and
// none after its line of dashes
const ASIDE = new Set(['not done', 'for you to do', 'your move'])
export const mainLinkOf = (text: string) => {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const ruled = lines.findIndex(line => RULE.test(line))
  let label = ''
  const read = (ruled >= 0 ? lines.slice(0, ruled) : lines).map(line => {
    const m = LABEL.exec(line)
    if (m) label = (m[1] ?? '').toLowerCase()
    return { label, line, links: allLinks(line) }
  })
  const own = read.filter(one => !ASIDE.has(one.label) && one.links.length)
  // (a line of its own: nothing beside its link but a list mark, backticks, brackets or a markdown link's words)
  const alone = own.find(one => one.label === '' && !one.line.replace(new RegExp(LINK.source, 'g'), '').replace(/\[[^\]]*\]/g, '').replace(/[\s\-*`<>()[\].:]/g, ''))
  return (read.find(one => one.label === 'try it' && one.links.length) ?? alone ?? own.find(one => one.label === '' || one.label === 'where it is'))?.links[0] ?? ''
}
// (what stood after a label begins a line of its own where it is drawn)
const capital = (words: string) => words.replace(/^[a-z]/, first => first.toUpperCase())
// The parts of a short result, or nothing for one that says neither where it is nor what is left for the person to do, and has
// fewer than two of the labelled lines (an answer, an older result)
export const glanceOf = (text: string): Glance | undefined => {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const ruled = lines.findIndex(line => RULE.test(line))
  const short = ruled >= 0 ? lines.slice(0, ruled) : lines
  const rest = ruled >= 0 ? lines.slice(ruled + 1).join('\n').trim() : ''
  const parts = new Map<string, string[]>()
  let label = ''
  let first = -1
  short.forEach((line, n) => {
    const m = LABEL.exec(line)
    if (m) {
      label = (GLANCE_LABELS.find(one => one.toLowerCase() === m[1]!.toLowerCase()) ?? m[1]!) as string
      if (first < 0) first = n
      parts.set(label, [...(parts.get(label) ?? []), m[2] ?? ''])
    } else if (label) parts.set(label, [...(parts.get(label) ?? []), line])
  })
  if (parts.size < 2 && !parts.has('Where it is') && !parts.has('For you to do')) return undefined
  const part = (name: string) => (parts.get(name) ?? []).join('\n').trim()
  const head = short.slice(0, first)
  const alone = head.map(line => PATH_ALONE.exec(line)?.[1] ?? '').filter(Boolean)
  const files = alone.filter(path => !PICTURE.test(path))
  const kept = head.filter(line => !PATH_ALONE.test(line))
  const bullets = kept.filter(line => /^\s*[-*]\s+\S/.test(line))
  // (a list counts as changes only where its lines end with where each went, as tasks write them: a list of findings, a tax note or
  // a recommendation is no change, 7 Dec: five such lines stood as "5 changes", each under its own tag)
  const rows = bullets.map(line => {
    const body = line.replace(/^\s*[-*]\s+/, '').trim()
    const m = /\s*[(\[]([^()[\]]+)[)\]]\s*\.?$/.exec(body)
    const where = m && placeOf(m[1] ?? '') ? (m[1] ?? '').trim() : ''
    return { text: where && m ? body.slice(0, m.index).trim() : body, place: placeOf(where), where }
  })
  const changes = rows.length >= 2 && rows.filter(row => row.where).length >= 2 ? rows : []
  const lead = (changes.length ? kept.filter(line => !/^\s*[-*]\s+\S/.test(line)) : kept).join('\n').trim()
  const seeLines = parts.get('See it') ?? []
  const see = [...alone.filter(path => PICTURE.test(path)), ...seeLines.map(firstPath).filter(path => PICTURE.test(path))]
  const seeSaid = seeLines
    .filter(line => !PATH_ALONE.test(line))
    .join(' ')
    .replace(PATH, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const tryIt = part('Try it')
  const where = part('Where it is')
  const links = allLinks(tryIt)
  const targets = links.length ? links : [firstPath(tryIt)].filter(Boolean)
  return {
    lead,
    changes,
    files,
    see,
    seeSaid,
    tryIt,
    target: targets[0] ?? '',
    targets,
    where,
    place: placeOf(where),
    notDone: capital(part('Not done')),
    yourMove: capital([part('For you to do'), part('Your move')].filter(Boolean).join('\n')),
    labelled: short.slice(Math.max(0, first)).join('\n').trim(),
    rest,
  }
}
// What a part says when it says there is nothing there
export const isNothing = (words: string) => !words.trim() || /^(?:nothing|none|no|n\/a)\.?$/i.test(words.trim())

// ---- How it is drawn: the parts of src/codopus give the presses ----

// Each place's colour: live green, staging amber, a branch or pull request blue, this Mac only grey
const PLACE_COLOURS: Record<Place, string> = { live: '#3FB950', staging: '#E5A50A', pr: '#4C9AFF', branch: '#4C9AFF', mac: '#8B8B8B', '': '#8B8B8B' }
const nameOf = (path: string) => path.split('/').pop() ?? path
const plain = (text: string) => text.replace(/[*_`]/g, '')
// What In full holds where the whole result is not drawn under it (the chat): the rest alone, as every labelled line that says
// something stands above it. Before it, the one fact an older result gave under `See it:` where there was nothing to see, never
// a count of the pictures the reply shows
const SEEN_ANYWAY = /^(?:nothing to see\b[.;:,]?\s*)?(?:\d+ (?:pictures?|files?), (?:shown|sent) with this reply\.?)?$/i
export const seenFact = (g: Glance) => (g.see.length || SEEN_ANYWAY.test(g.seeSaid) ? '' : g.seeSaid.replace(/^nothing to see\b[.;:,]?\s*/i, '').replace(/^./, first => first.toUpperCase()))
export const glanceRest = (g: Glance, rest = g.rest) => [seenFact(g), rest].filter(Boolean).join('\n\n')
// What names the place, from the words that say where it is (7 Dec, the person, of a bare "Live": "it should explain, maybe version,
// branch, website where applicable"): the version with what it is a version of, the pull request or the site's address, the branch;
// else the address Try it opens; else the first part of those words after the place itself, unless that says only the place again
const DETAIL_MOST = 60
const ADDRESS = /\b(?:[a-z0-9-]+\.)+(?:app|com|ai|io|dev|net|org|co|so|sh|xyz)\b(?:\/[^\s`'"()<>,;]*)?/i
const BARE_PLACE = /^(?:it is |it's )?(?:live|released|deployed|pushed|merged|published|on staging|staging|in a pull request|saved as a branch|only on (?:this|your|my) (?:computer|mac|pc|machine)|only here)\b[\s,:-]*(?:(?:released |deployed )?as\b\s*)?/i
const NOT_NAMES = /^(?:As|In|At|On|Version|Released|Live|Deployed|Is|It)$/
const shortOf = (said: string) => (said.length > DETAIL_MOST ? `${said.slice(0, DETAIL_MOST - 1)}…` : said)
const hostOf = (link: string) => link.replace(/^https?:\/\//, '').replace(/[/.]+$/, '')
export const placeDetail = (where: string, place: Place = placeOf(where), link = '', mac = 'this Mac') => {
  const one = where.replace(/\s+/g, ' ').trim()
  const version = /(?:\b([A-Z][\w-]+) +)?(?:\bversion +|\bv)?(\d+\.\d+\.\d+)\b/.exec(one)
  const pr = /\/pull\/(\d+)|\bpull request #(\d+)/i.exec(one)
  const address = hostOf(LINK.exec(one)?.[0] ?? '') || ADDRESS.exec(one)?.[0]
  const branch = /\bbranch(?: called| named)? +`?([\w./-]*[-/_\d][\w./-]*)`?/i.exec(one)?.[1]?.replace(/[.,;:]+$/, '')
  const named = [
    version ? `${version[1] && !NOT_NAMES.test(version[1]) ? version[1] : 'version'} ${version[2]}` : '',
    pr ? `pull request #${pr[1] ?? pr[2]}` : (address ?? ''),
    branch && !version ? (place === 'branch' ? branch : `branch ${branch}`) : '',
  ].filter(Boolean)
  if (named.length) return shortOf(named.join(' · '))
  if (/^https?:\/\//.test(link) && (place === 'live' || place === 'staging' || place === 'pr')) return shortOf(hostOf(link))
  const first = (one.split(/[.;,](?:\s|$)/)[0] ?? '').replace(BARE_PLACE, '').trim()
  const isSame = !/\w{3,}/.test(first) || /^(?:(?:on|in) (?:your|my|this) (?:mac|computer|pc|machine)|live|on staging|staging|here)$/i.test(first)
  return isSame ? '' : shortOf(first)
}
// Where a press on the place opens: the page its words link to; else the site they name, at the page Try it opens when that is on
// it; else, with no site named, the page Try it opens for what is live, on staging or in a pull request
export const placeLinkOf = (where: string, place: Place, link = '') => {
  const one = where.replace(/\s+/g, ' ').trim()
  const own = LINK.exec(one)?.[0]?.replace(/[.,;:)]+$/, '')
  if (own) return own
  const address = ADDRESS.exec(one)?.[0]?.replace(/[.,;:)]+$/, '')
  const isLink = /^https?:\/\//.test(link)
  if (address) return isLink && hostOf(link).split('/')[0]?.endsWith(address.split('/')[0] ?? '') ? link : `https://${address}`
  return isLink && (place === 'live' || place === 'staging' || place === 'pr') ? link : ''
}
const placeChip = (ui: Ui, key: string, place: Place, where: string, mac: string, link = '', onOpen?: (url: string, surface: string) => void) => {
  const one = where.replace(/\s+/g, ' ').trim()
  const bare = placeWords(place, mac)
  const detail = isNothing(one) ? '' : placeDetail(one, place, link, mac)
  const words = bare ? (detail ? `${bare} · ${detail}` : bare) : isNothing(one) ? '' : shortOf(one)
  // (a press opens what it names, as the person asked of it: "would make sense for it to be clickable", 7 Dec)
  const url = onOpen && !isNothing(one) ? placeLinkOf(one, place, link) : ''
  return words ? (
    <ui.Box key={key} flexDirection="row" backgroundColor={`${PLACE_COLOURS[place]}26`} paddingX={1} flexShrink={0}>
      {url ? (
        <ui.Button key={`${key}-open`} plain hover={{ underline: true }} onPress={press => onOpen?.(url, press.surface)}>
          <ui.Text color={PLACE_COLOURS[place]}>{`● ${words} ↗`}</ui.Text>
        </ui.Button>
      ) : (
        <ui.Text color={PLACE_COLOURS[place]}>{`● ${words}`}</ui.Text>
      )}
    </ui.Box>
  ) : null
}
export type GlancePic = { bands: string[]; alt: string; path?: string } | undefined
// `onOpen`: a file or picture it names, opened; `fold`: In full, open or not, and its press, with what it holds
// `onAsk`: the box that writes to its task, under the name its card gives that press (`askLabel`: Give feedback, or Reply while it
// left questions); `onTalk` and `onDone`: Talk and Mark as done, while its card has them (7 Dec, the person, of Ask about it on a
// result beside Give feedback on its card: "It's the same thing... it should literally have the same buttons as the task itself")
export type GlanceActs = { onTry?: (surface: string) => void; push?: { label: string; onPress: () => void; pressed?: boolean }; onAsk: (surface: string) => void; askLabel?: string; onTalk?: () => void; onDone?: () => void; onOpen: (path: string, surface: string) => void; fold?: { isOpen: boolean; onPress: () => void; full: JSX.Element } }
export const ASK_LABEL = 'Give feedback'
export const GLANCE_NONE: Glance = { lead: '', changes: [], files: [], see: [], seeSaid: '', tryIt: '', target: '', targets: [], where: '', place: '', notDone: '', yourMove: '', labelled: '', rest: '' }
const TODO_COLOUR = '#E5A50A'
// A result's presses, the same as its task's card: Try it and the go-ahead where there is one, then Give feedback, Talk, Mark as done
export const glancePresses = (ui: Ui, acts: GlanceActs, gen: string) => (
  <ui.Box key="glance-acts" flexDirection="row" flexWrap="wrap" gap={1}>
    {acts.onTry ? <ui.Button key={`glance-try-${gen}`} label="Try it" onPress={press => acts.onTry?.(press.surface)} /> : null}
    {/* (once pressed it stays, greyed, saying how its go-ahead stands; a press on it then opens its task: glanceActsOf) */}
    {acts.push ? <ui.Button key={`glance-${acts.push.pressed ? 'pushed' : 'push'}-${gen}`} label={acts.push.label} {...(acts.push.pressed ? { dimColor: true } : {})} onPress={() => acts.push?.onPress()} /> : null}
    <ui.Button key={`glance-ask-${gen}`} label={acts.askLabel || ASK_LABEL} onPress={press => acts.onAsk(press.surface)} />
    {acts.onTalk ? <ui.Button key={`glance-talk-${gen}`} label="🎙 Talk" onPress={() => acts.onTalk?.()} /> : null}
    {acts.onDone ? <ui.Button key={`glance-done-${gen}`} label="Mark as done" onPress={() => acts.onDone?.()} /> : null}
  </ui.Box>
)
// The top of a result: its first line in bold and the rest of its answer under it, where it is, what is left for the person to do,
// its picture as wide as its place, what is not done, the presses, and In full folded
export const glanceDrawn = (ui: Ui, key: string, g: Glance, pic: GlancePic, acts: GlanceActs, gen: string, mac: string) => {
  const { Box, Button, Markdown, Text } = ui
  const many = g.changes.length > 1
  const leadLines = g.lead.split('\n')
  // (the first line alone is the headline: an answer of a dozen lines all in bold read as none of it mattering most)
  const leadHead = (leadLines[0] ?? '').trim()
  const leadList = leadLines.slice(1).join('\n').trim()
  // What Try it opens is said beside its press without the label again; with nothing to open, the label says what the words are
  const tryWords = isNothing(g.tryIt) || /^(?:nothing to try|can(?:'|’)?t be tried|cannot be tried)\b/i.test(g.tryIt) ? '' : plain(g.tryIt)
  // whether the changes went to more than one place, each then with its own
  const isSpread = new Set(g.changes.map(one => `${one.place || g.place}|${placeDetail(one.where || g.where, one.place || g.place)}`)).size > 1
  const hasSvg = 'Svg' in ui
  return (
    <Box key={`glance-${key}`} flexDirection="column" gap={1} width="100%">
      {/* (no count of the changes over them: the lines themselves show how many there are) */}
      {leadHead ? <Text key="glance-lead" bold size="heading" wrap="wrap">{plain(leadHead)}</Text> : null}
      {/* the rest of the answer, and a list under it, as findings or notes, is drawn as it was written, not in bold */}
      {leadList ? <Markdown key="glance-lead-list" text={leadList} /> : null}
      {many ? (
        <Box key="glance-changes" flexDirection="column" gap={1}>
          {g.changes.map((one, n) => (
            <Box key={`glance-change-${n}`} flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={2}>
              <Text wrap="wrap">{`• ${plain(one.text)}`}</Text>
              {isSpread ? placeChip(ui, `glance-change-place-${n}`, one.place || g.place, one.where || g.where, mac, '', acts.onOpen) : null}
            </Box>
          ))}
          {/* every change in the one place: that place once, under them (7 Dec, the person: "no need for multiple live things unless
              there are actually multiple deployments") */}
          {isSpread ? null : placeChip(ui, 'glance-chip', g.place || g.changes[0]?.place || '', g.where || g.changes[0]?.where || '', mac, g.target, acts.onOpen)}
        </Box>
      ) : (
        <Box key="glance-place" flexDirection="row" flexWrap="wrap" gap={1}>
          {placeChip(ui, 'glance-chip', g.place, g.where, mac, g.target, acts.onOpen)}
        </Box>
      )}
      {/* What is left for the person to do, in the colour of what waits for them, right under where it is: never folded away */}
      {isNothing(g.yourMove) ? null : (
        <Box key="glance-todo" flexDirection="column" backgroundColor={`${TODO_COLOUR}26`} paddingX={1}>
          <Text key="glance-todo-label" bold color={TODO_COLOUR}>For you to do</Text>
          <Markdown key="glance-todo-words" text={g.yourMove} />
        </Box>
      )}
      {g.files.length || (g.see.length && !hasSvg) ? (
        <Box key="glance-files" flexDirection="column" alignItems="flex-start">
          {[...g.files, ...(hasSvg ? [] : g.see)].map((path, n) => (
            <Button key={`glance-file-${n}-${gen}`} label={nameOf(path)} plain onPress={press => acts.onOpen(path, press.surface)} />
          ))}
        </Box>
      ) : null}
      {pic && hasSvg ? (
        <Box key="glance-picture" flexDirection="column" width="100%">
          {pic.bands.map((source, n) => (
            <ui.Svg key={`glance-band-${n}`} source={source} alt={`Picture: ${pic.alt}${pic.bands.length > 1 ? `, part ${n + 1} of ${pic.bands.length}` : ''}`} />
          ))}
        </Box>
      ) : null}
      {/* What is not done, only where something is */}
      {isNothing(g.notDone) ? null : (
        <Box key="glance-notdone" flexDirection="column">
          <Text key="glance-notdone-label" bold dimColor>Not done</Text>
          <Markdown key="glance-notdone-words" text={g.notDone} />
        </Box>
      )}
      {/* Where to look once it is open, over Try it; with nothing for Try it to open, the words alone, and no button that does nothing */}
      {tryWords ? <Text key="glance-try-words" dimColor wrap="wrap">{acts.onTry ? tryWords : `Try it: ${tryWords}`}</Text> : null}
      {glancePresses(ui, acts, gen)}
      {acts.fold ? (
        <Box key="glance-full" flexDirection="column" gap={1}>
          <Button key={`glance-fold-${gen}`} label={`${acts.fold.isOpen ? '▾' : '▸'} In full`} plain dimColor onPress={() => acts.fold?.onPress()} />
          {acts.fold.isOpen ? acts.fold.full : null}
        </Box>
      ) : null}
    </Box>
  )
}

// The presses of a result's top, from what the parts give: `asked`, the first button of the go-ahead its task asks for now; Push it
// while what it made is not live yet, or while its task asks for that go-ahead, where it has a task to push it; `pushed`: what the
// button says once pressed, kept in its place greyed (results-tab.tsx, pushedLine), and `track` what a press on it then does
export type GlanceDo = { open: (target: string, surface: string) => void; push: (label: string) => void; pushed?: string; track?: () => void; ask: (surface: string) => void; fold: () => void; askLabel?: string; talk?: (() => void) | undefined; done?: (() => void) | undefined }
// What a pressed go-ahead says on its button (9 Dec, the person: "keep the button but have it have the pressed state, and the
// finished should be on the button"): going while its task puts it out, done once its result says it is out; nothing, so the
// button is pressable again, for a go-ahead its task asked after the press (`askAt`), a later result still not out, or a task that
// stopped or failed
const PRESSED_WORDS: Record<string, [string, string]> = {
  'push it': ['Pushing…', 'Pushed'],
  'push all': ['Pushing…', 'Pushed'],
  'release it': ['Releasing…', 'Released'],
  'merge it': ['Merging…', 'Merged'],
  'put it live': ['Going live…', 'Live'],
  'open the pull request': ['Opening the pull request…', 'Pull request opened'],
}
export const pushedSaid = (p: { at: number; label: string } | undefined, askAt: number, card: { status: string; reportAt?: number; answer: string }) => {
  if (!p || askAt > p.at || card.status === 'failed' || card.status === 'stopped') return ''
  const [going, done] = PRESSED_WORDS[p.label.trim().toLowerCase()] ?? ['Going…', 'Done']
  if (card.status === 'working' || (card.reportAt ?? 0) <= p.at) return `✓ ${going}`
  return glanceOf(card.answer)?.place === 'live' ? `✓ ${done}` : ''
}
export const glanceActsOf = (g: Glance, asked: string | undefined, isCode: boolean, hasTask: boolean, isOpen: boolean, full: JSX.Element | undefined, act: GlanceDo): GlanceActs => {
  const isPush = hasTask && (Boolean(asked) || (isPushable(g.place) && (isCode || ['staging', 'pr', 'branch'].includes(g.place))))
  const label = asked || (g.changes.length > 1 ? 'Push all' : 'Push it')
  return {
    // (each page it names opens, in its order)
    ...(g.target ? { onTry: (surface: string) => (g.targets?.length ? g.targets : [g.target]).forEach(target => act.open(target, surface)) } : {}),
    ...(isPush ? { push: act.pushed ? { label: act.pushed, onPress: () => act.track?.(), pressed: true } : { label, onPress: () => act.push(label) } } : {}),
    onAsk: act.ask,
    ...(act.askLabel ? { askLabel: act.askLabel } : {}),
    ...(act.talk ? { onTalk: act.talk } : {}),
    ...(act.done ? { onDone: act.done } : {}),
    onOpen: act.open,
    ...(full ? { fold: { isOpen, onPress: act.fold, full } } : {}),
  }
}
