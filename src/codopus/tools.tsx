// The mod's own tools: update, recall, todo, ask and note

// What recall gives: at most this many lines, and this many from any one file
const RECALL_LINES = 40
const RECALL_PER_FILE = 6
const recallRank = (file: string) =>
  file.startsWith('progress/') ? (file.endsWith('.json') ? -2 : 3)
  : file.startsWith('streams/') ? (/\.log(?:\.\d+)?\.md$/.test(file) ? 1 : 0)
  : file.startsWith('reports/') ? 2
  : file.startsWith('words/') || file.startsWith('asks/') ? 3
  : file.startsWith('work/') ? 5
  : file.startsWith('notes/') ? 6
  : 4

// The files recall searches for one area or topic, as paths inside the memory folder (a folder's ends with /); none when nothing
// is named so
const recallWithin = async ($: EngineInterface, named: string) => {
  const key = slug(await topicNamed($, named))
  const topic = (await readIndex($)).find(one => slug(one.name) === key)
  const areas = (await readAreas($)).filter(one => one.id === key || slug(one.name) === key || one.topics?.some(name => slug(name) === key))
  const topics = [...new Set([...(topic ? [topic.name] : []), ...areas.flatMap(one => one.topics ?? [])].map(slug))]
  const reports = new Set<string>()
  for (const area of areas) for (const entry of await readEntries($, area.id)) if (entry.report) reports.add(entry.report)
  return [...topics.flatMap(one => [`streams/${one}.md:`, `streams/${one}.log.`]), ...areas.flatMap(one => [`progress/areas/${one.id}.said.md:`, `progress/areas/${one.id}.json:`]), ...[...reports].map(id => `reports/${id}/`)]
}
// The entries of Progress that match, as lines of their area's file: first of all that recall gives
const progressLines = async ($: EngineInterface, within: string[] | undefined, holds: (line: string) => boolean) => {
  const lines: string[] = []
  for (const area of await readAreas($)) {
    const file = `${dir}/progress/areas/${area.id}.json`
    if (within && !within.includes(`progress/areas/${area.id}.json:`)) continue
    for (const [n, e] of (await readEntries($, area.id)).entries()) {
      const line = `${file}:${n + 1}:${area.name} · ${e.at.slice(0, 10)} ${e.title}${e.outcome ? `: ${e.outcome}` : ''}${e.kind === 'aside' ? ` (set aside: ${e.reason})` : ''}${e.report ? ` · reports/${e.report}/report.md` : ''}`
      if (holds(line)) lines.push(line)
    }
  }
  return lines
}

