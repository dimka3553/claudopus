// Results: what each finished piece of work reported, kept for good with copies of the pictures it named

// ---- Reports: what each finished piece of work reported, kept for good with copies of the pictures it named ----
// One folder each under ~/.claude/codopus/reports: report.md, the text as the work wrote it and never rewritten; meta.json; the
// copies. A later look at the same subject is a new report beside the older one

// How many subjects the panel lists before "more", and at most after it; how many reports the chat is told of with each message
const REPORTS_TOLD = 8
// What a report may name that is copied in beside it: pictures and pages, never data
const PICTURE = /\.(png|jpe?g|gif|webp|svg|pdf|html?)$/i
// A folder a report names is copied, its pictures alone, only from where files are temporary: on Windows the engine's own (/tmp
// taken on the drive, C:/tmp/claude-0/...) and the person's own temporary folder (%TEMP%, C:/Users/x/AppData/Local/Temp)
const TEMP = /^\/(private\/)?(tmp|var\/folders)\/|^[A-Za-z]:\/(?:tmp|Users\/[^/]+\/AppData\/Local\/Temp)\//i
// The most copies one report keeps, and how much of its text one drawing shows
const COPIES_KEPT = 40
const REPORT_CHARS = 40_000
// A shorter answer with no picture is a confirmation, not a report worth coming back to
const REPORT_LEAST = 500
// How much of the person's message a result keeps with it
const ASKED_KEPT = 4000
// The panel draws a picture as a small copy inside an Svg, one at a time: one drawing holds 100,000 characters
const THUMB_BYTES = 36_000
const THUMB_SIZES = ['640', '480', '360']
const RASTER = /\.(png|jpe?g|gif|webp)$/i
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const reports = atom({ plugin: 'codopus', key: 'reports' } as const, [], { shape: 'reports-1' })
// The text of each report open in a pane, as read when it opened: a report is never rewritten. The newest TEXTS_HELD are kept
const reportText = new Map<string, string>()
// The folder this session started in
let cwd = ''
// A report the person's last message named: the work it starts was started from that report
let fromReport = ''

const reportsDir = () => `${dir}/reports`
const reportPath = (r: Report) => `${reportsDir()}/${r.id}`
const two = (n: number) => String(n).padStart(2, '0')
// When a report was written, as a person writes it: "11 Nov, 14:20", with the year when it is not this one
const dated = (at: number, now: number) => {
  const d = new Date(at)
  const year = d.getFullYear() === new Date(now).getFullYear() ? '' : ` ${d.getFullYear()}`
  return `${d.getDate()} ${MONTHS[d.getMonth()]}${year}, ${two(d.getHours())}:${two(d.getMinutes())}`
}
// How old it is, in the largest unit that fits
const ago = (at: number, now: number) => {
  const minutes = Math.floor(Math.max(0, now - at) / 60_000)
  const [hours, days] = [Math.floor(minutes / 60), Math.floor(minutes / 1440)]
  return minutes < 1 ? 'just now' : minutes < 60 ? `${minutes}m ago` : hours < 24 ? `${hours}h ago` : days < 60 ? `${days}d ago` : `${Math.floor(days / 30)} months ago`
}
// The questions a result kept from before still lists: a task asks before it finishes now, so they are shown with the result as
// plain text, with nothing to press
const waitsOf = (r: Report): { text: string }[] => r.waiting ?? (r.question ? [{ text: r.question }] : [])

// What each open result found, read from its text as it is drawn (tabs.tsx): the list keeps the finding its meta.json holds
const gists = new Map<string, string>()
// Puts `key` in a Map as its newest and drops its oldest past `most`: what was dropped is read again when next needed
const heldIn = <K, V>(map: Map<K, V>, key: K, value: V, most: number) => {
  map.delete(key)
  map.set(key, value)
  for (const old of map.keys()) {
    if (map.size <= most) break
    map.delete(old)
  }
  return value
}
const TEXTS_HELD = 5
// A file a report names is a path inside its own folder: never absolute, never one that climbs out with .., whoever wrote it (a
// report another Mac handed over included)
const isInside = (file: unknown): file is string =>
  typeof file === 'string' &&
  Boolean(file) &&
  !isAbsPath(file) &&
  !file.startsWith('~') &&
  !file.includes('\0') &&
  // (on Windows a backslash parts a path too, and a drive's letter begins one of its own)
  !(isWindows && (file.includes('\\') || /^[A-Za-z]:/.test(file))) &&
  file.split('/').every(part => part !== '..' && part !== '')
