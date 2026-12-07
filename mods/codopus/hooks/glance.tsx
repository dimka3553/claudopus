// A result at a glance (6 Dec, the person: results "in a way where it's very clear for me whether it's good to push or not good to
// push"): what a task's short result says, read into its parts, so the chat's Result box and the result's page open with the answer
// (one bold sentence of what the person has now), where it is, the before and after, and Try it, Push it, Ask about it, with the
// rest folded under In full. A result whose short result has none of the labelled lines is drawn as it is. Pure: what needs the
// engine, the parts of src/codopus keep (results-tab.tsx, colours.tsx)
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
  // The pictures under `See it:`, and its words where there is nothing to see
  see: string[]
  seeSaid: string
  // `Try it:` as written, and what it opens: its first link, else its first full path
  tryIt: string
  target: string
  // `Where it is:` as written, and the place it names
  where: string
  place: Place
  notDone: string
  yourMove: string
  // The short result's labelled lines as written, and the text after its line of dashes
  labelled: string
  rest: string
}

export const GLANCE_LABELS = ['See it', 'Try it', 'Where it is', 'Not done', 'Your move'] as const
// A label line, as a task writes it or as the chat passes it on: plain, bold, or as a list item
const LABEL = /^\s*(?:[-*]\s+)?(?:\*\*|__)?(See it|Try it|Where it is|Not done|Your move)\s*:\s*(?:\*\*|__)?\s*(.*)$/i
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
const firstLink = (text: string) => LINK.exec(text)?.[0]?.replace(/[.:,;!?)]+$/, '') ?? ''

// The parts of a short result, or nothing for one with fewer than two of the labelled lines (an answer, an older result)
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
  if (parts.size < 2) return undefined
  const part = (name: string) => (parts.get(name) ?? []).join('\n').trim()
  const head = short.slice(0, first)
  const files = head.map(line => PATH_ALONE.exec(line)?.[1] ?? '').filter(Boolean)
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
  const see = seeLines.map(firstPath).filter(path => PICTURE.test(path))
  const seeSaid = seeLines
    .filter(line => !PATH_ALONE.test(line))
    .join(' ')
    .replace(PATH, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const tryIt = part('Try it')
  const where = part('Where it is')
  return {
    lead,
    changes,
    files,
    see,
    seeSaid,
    tryIt,
    target: firstLink(tryIt) || firstPath(tryIt),
    where,
    place: placeOf(where),
    notDone: part('Not done'),
    yourMove: part('Your move'),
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
// What In full holds where the whole result is not drawn under it (the chat): the labelled lines but the place, then the rest
export const glanceRest = (g: Glance, rest = g.rest) =>
  [g.seeSaid && !g.see.length ? `See it: ${g.seeSaid}` : '', g.tryIt && g.target ? `Try it: ${g.tryIt}` : '', isNothing(g.notDone) ? '' : `Not done: ${g.notDone}`, isNothing(g.yourMove) ? '' : `Your move: ${g.yourMove}`, rest].filter(Boolean).join('\n\n')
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
export type GlancePic = { bands: string[]; alt: string } | undefined
// `onOpen`: a file or picture it names, opened; `fold`: In full, open or not, and its press, with what it holds
export type GlanceActs = { onTry?: (surface: string) => void; push?: { label: string; onPress: () => void }; onAsk: (surface: string) => void; onOpen: (path: string, surface: string) => void; fold?: { isOpen: boolean; onPress: () => void; full: JSX.Element } }
// The top of a result: what it says first, where it is, its picture as wide as its place, the three presses, and In full folded
export const glanceDrawn = (ui: Ui, key: string, g: Glance, pic: GlancePic, acts: GlanceActs, gen: string, mac: string) => {
  const { Box, Button, Markdown, Text } = ui
  const many = g.changes.length > 1
  const leadLines = g.lead.split('\n')
  const listAt = leadLines.findIndex(line => /^\s*[-*]\s+\S/.test(line))
  const leadHead = (listAt > 0 ? leadLines.slice(0, listAt) : leadLines).join('\n').trim()
  const leadList = listAt > 0 ? leadLines.slice(listAt).join('\n').trim() : ''
  // whether the changes went to more than one place, each then with its own
  const isSpread = new Set(g.changes.map(one => `${one.place || g.place}|${placeDetail(one.where || g.where, one.place || g.place)}`)).size > 1
  const hasSvg = 'Svg' in ui
  return (
    <Box key={`glance-${key}`} flexDirection="column" gap={1} width="100%">
      {many ? <Text key="glance-count" bold size="heading" wrap="wrap">{`${g.changes.length} changes`}</Text> : null}
      {g.lead ? many ? <Markdown key="glance-lead" text={g.lead} /> : <Text key="glance-lead" bold size="heading" wrap="wrap">{plain(leadHead)}</Text> : null}
      {/* a list under the answer, as findings or notes, is drawn as a list, not in bold */}
      {!many && leadList ? <Markdown key="glance-lead-list" text={leadList} /> : null}
      {many ? (
        <Box key="glance-changes" flexDirection="column" gap={1}>
          {g.changes.map((one, n) => (
            <Box key={`glance-change-${n}`} flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={2}>
              <Text wrap="wrap">{plain(one.text)}</Text>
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
      {/* With nothing for Try it to open, what it says stands in its place, and no button that does nothing */}
      {!acts.onTry && !isNothing(g.tryIt) ? (
        <Text key="glance-try-words" dimColor wrap="wrap">{`Try it: ${plain(g.tryIt)}`}</Text>
      ) : null}
      <Box key="glance-acts" flexDirection="row" flexWrap="wrap" gap={1}>
        {acts.onTry ? <Button key={`glance-try-${gen}`} label="Try it" onPress={press => acts.onTry?.(press.surface)} /> : null}
        {acts.push ? <Button key={`glance-push-${gen}`} label={acts.push.label} onPress={() => acts.push?.onPress()} /> : null}
        <Button key={`glance-ask-${gen}`} label="Ask about it" onPress={press => acts.onAsk(press.surface)} />
      </Box>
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
// while what it made is not live yet, or while its task asks for that go-ahead, where it has a task to push it
export type GlanceDo = { open: (target: string, surface: string) => void; push: () => void; ask: (surface: string) => void; fold: () => void }
export const glanceActsOf = (g: Glance, asked: string | undefined, isCode: boolean, hasTask: boolean, isOpen: boolean, full: JSX.Element | undefined, act: GlanceDo): GlanceActs => {
  const isPush = hasTask && (Boolean(asked) || (isPushable(g.place) && (isCode || ['staging', 'pr', 'branch'].includes(g.place))))
  return {
    ...(g.target ? { onTry: (surface: string) => act.open(g.target, surface) } : {}),
    ...(isPush ? { push: { label: asked || (g.changes.length > 1 ? 'Push all' : 'Push it'), onPress: act.push } } : {}),
    onAsk: act.ask,
    onOpen: act.open,
    ...(full ? { fold: { isOpen, onPress: act.fold, full } } : {}),
  }
}