const toolHooks = (on: On) => {

  on('tool.call', { tool: 'mcp__codopus__update' }, async ($, e) => {
    const input = e as unknown as { name?: string; repo?: string; state?: string; summary?: string; brief?: string; add?: string }
    if (!input.name?.trim()) return { result: 'A topic needs a name.' }
    // (a topic the tidy renamed is found by its old name)
    const name = await topicNamed($, input.name.trim())
    // A test's or a scratch folder's topic is kept out of the index every chat is given
    const known = (await readIndex($)).find(one => slug(one.name) === slug(name))
    if (isScratchTopic(input.repo?.trim() || known?.repo || '')) return { result: named(`Not recorded: ${input.repo?.trim() || known?.repo} is a test or scratch folder, not {name}'s own work.`) }
    const brief = input.brief?.trim() ?? ''
    const added = input.add?.trim() ?? ''
    const isLong = withoutLatest(brief).length > PAGE_CHARS
    const saved = await saveStream($, name, { repo: input.repo, state: input.state?.slice(0, 60), summary: input.summary })
    // The subject a piece of work recorded names the subject of its report
    if (e.agentId !== undefined) await change($, e.agentId, one => ({ ...one, subject: saved.name }))
    const page = pageOf(saved.name)
    if (added) {
      const card = e.agentId === undefined ? undefined : (await read($, todos)).find(one => one.id === e.agentId)
      await addHistory($, saved.name, historyEntry(await $.clock.now(), card ? titleOf(card) : 'The chat', added))
    }
    if (brief && !isLong) await writePage($, saved.name, hideKeys(brief))
    // A page grown past its limit by hand is made short in the background, the whole of it kept in the history
    // and one the task did not rewrite is brought up to date with what it added
    void shortenPage($, saved.name, brief && !isLong ? '' : added).catch(err => log($, `page of ${saved.name} not made short: ${String(err)}`))
    const said = [
      added ? `History: ${historyOf(saved.name)} (added to)` : '',
      `Page: ${page}${brief && !isLong ? ' (rewritten)' : ''}`,
      isLong ? `Page not rewritten: \`brief\` was ${brief.length} characters, over the ${PAGE_CHARS} a page holds. Keep it to what a fresh task needs first and put the detail in \`add\`.` : '',
    ].filter(Boolean)
    return { result: `- ${[saved.name, saved.repo, saved.session, saved.state, saved.summary].join(' | ')}\n${said.join('\n')}` }
  })

  on('tool.call', { tool: 'mcp__codopus__recall' }, async ($, e) => {
    const input = e as unknown as { query?: string; area?: string }
    const query = input.query?.trim() ?? ''
    if (!query) return { result: 'Nothing to search for.' }
    // Within one area or topic: its topic's page and histories, its entries' results and what the person said of it
    const within = input.area?.trim() ? await recallWithin($, input.area.trim()) : undefined
    if (within && !within.length) return { result: `No area or topic is named "${input.area}". The areas: ${(await readAreas($)).map(one => one.name).join(', ') || 'none yet'}.` }
    const isWithin = (line: string) => !within || within.some(one => line.startsWith(`${dir}/${one}`))
    // (the folder with its slash, so a memory folder that is a link to where it moved is searched too: the Mac's grep does not
    // go into a link it is given bare)
    const grep = async (phrase: string) => (await runOn($, ['grep', '-rniF', '--include=*.md', '-e', phrase, `${dir}/`])).stdout.split('\n').map(line => (line.startsWith(`${dir}//`) ? `${dir}${line.slice(dir.length + 1)}` : line)).filter(line => line && isWithin(line))
    // The phrase as given; when nothing holds it whole, the lines that hold each of its words in any order, by their stems
    const words = recallStems(query)
    const said = (line: string) => line.slice(line.indexOf(':', dir.length + 1))
    let found = [...(await progressLines($, within, line => said(line).toLowerCase().includes(query.toLowerCase()))), ...(await grep(query))]
    const isLoose = !found.length && (words.length > 1 || words[0] !== query.toLowerCase())
    if (isLoose) {
      const longest = [...words].sort((a, b) => b.length - a.length)[0] ?? query
      found = [...(await progressLines($, within, line => holdsStems(said(line), words))), ...(await grep(longest)).filter(line => holdsStems(said(line), words))]
    }
    // A topic page's Latest block, the state as Codopus keeps it, comes before the rest of the page
    const latest = new Map<string, number>()
    for (const file of new Set(found.map(line => line.slice(dir.length + 1, line.indexOf(':', dir.length + 1))).filter(file => /^streams\/[^/]+\.md$/.test(file) && !file.includes('.log.')))) {
      const page = await readOr($, `${dir}/${file}`)
      const block = latestIn(page)
      if (block) latest.set(file, page.slice(0, page.indexOf(block) + block.length).split('\n').length)
    }
    const rank = (file: string, line: string) => ((latest.get(file) ?? 0) >= Number(line.slice(file.length + 1).split(':')[0]) ? -1 : recallRank(file))
    // A result the person put away is still found, marked, so it is answered from only when they name it
    const archived = new Set((await reportsLooked($).then(() => loadReports($)).catch(() => [] as Report[])).filter(one => one.archived).map(one => one.id))
    const seen = new Set<string>()
    const perFile = new Map<string, number>()
    const lines = found
      .map(line => line.replace(`${dir}/`, ''))
      .map(line => ({ line, file: line.slice(0, line.indexOf(':')) }))
      // Topic pages first, then their histories, the results newest first, the chats' words, the rest; what a chat's helpers and
      // tools brought and the notes come last, so they never crowd out the rest
      .sort((a, b) => rank(a.file, a.line) - rank(b.file, b.line) || (a.file.startsWith('reports/') && b.file.startsWith('reports/') ? b.file.localeCompare(a.file) : 0))
      // The same line in several files (a result handed in again, a message quoted back) is given once, from where it ranks first;
      // and no file gives more than RECALL_PER_FILE lines, so one long file never fills the answer
      .filter(({ line, file }) => {
        const said = flat(line.slice(line.indexOf(':', file.length + 1) + 1))
        if (seen.has(said)) return false
        seen.add(said)
        perFile.set(file, (perFile.get(file) ?? 0) + 1)
        return (perFile.get(file) ?? 0) <= RECALL_PER_FILE
      })
      .map(({ line, file }) => (archived.has(file.match(/^reports\/([^/]+)\//)?.[1] ?? '') ? `[archived] ${line}` : line).slice(0, 240))
    if (!lines.length) return { result: `Nothing in ${dir}${within ? ` about ${input.area}` : ''} mentions "${query}"${words.length > 1 ? ', nor holds all its words on one line' : ''}.` }
    const more = lines.length > RECALL_LINES ? `\n(${lines.length - RECALL_LINES} more lines; narrow the phrase)` : ''
    const loose = isLoose ? `No line holds "${query}" as written; these hold each of its words.\n` : ''
    return { result: `${loose}Files are under ${dir}.\n${lines.slice(0, RECALL_LINES).join('\n')}${more}` }
  })

  // The work lists what it sets out to do under its to-do, ticks it, rewords it or marks it dropped. A helper's list is its own,
  // on its own row: never added to the list of the task that started it, whose count is of its own to-dos
  on('tool.call', { tool: 'mcp__codopus__todo' }, async ($, e) => {
    const input = e as unknown as { item?: string; state?: string; was?: string }
    const text = oneLine(input.item ?? '').slice(0, 200)
    if (!text) return { result: 'A to-do needs its words.' }
    if (e.agentId === undefined) return { result: "Only a background task has to-dos." }
    const state: Item['state'] | undefined = input.state === 'done' || input.state === 'dropped' || input.state === 'open' || input.state === 'doing' ? input.state : undefined
    const old = slug(input.was?.trim() ? input.was : text)
    let items: Item[] = []
    await change($, e.agentId, one => {
      const isListed = one.items.some(item => slug(item.text) === old)
      const next: Item[] = isListed ? one.items.map(item => (slug(item.text) === old ? { text, state: state ?? item.state } : item)) : [...one.items, { text, state: state ?? 'open' }]
      // One thing is being done at a time: what was being done before waits again
      items = state === 'doing' ? next.map(item => (item.state === 'doing' && item.text !== text ? { ...item, state: 'open' as const } : item)) : next
      return { ...one, items }
    }, true)

    return { result: items.map(item => `${item.state === 'done' ? '[x]' : item.state === 'dropped' ? '[dropped]' : item.state === 'doing' ? '[doing]' : '[ ]'} ${item.text}`).join('\n') }
  })

  // Work that needs the person's hands now: its card stands out with the ask and its Copy, until they answer or the work clears it
  on('tool.call', { tool: 'mcp__codopus__ask' }, async ($, e) => {
    const input = e as unknown as { text?: unknown; details?: unknown; copy?: unknown; choices?: unknown; command?: unknown; cwd?: unknown; pictures?: unknown; release?: unknown; key?: unknown; from?: unknown; connector?: unknown; screen?: unknown; login?: unknown; fields?: unknown; form?: unknown; into?: unknown; part?: unknown }
    if (e.agentId === undefined) return { result: `Only a background task asks through the panel; the chat asks ${who()} in its reply.` }
    // A connector that is missing or needs signing in is the chat's to show, with the app's own Connect button, which only the
    // person's press uses: nothing goes on the card, and the task has the chat show it (a session can't send to itself, so the
    // task sends it, as a new task of its own is handed back)
    const connector = oneLine(typeof input.connector === 'string' ? input.connector : '').slice(0, 300)
    if (connector) {
      const cards = await read($, todos)
      const top = cards.find(one => one.id === topOf(cards, e.agentId ?? ''))
      await log($, `work ${e.agentId} needs the connector ${cut(connector, 60)}: handed to the chat to show its Connect button`)
      return { result: named(CONNECT_ASKED(named(CONNECT_FOR_CHAT(top ? titleOf(top) : 'in the background', e.agentId, connector)))) }
    }
    // The question is one line; what it is about goes with it, whole, so the person never answers an ask whose reason has not reached
    // them yet (a report reaches the chat only after the work ends). A question too long for one line is cut at a word on the card and
    // kept whole at the top of its details
    const asked = oneLine(typeof input.text === 'string' ? input.text : '')
    const text = asked.length > ASK_TEXT ? cut(asked, ASK_TEXT) : asked
    const given1 = aboutOf(input.details)
    const whole = [text === asked ? '' : asked, given1].filter(Boolean).join('\n\n')
    const details = whole.length > ASK_DETAILS ? cut(whole, ASK_DETAILS) : whole
    // An ask that points at an explanation it does not carry is not shown: the person would see it before that explanation reaches them
    // A question for a key is its key's box, with the question and where to get it, on the card at once: nothing to run or press first
    // (21 Nov: the Sentry key was asked for three times, and the person never saw a place to paste it)
    const keyName = typeof input.key === 'string' ? input.key.trim() : ''
    // One that sends the person to a website to do its steps there alone, its key's `from` too, is the task's to do on a screen of
    // its own, asking them only for their press there, whatever rules the task started with. Refused every time while its screen
    // runs, and once without one, so a task whose screen will not start still asks it; on a Mac only, where a task has a screen
    const cardsNow = isWindows || isLinux ? [] : await read($, todos)
    const serving = taskScreen(cardsNow, e.agentId ?? '') ?? ''
    // (one for Touch ID, a passkey or a captcha is about its screen while one serves, `screen` given or not: screen.ts, handsOnScreen)
    const isOnScreen = input.screen === true || input.screen === 'true' || (Boolean(serving) && Boolean(asked) && !input.login && !input.form && !input.release && !input.command && !keyName && handsOnScreen(`${asked}\n${given1}`))
    if (asked && !isWindows && !isLinux && !isOnScreen && !input.login && !input.form && !input.release && !input.command && (serving || !siteAsked.has(e.agentId ?? '')) && sendsToSite(`${asked}\n${given1}\n${typeof input.from === 'string' ? input.from : ''}`, asked)) {
      siteAsked.add(e.agentId ?? '')
      return { result: named(SITE_STEPS(runnerAt(pluginRoot($), 'screen'), runnerAt(pluginRoot($), 'secret'), serving)) }
    }
    // (texts.ts, stepsBack: one that hands the person steps on the task's own screen is turned back once for each kind; fetchBack:
    // one that asks them for a value the task can get itself, a key's box too, is turned back once for each key or value)
    // (knownBack: one that asks them for a detail or a sign-in their details already hold is turned back with it, once for each)
    // (signInOf: a sign-in asked with `login` is its boxes above the chat; handsSignIn: one asked as a step on the task's screen is
    // turned back once)
    // (before a sign-in is asked for, what their Chrome has saved is read again, the sites and names alone: bin/details)
    if (asked && (input.login || isOnScreen) && !isWindows && !isLinux) await runOn($, [`${pluginRoot($)}/bin/details`, 'saved'], { timeoutMs: 20_000 }).catch(() => undefined)
    const held = await readOr($, `${dir}/${DETAILS_STATE}`)
    // (formOf: details the task never reads, asked with `form`, are a form above the chat that fills the page on its screen;
    // which of them are saved already is asked of the store by name alone)
    const formSaved: string[] = []
    if (asked && input.form && !isWindows && !isLinux) for (const key of formKeys(input)?.keys ?? []) if ((await runOn($, [`${pluginRoot($)}/bin/keyring`, 'has', FORM_SERVICE, key], { timeoutMs: 10_000 }).catch(() => undefined))?.exitCode === 0) formSaved.push(key)
    const sign = asked ? (signInOf(e.agentId, input, given1, held, keptWhere(), pluginRoot($)) ?? (isWindows || isLinux ? undefined : formOf(e.agentId, input, given1, keptWhere(), pluginRoot($), serving, formSaved))) : undefined
    if (typeof sign === 'string') return { result: named(sign) }
    const loose = await asksUnchecked($)
    const back = !sign && (knownBack(e.agentId, asked, input, held, runnerAt(pluginRoot($), 'details')) || (isOnScreen ? serving && ((!loose && (handsSignIn(e.agentId, asked) || handsForm(asked, given1))) || stepsBack(e.agentId, asked, given1)) : !loose && fetchBack(e.agentId, asked, given1, input, serving, runnerAt(pluginRoot($), 'screen'))))
    if (back) return { result: named(back) }
    // (texts.ts, ownStepsBack: one that hands the person steps in an app or a terminal is the task's to do on its own screen, and
    // ownCommandBack: a command for them to run is the task's to run, in its shell or in Terminal there; each turned back once)
    if (asked && !isWindows && !isLinux && !isRunFromAfar && !isOnScreen && !loose && !input.login && !input.form && !input.release && !keyName) {
      const screenAt = runnerAt(pluginRoot($), 'screen')
      const command = typeof input.command === 'string' ? input.command : ''
      const own = command.trim() ? !askCommandBack(oneLine(command).slice(0, 1000)) && ownCommandBack(e.agentId, command, screenAt, serving, runnerAt(pluginRoot($), 'admin')) : ownStepsBack(e.agentId, asked, given1, choicesOf(input.choices, LEAVES_OPEN), screenAt, serving)
      if (own) return { result: named(own) }
    }
    // (screen.ts, pageBack: one about its own screen waits until the page there is where the person's hands are needed)
    const page = !back && isOnScreen && serving && !loose ? await runOn($, [`${pluginRoot($)}/bin/screen`, serving, 'js', PAGE_JS], { timeoutMs: 15_000 }).catch(() => undefined) : undefined
    const off = page?.exitCode === 0 ? pageBack(page.stdout, asked, given1, held, pluginRoot($), serving) : ''
    if (off) return { result: named(off) }
    if ((keyName || sign) && asked) {
      if (!sign && !isKeyName(keyName)) return { result: KEY_NAME_BAD }
      const from = (typeof input.from === 'string' ? input.from : '').replace(/\r\n?/g, '\n').trim()
      if (!sign && !from) return { result: named(KEY_FROM_LACKS) }
      const saved = sign ? [] : (await refreshKeys($).catch(() => keys)).entries.filter(one => one.store === 'codopus' && one.isPresent)
      const same = saved.find(one => one.name === keyName)
      const like = same ? undefined : saved.find(one => sameKey(one.name, keyName))
      const name = sign?.name ?? keyName
      const about = sign ? sign.details : cut(keyAskDetails([text === asked ? '' : asked, given1].filter(Boolean).join('\n\n'), from, keyName, same, like), ASK_DETAILS)
      const keyAt = await nowOf($)
      // A form comes with a picture of the task's screen as it stands, its first field outlined
      const form = sign && "form" in sign && typeof sign.form === "string" ? { ...sign, form: sign.form } : undefined
      const formSeen = form && serving ? await screenPicture($, serving, `${e.agentId ?? 'task'}-${keyAt}`, await partBox($, serving, form.fields[0]?.into ?? '')) : ''
      // (beside the task's other questions for keys: the same key asked again takes the place of its earlier question)
      await change($, e.agentId, one => withKeyAsks(one, [...keyAsksOf(one).filter(other => other.name !== name), { name, text, details: about, from: e.agentId ?? '', at: keyAt, ...(sign ? { site: sign.site, fields: sign.fields } : {}), ...(form ? { form: form.form, screen: serving, ...(formSeen ? { pictures: [formSeen] } : {}) } : {}) }]))
      const cards = await read($, todos)
      const card = cards.find(one => one.id === topOf(cards, e.agentId ?? ''))
      await lookBoxes($).catch(err => log($, `boxes not looked at: ${String(err)}`))
      // (a sign-in's boxes open above the chat by themselves, unless the box there is in use)
      if (sign && card && !barOpen && barIds.has('desktop')) openBar($, { kind: 'key', id: ownBoxId(card.id, keyAt) }, 'desktop')
      if (card) await askAloud($, card, text).catch(err => log($, `ask not told: ${String(err)}`))
      await log($, `key ${name} asked for with its box on ${card?.id ?? e.agentId}`)
      return { result: named(sign ? sign.shown : KEY_ASK_SHOWN(pluginRoot($), keyName, Boolean(same), like?.name)) }
    }
    if (!given1 && POINTS_AWAY.test(asked)) return { result: named(POINTS_BACK) }
    const given0 = oneLine(typeof input.command === 'string' ? input.command : '').slice(0, 1000)
    const pressBack = askCommandBack(given0)
    if (pressBack) return { result: named(pressBack) }
    // (a folder as Windows writes it, C:\x, is kept with forward slashes, which every shell there takes)
    const givenCwd = typeof input.cwd === 'string' ? slashed(input.cwd.trim()) : ''
    const hasFolder = isAbsPath(givenCwd)
    // A command is given whole, runnable as it is wherever the person types it: it starts in its folder, and one that starts with a
    // path relative to a folder never named is refused, since the person types it somewhere else
    if (given0 && !hasFolder && /^(?:\.{1,2}\/|[\w-][\w.-]*\/)/.test(given0)) {
      return { result: 'Not shown: the command starts with a relative path. Give `cwd`, the full path of the folder it runs in, or a full path.' }
    }
    const command = given0 && hasFolder && !/^cd\s/.test(given0) ? `cd ${zshQuoted(givenCwd)} && ${given0}` : given0
    // Copy is for text pasted elsewhere: a sentence of instructions, or the ask's own words, gets none
    const given = (typeof input.copy === 'string' ? input.copy : '').trim().slice(0, 4000)
    const isProse = given.split(/\s+/).length > 8 && /[a-z]{3,} [a-z]{3,} [a-z]{3,}/i.test(given) && !/[\/=_$`@]|https?:/.test(given)
    const copy = command || (isProse || flat(text).includes(flat(given)) ? '' : given)
    const folder = hasFolder ? givenCwd : cwd
    // Every button is an answer that reaches the task: a choice that would only leave the question open is left out, as not
    // pressing does that
    // A question about its own screen (a sign-in there) gets the one press that opens the person's window onto it, while it serves
    // one, and no buttons: their hand back from that window is the answer (7 Dec, the person: "instead of asking me, "Am I signed
    // in?", it should show the "View Screen" button … as soon as I sign in and hand back, it should already know")
    const screenName = isOnScreen ? serving : undefined
    const choices = screenName ? [] : choicesOf(input.choices, LEAVES_OPEN)
    // Pictures the ask is about, by full path; one that is not a picture file on this Mac is left out
    const givenPics = [...new Set((Array.isArray(input.pictures) ? input.pictures : []).filter((one): one is string => typeof one === 'string').map(one => slashed(one.trim())).filter(one => IMAGE.test(one)))].slice(0, 8)
    const pictures: string[] = []
    for (const path of givenPics) if (isAbsPath(path) && (await $.fs.stat(path).catch(() => undefined))?.kind === 'file') pictures.push(path)
    const lostPics = givenPics.length - pictures.length
    // One about its own screen comes with a picture of that screen as it stands now, taken as it asks
    // (with `part`, the one part they are to press or fill outlined in red)
    const seen = screenName && text ? await screenPicture($, screenName, `${e.agentId ?? 'task'}-${await nowOf($)}`, await partBox($, screenName, typeof input.part === 'string' ? oneLine(input.part).slice(0, 200) : '')) : ''
    if (seen) pictures.unshift(seen)
    const at = await nowOf($)
    const before = await read($, todos)
    const was = before.find(one => one.id === topOf(before, e.agentId ?? ''))?.ask
    // One that does not stand alone is not shown (texts.ts, thinAsk)
    const own = before.find(one => one.id === topOf(before, e.agentId ?? ''))
    const parked = own && !own.chat ? own.admins?.find(gate => gateParked.has(gate.id) && gate.talk?.at(-1)?.by === 'you') : undefined
    const refused = own ? asksOf(own).findLast(ask => ask.refused && ask.replied) : undefined
    const lacks = text && !isOnScreen && (choices.length || !(parked || refused)) && !(await asksUnchecked($)) ? thinAsk(given1, choices) : ''
    if (lacks) {
      return { result: named(ASK_THIN(lacks, choices.length > 0, false)) }
    }
    // A question with buttons is one picture, made once, when the person wants it and the task gave none: the question said again
    // keeps the picture it had. One that can't be made leaves the question as text
    const isSameAsk = Boolean(was && was.text === text && JSON.stringify(was.choices ?? []) === JSON.stringify(choices))
    const wantsPicture = Boolean(text && choices.length) && (await wantsQuestionPictures($).catch(() => false))
    let drawn = ''
    if (wantsPicture && !pictures.length) {
      if (isSameAsk && was?.pictures?.length) pictures.push(...was.pictures)
      else {
        const top = before.find(one => one.id === topOf(before, e.agentId ?? ''))
        drawn = await questionPicture($, top?.id ?? e.agentId, top ? titleOf(top) : 'Background task', asked, given1, choices, at)
        if (drawn) pictures.push(drawn)
      }
    }
    // A go-ahead for a release: the worktree a press on its first choice allows one release run for (gate.tsx, allowRelease).
    // Only a task's own question with buttons, for a folder that is there
    // An answer to the person's words on a permission of its card, given with no buttons: shown inside that permission, under their
    // words, never as a question of its own, so Allow and Don't allow stay where they were (gate.tsx, wordsOnGate)
    if (own && text && !choices.length && (parked || refused)) {
      const answer = { by: 'task' as const, text: cut([asked, given1].filter(Boolean).join('\n\n'), ASK_DETAILS) }
      if (parked) await setGates($, own.id, list => list.map(gate => (gate.id === parked.id ? { ...gate, talk: [...(gate.talk ?? []), answer].slice(-PERMIT_TALK_KEPT) } : gate)))
      else if (refused) await changeTodos($, list => list.map(one => (one.id === own.id ? mapAsk(one, refused, ask => ({ ...ask, talk: [...(ask.talk ?? []), answer].slice(-PERMIT_TALK_KEPT), replied: undefined })) : one)))
      // The block is back with its buttons, so the grey line of what the person wrote goes: the block shows their words
      sentReplies.delete(own.id)
      redraw($)
      await askAloud($, own, text).catch(err => log($, `answer not told: ${String(err)}`))
      return { result: `Shown inside the permission on your card. ${who(true)}'s press of Allow or Don't allow comes to you as a message: don't run it again before then. With nothing else to do, end your step.` }
    }
    const releaseGiven = typeof input.release === 'string' ? slashed(input.release.trim()) : ''
    const release = isAbsPath(releaseGiven) && choices.length && !before.find(one => one.id === e.agentId)?.parentId && (await $.fs.stat(releaseGiven).catch(() => undefined))?.kind === 'dir' ? releaseGiven : ''
    // A go-ahead its person already pressed on its result (gate.tsx, pushPressed): answered by that press, with nothing on its card
    const pushTop = release ? topOf(before, e.agentId ?? '') : ''
    if (pushTop && (await pushedFor($, pushTop)) && (await allowRelease($, pushTop, release))) return (pushPressed.delete(pushTop), { result: named(PUSH_ANSWERED(before.find(one => one.id === pushTop)?.pushed?.label ?? choices[0] ?? '', release)) })
    // One thing at a time, never in place of one the person may be answering: asked while its own is open, it waits under it as next
    // (keepAsks; 9 Dec: "it just asked a completely new question immediately"). Empty text takes back its own, said on the card.
    // Permissions and key boxes stay until answered (2 Dec: a box taken off seven seconds after asking)
    const asker = e.agentId
    await colourBuild($, false).catch(() => undefined)
    const comesFrom = saidLast(topOf(before, asker ?? ''))
    const isOwnAsk = (one: Todo, ask: Ask) => (ask.from ?? one.id) === asker && !ask.refused && !ask.rule
    let cleared: Ask[] = []
    let queuedUnder = ''
    await change($, asker, (one, now) => {
      const next = (one.asksNext ?? []).filter(ask => !isOwnAsk(one, ask))
      const back = asksOf(one).findLast(ask => isOwnAsk(one, ask) && !ask.isResult && !ask.replied)
      if (!text) return ((cleared = asksOf(one).filter(ask => isOwnAsk(one, ask))), { ...withAsks(one, asksOf(one).filter(ask => !isOwnAsk(one, ask))), asksNext: next.length ? next : undefined, ...(back ? { takenBack: { text: back.text, at: now } } : {}) })
      const asked = { text, ...(comesFrom ? { asked: comesFrom } : {}), ...(release ? { release } : {}), ...(details ? { details } : {}), ...(copy ? { copy } : {}), ...(command ? { isCommand: true, cwd: folder } : {}), ...(choices.length ? { choices } : {}), from: asker, ...(pictures.length ? { pictures } : {}), ...(screenName ? { screen: true } : {}), at }
      if (back && back.text !== text) return ((queuedUnder = back.text), { ...one, asksNext: [...(one.asksNext ?? []).filter(ask => !(isOwnAsk(one, ask) && ask.text === text)), asked] })
      const kept = asksOf(one).filter(ask => !ask.isResult && !isOwnAsk(one, ask))
      return withAsks(one, [...kept, asked])
    })
    const list = await read($, todos)
    const card = list.find(one => one.id === topOf(list, asker))
    if (!text) {
      if (card) for (const ask of cleared) await askGone($, card, undefined, ask)
      const stays = card ? [...asksOf(card).filter(ask => ask.from === asker && (ask.refused || ask.rule)), ...keyAsksOf(card).filter(ask => ask.from === asker)].length : 0
      return { result: `${cleared.length > 1 ? `Cleared: your card no longer has your ${cleared.length} questions.` : cleared.length || !stays ? 'Cleared: your card no longer has a question.' : 'Nothing cleared.'}${stays ? STAYS_ON_CARD(who()) : ''}` }
    }
    if (queuedUnder) return (redraw($), { result: named(ASK_QUEUED(queuedUnder, who())) })
    // The same ask said again is not told again
    if (card && was?.text !== text) await askAloud($, card, text).catch(err => log($, `ask not told: ${String(err)}`))
    // A fingerprint asked for opens the window at once
    const touch = card?.ask && screenName && was?.text !== text && asksTouch(`${text}\n${details}`)
    if (touch) void viewScreen($, card, true).catch(() => 0)
    // Its picture opens on the person's screen as the question comes, once
    if (wantsPicture && !isSameAsk && pictures[0]) await openQuestionPicture($, pictures[0])
    if (card) await askInChat($, card)
    // A command for the person opens in a terminal only on their press of the card's button: nothing opens by itself
    const leavesOpen = (Array.isArray(input.choices) ? input.choices : []).some(one => typeof one === 'string' && LEAVES_OPEN.test(plainWords(one)))
    const screen = screenName ? SCREEN_ASKED(who(), runnerAt(pluginRoot($), 'screen'), screenName, Boolean(touch)) : screenName === '' ? SCREEN_MISSING(runnerAt(pluginRoot($), 'screen')) : ''
    return { result: ASK_SHOWN({ who: who(), Who: who(true), mac: thisMac(), command, given0, copy, choices, details, isAfar: isRunFromAfar, isLinux, isWindows, isLong: text !== asked, isTooLong: whole.length > ASK_DETAILS, most: ASK_DETAILS, release, releaseGiven, leavesOpen, isScreen: Boolean(screenName), hadChoices: Array.isArray(input.choices) && input.choices.length > 0, drawn: Boolean(drawn), pictures: pictures.length, lost: lostPics, open: card ? asksOf(card).length : 1, screen }) }
  })

  // A task keeps a part of its result that is finished while it goes on with the rest (20 Nov: "allow subagents to have multiple
  // reports and then also to report without finishing a task"): a result of its own in the Results tab, and nothing in the chat,
  // which shows a task's result once, when it has finished (6 Dec, the person: "No need for early looks. It's just confusing").
  // Nothing on the card ends
  on('tool.call', { tool: 'mcp__codopus__report' }, async ($, e) => {
    const text = withShortRule(String((e as unknown as { message?: unknown }).message ?? '').trim())
    if (e.agentId === undefined) return { result: `Only a background task hands in a part of its result; the chat tells ${who()} in its reply.` }
    if (!text) return { result: 'A report needs its text, in `message`.' }
    const card = (await read($, todos)).find(one => one.id === e.agentId)
    if (!card || card.chat || isOff || !dir) return { result: `Not handed in: Codopus does not follow this task. Put it in your last report instead.` }
    if (card.parentId) return { result: named(PART_FROM_HELPER) }
    if (card.status !== 'working') return { result: 'Not handed in: your task has ended. Hand in your result with SubagentHandback.' }
    // A long part begins with its short result, as a report does: asked for again once
    if (!shortOf(text) && !longAsked.has(`${card.id}:part`)) {
      longAsked.add(`${card.id}:part`)
      return { result: named(NOT_HANDED_LONG(wordCountOf(text), true)) }
    }
    await saveReport($, card, text, true).catch(err => log($, `part of ${card.id}'s result not kept: ${String(err)}`))
    await log($, `part of ${card.id}'s result kept, out of the chat`)
    return { result: named(PART_TAKEN) }
  })

  on('tool.call', { tool: 'mcp__codopus__feedback' }, async ($, e) => ({ result: await feedbackShow($, e as never) })).catch(() => ({ result: FEEDBACK_EMPTY }))
  // The work writes its own log, on purpose, in plain words: what it starts and what it decides
  on('tool.call', { tool: 'mcp__codopus__note' }, async ($, e) => {
    const input = e as unknown as { text?: string; decision?: boolean; task?: string; questions?: unknown; choices?: unknown; details?: unknown }
    // What its result leaves open, given with its last note: kept for its delivered card, each a line, the newest list in place of the one before
    const asked = Array.isArray(input.questions) ? input.questions.map(one => oneLine(typeof one === 'string' ? one : '').slice(0, QUESTION_CHARS)).filter(Boolean).slice(0, QUESTIONS_KEPT) : undefined
    // (and the buttons that answer them, as an ask's are)
    const answers = choicesOf(input.choices, LEAVES_OPEN)
    const text = oneLine(input.text ?? '').slice(0, NOTE_CHARS)
    if (!text) return { result: 'A note needs its text.' }
    if (e.agentId === undefined) return { result: "Only a background task writes notes." }
    const about = cut(aboutOf(input.details), ASK_DETAILS)
    if (asked?.length) await colourBuild($, false).catch(() => undefined)
    const lacks = asked?.length && !(await asksUnchecked($)) ? thinAsk(about, resultChoices(asked, answers)) : ''
    if (lacks) {
      return { result: named(ASK_THIN(lacks, resultChoices(asked ?? [], answers).length > 0, true)) }
    }
    // (screen.ts, screenClaimBack: one that says an app shows on the task's own screen is read against what shows there)
    if (claimsScreen(text) && !isWindows && !isLinux) {
      const cardsNow = await read($, todos)
      const serving = taskScreen(cardsNow, e.agentId ?? '') ?? ''
      const seen = serving ? await runOn($, [`${pluginRoot($)}/bin/screen`, serving, 'windows', '--json'], { timeoutMs: 10_000 }).catch(() => undefined) : undefined
      const off = seen?.exitCode === 0 ? screenClaimBack(text, seen.stdout, runnerAt(pluginRoot($), 'screen'), serving) : ''
      if (off) return { result: named(off) }
    }
    const kind: Entry['kind'] = input.decision ? 'decision' : 'note'
    await change($, e.agentId, (one, at) => ({ ...one, entries: [...one.entries, { at, kind, text }].slice(-ENTRIES_KEPT), ...(asked && one.id === e.agentId ? { questions: asked.length ? asked : undefined, questionChoices: asked.length && answers.length ? answers : undefined, questionDetails: asked.length && about ? about : undefined } : {}) }))
    // A steer the work found to be a new task of its own goes back to the chat, which starts it. The work sends it itself, as a
    // message to the chat: it arrives as the work's and wakes the chat, where a prompt the mod submitted would show as the person's own.
    // A session cannot send to itself, so the mod cannot send it for the work
    const task = oneLine(input.task ?? '').slice(0, 400)
    if (!task) return { result: 'Noted.' }
    const list = await read($, todos)
    const card = list.find(one => one.id === topOf(list, e.agentId ?? ''))
    const words = [...(card?.entries ?? [])].reverse().find(entry => entry.kind === 'steer')?.text ?? ''
    said = words || task
    const handed = `${who(true)} sent the task "${card?.title || 'in the background'}" a message that is a new task of its own, which that task hasn't done. Start it as a background task: ${task}${words ? `\n${who(true)}'s words: “${words}”` : ''}`

    return { result: `Noted. Now send the chat this message, exactly, with SendMessage (ToolSearch loads it) to "main":\n${handed}\nThen go on with your own task; don't do the new one.` }
  })

}