// Each result as last read, with its folder's time then: a look every 20 seconds read every meta.json again, 1744 of them on 27 Nov.
// Now a look that finds the time of reports/ and of reports/_changed.json where they were ends there: only the two are asked.
// When either moved, only a new folder, one whose time moved, or one a chat on this Mac changed (each change is named in
// _changed.json) is read, and the list is written only when one of those differs. Every one is read again once in ten times
// REPORTS_WHOLE (on battery REPORTS_WHOLE_BATTERY), for a change made by hand, and when the Results tab is drawn over a minute
// after the last such read; another Mac's come with a whole read (macs.tsx). A disk that gives no time for the folder cannot
// say what moved: there every look lists it, and every one is read again once in REPORTS_WHOLE
const reportsRead = new Map<string, { mtime: number; one: Report }>()
const REPORTS_WHOLE = 60_000
const REPORTS_WHOLE_BATTERY = 180_000
const REPORTS_STALE = 60_000
const CHANGED_KEPT = 100
let reportsWholeAt = -Infinity
let reportsPassAt = -Infinity
let reportsSeen = ''
let changedSeen = ''
// The list as this code last wrote it, never changed in place, and the mark written with each write of it: a mark that is not the
// one kept says the list kept is not this code's (a session begun again), and it is compared whole. Whatever needs the list takes
// it from here (ownReports), as each read of the whole list from the chat's state copies all of it; a drawing reads the mark alone
let reportsKept: Report[] | undefined
const ownReports = async ($: EngineInterface, lit?: unknown) => (reportsKept ? (lit || (await $.clock.now()), reportsKept) : (reportsKept = await read($, reports)))
let reportsMarked = 0
const reportsMark = atom({ plugin: 'codopus', key: 'reportsMark' } as const, 0, { shape: 'reports-mark-1' })
const changedPath = () => `${reportsDir()}/_changed.json`
// A result to read again at the next look, whatever its folder's time
const reportStale = (id: string) => {
  const was = reportsRead.get(id)
  if (was) was.mtime = NaN
}
// A result this chat changed: read again here, and named for the other chats
const reportChanged = async ($: EngineInterface, id: string) => {
  reportStale(id)
  reportsSeen = ''
  const was = parsedOr<{ at: number; id: string }[]>(await readOr($, changedPath()), [])
  await $.fs.write(changedPath(), JSON.stringify([...(Array.isArray(was) ? was : []).slice(-(CHANGED_KEPT - 1)), { at: await nowOf($), id }])).catch(() => undefined)
}
// How far back a result kept with no link has its link read from its text as the list is read
const LINK_READ_BACK = 3 * 86_400_000
const loadReports = async ($: EngineInterface, isWhole = false) => {
  const now = await nowOf($)
  const isFirst = !reportsRead.size
  const [folder, log] = await Promise.all([reportsDir(), changedPath()].map(path => $.fs.stat(path).catch(() => undefined)))
  const at = (folder as { mtimeMs?: number } | undefined)?.mtimeMs ?? 0
  const seen = `${at}:${(log as { mtimeMs?: number } | undefined)?.mtimeMs ?? 0}:${log?.size ?? 0}`
  let kept = reportsKept && (await read($, reportsMark)) === reportsMarked ? reportsKept : undefined
  const whole = isWhole || !kept || now < reportsWholeAt || now - reportsWholeAt >= (at ? 10 : 1) * (isOnBattery ? REPORTS_WHOLE_BATTERY : REPORTS_WHOLE)
  reportsPassAt = now
  if (kept && !whole && at && seen === reportsSeen) return kept
  reportsSeen = seen
  if (whole) {
    for (const one of reportsRead.values()) one.mtime = NaN
    reportsWholeAt = now
  }
  const changed = await readOr($, changedPath())
  if (changed !== changedSeen) {
    const list = parsedOr<{ id?: unknown }[]>(changed, [])
    for (const one of Array.isArray(list) ? list : []) if (typeof one?.id === 'string') reportStale(one.id)
    changedSeen = changed
  }
  const found: Report[] = []
  let isMoved = false
  for (const entry of await $.fs.list(reportsDir()).catch(() => [])) {
    if (entry.kind !== 'dir' || entry.name.startsWith('_')) continue
    const mtime = (entry as { mtimeMs?: number }).mtimeMs ?? 0
    const was = reportsRead.get(entry.name)
    if (was && was.mtime === mtime) {
      found.push(was.one)
      continue
    }
    try {
      const one = JSON.parse(await readOr($, `${reportsDir()}/${entry.name}/meta.json`)) as Report
      if (one.id !== entry.name || !one.title) continue
      const fresh = { ...one, subject: one.subject || one.title, gist: one.gist || '', files: Array.isArray(one.files) ? one.files.filter(isInside) : [] }
      // (a task's result kept before its link was, from the last few days, whose card may still be on the list: its link read now)
      if (fresh.link === undefined && fresh.agent && now - fresh.at < LINK_READ_BACK) fresh.link = mainLinkOf(await readOr($, `${reportsDir()}/${entry.name}/report.md`))
      // One read again and found as it was stays the one kept, so the list is written only when a result differs
      const shown = was && JSON.stringify(was.one) === JSON.stringify(fresh) ? was.one : fresh
      if (shown === fresh) isMoved = true
      reportsRead.set(entry.name, { mtime, one: shown })
      found.push(shown)
    } catch {
      // A folder without its meta.json is not a report yet
    }
  }
  // (a look that began before this one and ended after it has written since: its list is the one kept)
  kept = reportsKept === kept ? kept : undefined
  if (kept && !isMoved && found.length === kept.length) return kept
  found.sort((a, b) => b.at - a.at)
  // The first look of a load reads every result: the list is written only if it differs from the one kept
  const isWritten = (kept && !isFirst) || JSON.stringify(found) !== JSON.stringify(kept ?? (await read($, reports)))
  reportsKept = found
  if (isWritten) await update($, reports, () => found)
  // The mark moves with every write of the list, so a drawing that read only the mark is drawn again
  if (isWritten || !kept) await update($, reportsMark, () => (reportsMarked = Math.max(now, reportsMarked + 1)))
  return found
}
// The Results tab, drawn: every result is read again when the last such read is over a minute old, outside the drawing
let isReportsLook = false
const reportsLooked = async ($: EngineInterface) => {
  if (isReportsLook || (await nowOf($)) - reportsWholeAt < REPORTS_STALE) return
  isReportsLook = true
  await loadReports($, true).finally(() => (isReportsLook = false))
}

// A path as the mod keeps it: a Windows one with forward slashes, and Git's bash's /c/x as C:/x
const keptPath = (path: string) => {
  const one = slashed(path)
  return isWindows && /^\/[A-Za-z]\//.test(one) ? `${one[1]?.toUpperCase()}:${one.slice(2)}` : one
}
// Each path as the text has it (`written`), with the path it names as the mod keeps it
const pathsWritten = (text: string) => {
  const all = isWindows ? [PATH_LINE, DRIVE_LINE, PATH_TICKED, DRIVE_TICKED, PATH_SPACED, DRIVE_SPACED, PATH_PLAIN, DRIVE_PLAIN] : [PATH_LINE, PATH_TICKED, PATH_SPACED, PATH_PLAIN]
  const found = all.flatMap(re => [...text.matchAll(re)].map(one => ({ at: one.index + one[0].indexOf(one[1] ?? one[0]), written: (one[1] ?? one[0]).replace(/[.:!?]+$/, '').replace(/[\\/]$/, '') })))
  found.sort((a, b) => a.at - b.at || b.written.length - a.written.length)
  // (on Windows /Users/x inside C:/Users/x is the drive's path, found whole)
  const seen = new Set<string>()
  return found
    .filter(one => !(isWindows && /[A-Za-z]:$/.test(text.slice(Math.max(0, one.at - 2), one.at))))
    .filter(one => !seen.has(one.written) && (seen.add(one.written), true)).map(one => ({ written: one.written, path: keptPath(one.written) }))
}
const namedPaths = (text: string) => [...new Set(pathsWritten(text).map(one => one.path))]
// What a report found, in plain words: its first sentences that say something. A heading, a path, a line that only leads in to
// what follows ("Here is the sheet:", "The answer is back. As it came:") or repeats the title says nothing
const gistOf = (text: string, title = '') => {
  const lead = /^(here is|here are|here's|as it came)\b|\b(is|are) back\b[^.]{0,30}\.?$/i
  // Its sentences paragraph by paragraph; the finding is taken from the first paragraph that says something, so the list or
  // table after it is never glued on
  const paragraphs = text.split(/\n\s*\n/).map(part =>
    part
      .split('\n')
      .filter(line => !/^\s*(#|```|\|)/.test(line) && !/^\s*(?:\/|[A-Za-z]:[\\/])\S+$/.test(line.trim()) && !/^\s*(?:[-*]|\d+\.)\s/.test(line))
      .map(line => oneLine(line.replace(/[*_`>]/g, '')))
      .filter(line => line.length > 20 && slug(line) !== slug(title))
      .flatMap(line => line.split(/(?<=[.!?:])\s+(?=[A-Z0-9“"])/))
      // A short line that ends in a colon only leads in to what follows; a long one says something
      .filter(one => !(one.trim().endsWith(':') && one.trim().length < 40))
      .map(one => one.trim().replace(/:$/, '.'))
      .filter(one => one.length > 12 && !one.endsWith('?') && !lead.test(one) && !namedPaths(one).length && /[.!)”"]$/.test(one)),
  )
  let found = ''
  for (const one of paragraphs.find(part => part.length) ?? []) {
    if (found && found.length + one.length > 200) break
    found = found ? `${found} ${one}` : one
  }
  return found
}

// Copies the pictures and pages a report names into its folder: a file wherever it is, and from a temporary folder it names,
// that folder's pictures. Answers the copies by their path in the folder
const copyNamed = async ($: EngineInterface, text: string, into: string) => {
  const copies: string[] = []
  const copy = async (from: string, name: string) => {
    if (copies.length >= COPIES_KEPT || copies.includes(name)) return
    const to = `${into}/${name}`
    await runOn($, ['mkdir', '-p', to.slice(0, to.lastIndexOf('/'))])
    // A copy that shares the file's space until either changes, where the disk allows it (the Mac's), so the same picture in a task's
    // several results takes its room once; elsewhere a plain copy
    if ((await runOn($, ['cp', '-cp', from, to]).catch(() => ({ exitCode: 1 }))).exitCode === 0 || (await runOn($, ['cp', '-p', from, to])).exitCode === 0) copies.push(name)
  }
  for (const path of namedPaths(text)) {
    const stat = await $.fs.stat(path).catch(() => undefined)
    if (stat?.kind === 'file' && PICTURE.test(path)) await copy(path, fileName(path))
    else if (stat?.kind === 'dir' && TEMP.test(path) && path.includes('/scratchpad/')) {
      const r = await runOn($, ['find', path, '-maxdepth', '2', '-type', 'f'])
      for (const file of rows(r.stdout).filter(one => PICTURE.test(one)).sort()) await copy(file, `${fileName(path)}/${file.slice(path.length + 1)}`)
    }
  }
  return copies
}

// The kinds of agent that are tasks with a card of their own: Codopus's own tasks, a general one, a copy of the chat

// Keeps what a finished piece of work reported, once
// (`isPart`: a part a task handed in while at work, kept however short, as the task chose to hand it in)
const saveReport = async ($: EngineInterface, card: Todo, text: string, isPart = false) => {
  const one = (await read($, todos)).find(todo => todo.id === card.id) ?? card
  const isKept = isPart || text.trim().length >= REPORT_LEAST || namedPaths(text).some(path => PICTURE.test(path))
  const kept = await loadReports($)
  const marked = mark(text)
  // The same report again is no newer result
  if (!isKept || kept.some(r => r.agent === one.id && r.mark === marked)) return
  const at = await nowOf($)
  const title = cut(one.title || quoted(one.words, 60) || 'Report', 70)
  const stamp = new Date(at).toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-')
  const base = `${stamp}-${slug(title).slice(0, 40) || 'report'}`
  // A third round of one work within the same minute takes a number, so it never writes over the second
  const ids = [base, `${base}-${slug(one.id).slice(0, 8)}`, ...[2, 3, 4, 5, 6, 7, 8, 9].map(n => `${base}-${slug(one.id).slice(0, 8)}-${n}`)]
  const id = ids.find(name => !kept.some(r => r.id === name)) ?? `${base}-${mark(one.id + String(at)).replace(/\D/g, '').slice(-8)}`
  const into = `${reportsDir()}/${id}`
  const chat = await read($, me)
  await $.fs.write(`${dir}/reports/${id}/report.md`, `${text.trim()}\n`)
  const files = await copyNamed($, text, into).catch(err => (void log($, `pictures of report ${id} not copied: ${String(err)}`), [] as string[]))
  await makeThumbs($, { id, files } as Report).catch(err => log($, `small copies of report ${id} not made: ${String(err)}`))
  const before = Math.max(0, ...kept.filter(r => r.agent === one.id).map(r => r.at))
  const since = one.entries.filter(entry => entry.kind === 'steer' && entry.at > before).map(entry => entry.text.trim()).filter(Boolean)
  const askedNow = before && since.length ? since.join('\n') : one.words.trim()
  const report: Report = {
    id,
    title,
    subject: oneLine(one.subject || title),
    at,
    chat: chat.title,
    chatId: chat.id,
    // The folder of the subject the work recorded, which need not be the chat's own
    folder: [(await readIndex($)).find(s => one.subject && slug(s.name) === slug(one.subject))?.repo ?? ''].find(repo => isAbsPath(repo)) ?? cwd,
    gist: gistOf(text, title),
    link: mainLinkOf(text),
    files,
    // What its task made in its whole life, listed now and kept with it, so its tiles are there once the task's card is gone
    ...(await listMade($, one, text)
      .then(made => ({ made }))
      .catch(err => (void log($, `files of report ${id} not listed: ${String(err)}`), {}))),
    agent: one.id,
    mark: marked,
    ...(one.from ? { from: one.from } : {}),
    // What the person asked, in their own words (6 Dec, the person: "I don't really remember even what I asked"): of 40 results
    // read that day, 11 never said it, and none kept the words themselves
    // (a round after a message of theirs answers that message, not what first started the task: 9 Dec, a report on a redrawn home
    // screen stood under the request for research the task began with weeks before)
    ...(askedNow ? { asked: cut(askedNow, ASKED_KEPT) } : {}),
  }
  await $.fs.write(`${dir}/reports/${id}/meta.json`, `${JSON.stringify(report, null, 2)}\n`)
  await reportChanged($, id)
  await loadReports($)
  if (before) void wholeSoon($, one, id).catch(err => log($, `report of the whole task ${one.id} not written: ${String(err)}`))
  // and goes into the queue of progress/, which makes it its area's entry (progress.tsx)
  queueSoon($, { kind: 'result', task: one.id, report: id, title, topic: one.subject ?? '', files: files.filter(file => PICTURE.test(file)), text })
}

// The one report of a whole task that handed in more than once (WHOLE_SYSTEM), written out of the way once each report is kept,
// from its reports' own words, the newest few whole and each cut where long; kept beside the newest, whose page opens with it
const WHOLE_READ = 12
const WHOLE_EACH = 6000
// (the reports whose page asked for one, so each asks once)
const wholeAsked = new Set<string>()
const wholePath = (r: Report) => `${reportPath(r)}/whole.md`
const wholeSoon = async ($: EngineInterface, one: Todo, id: string) => {
  const all = (await loadReports($)).filter(r => r.agent === one.id).sort((a, b) => a.at - b.at)
  if (all.length < 2 || !dir) return
  const now = await nowOf($)
  const parts: string[] = []
  for (const r of all.slice(-WHOLE_READ)) parts.push(`Report of ${dated(r.at, now)}${r.asked && r !== all[0] ? `, after the person said: “${r.asked.slice(0, 600)}”` : ''}:\n${(await readOr($, `${reportPath(r)}/report.md`)).slice(0, WHOLE_EACH)}`)
  const r = await $.model.complete({ model: 'sonnet', system: WHOLE_SYSTEM, prompt: WHOLE_PROMPT(one.title, one.words.trim().slice(0, 1500), parts), maxTokens: 1200, timeoutMs: 120_000 }).catch(() => undefined)
  const text = r?.isAnswered ? r.text.trim() : ''
  if (text.length < 40) return
  await $.fs.write(`${dir}/reports/${id}/whole.md`, `${text}\n`)
  redraw($)
}

// The small copy of a picture the panel draws, kept beside the report
const thumbPath = (r: Report, file: string) => `${reportPath(r)}/thumbs/${file.replaceAll('/', '--')}.jpg`
const makeThumbs = async ($: EngineInterface, r: Report) => {
  for (const file of r.files.filter(one => RASTER.test(one) && isInside(one))) {
    const to = thumbPath(r, file)
    if (await $.fs.exists(to)) continue
    if ((await runOn($, ['sh', '-c', INSIDE, 'sh', `${reportPath(r)}/${file}`, reportPath(r)]).catch(() => ({ exitCode: 1 }))).exitCode !== 0) continue
    await runOn($, ['mkdir', '-p', `${reportPath(r)}/thumbs`])
    for (const size of THUMB_SIZES) {
      await runOn($, [sips($), '-Z', size, '-s', 'format', 'jpeg', '-s', 'formatOptions', '55', `${reportPath(r)}/${file}`, '--out', to])
      if (((await $.fs.stat(to).catch(() => undefined))?.size ?? Infinity) <= THUMB_BYTES) break
    }
  }
}
// A small copy as an Svg the panel can draw, with its size; nothing for one too big or missing
const DRAWN_HELD = 60
const drawn = new Map<string, { source: string; width: number; height: number } | null>()
const thumbOf = async ($: EngineInterface, path: string) => {
  const had = drawn.get(path)
  if (had) return heldIn(drawn, path, had, DRAWN_HELD)
  let one: { source: string; width: number; height: number } | null = null
  try {
    const read = (await $.fs.read(path, { as: 'bytes' })) as { base64: string }
    const sized = (await runOn($, [sips($), '-g', 'pixelWidth', '-g', 'pixelHeight', path])).stdout
    const width = Number(/pixelWidth:\s*(\d+)/.exec(sized)?.[1] ?? 0)
    const height = Number(/pixelHeight:\s*(\d+)/.exec(sized)?.[1] ?? 0)
    if (width && height && read.base64.length < 50_000) {
      one = {
        source: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><image href="data:image/jpeg;base64,${read.base64}" width="${width}" height="${height}"/></svg>`,
        width,
        height,
      }
    }
  } catch {
    one = null
  }
  // One not there yet is looked for again at the next drawing; the newest DRAWN_HELD are kept, an older one read again
  if (one) heldIn(drawn, path, one, DRAWN_HELD)
  return one
}

// Changes what is kept beside a report, never its text
// One change at a time, each made from what is stored then, so two answers close together both stay
let marking: Promise<unknown> = Promise.resolve()
const markReport = ($: EngineInterface, r: Report, patch: Partial<Report> | ((stored: Report) => Partial<Report>)) => {
  const run = marking.then(async () => {
    const stored = { ...r, ...(JSON.parse((await readOr($, `${reportPath(r)}/meta.json`)) || '{}') as Partial<Report>) }
    await $.fs.write(`${dir}/reports/${r.id}/meta.json`, `${JSON.stringify({ ...stored, ...(typeof patch === 'function' ? patch(stored) : patch) }, null, 2)}\n`)
    await reportChanged($, r.id)
    await loadReports($)
  })
  marking = run.catch(() => undefined)
  return run
}

// What the chat is told of with each message: the newest results, so a question one answers is answered from it. One put away is
// left out
// One task's results handed in again (a part, then the whole; a second round) are told once, the newest (the list is newest first)
const newestPerTask = (all: Report[]) => {
  const told = new Set<string>()
  return all.filter(r => !r.archived && !(r.agent && told.has(r.agent)) && (r.agent ? told.add(r.agent) : true))
}
const reportsTold = (all: Report[], now: number, list = newestPerTask(all)) =>
  list.length
    ? `Results of finished tasks, newest first (title · topic · when · file):\n${list
        .slice(0, REPORTS_TOLD)
        .map(r => `- ${[cut(r.title, 70), cut(r.subject, 40), `${dated(r.at, now)} (${ago(r.at, now)})`, `${reportPath(r)}/report.md`].join(' · ')}`)
        .join('\n')}`
    : ''

