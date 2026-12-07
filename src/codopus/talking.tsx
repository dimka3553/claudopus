// Talk: the voice window over this chat (6 Dec, the person: "if you could start the tasks immediately and if you could have the
// context and know what's going on throughout, it would be the best"). Talk, in the bar above the chat or beside a plan, a phase, a
// to-do or a delivered card, opens a small window over the chat (bin/meet open --talk) at once, with nothing said in the chat and
// nothing asked first; what the person says there comes into this chat as their message (talkHeard), and the chat's reply goes back
// to the voice, which says its gist (talkTurnEnds). Pressed again while it is open, the window comes to the front; End talk, or its
// window closed, ends it, and the next Talk just starts a new one. Pure parts: hooks/meetings.ts

// The talk open now: its folder, what it is about when it was opened beside something
type Talking = { folder: string; about?: Meet }
let talking: Talking | undefined
// Words said aloud on their way into the chat, by their text: the id the voice handed them over under
const talkWaiting = new Map<string, string>()
// The chat's turns that carry words said aloud: the ids the turn's reply answers
const talkTurns = new Map<string, string[]>()
// The longest a talk stays open
const TALK_LONGEST = 6 * 3600_000
const TALK_LABEL = '🎙 Talk'
const meetBin = ($: EngineInterface) => `${pluginRoot($)}/bin/meet`

// Talk pressed (or a meeting asked for in the chat): the window opens about what it was pressed beside, or comes to the front
const talkOpen = async ($: EngineInterface, about?: Meet) => {
  if (!dir) return
  const was = talking
  if (was) {
    if (about) was.about = about
    drawAgain($)
    const r = await runOn($, [meetBin($), 'join', was.folder], { timeoutMs: 30_000 }).catch(() => undefined)
    if (r?.exitCode === 0 || talking !== was) return
    // (its room has gone: a new one)
    talking = undefined
  }
  const taken = (await $.fs.list(`${dir}/${MEETINGS_DIR}`).catch(() => [])).map(one => one.name)
  const folder = meetFolder(dir, about ? about.title : 'talk', meetDay(await nowOf($)), taken)
  const one: Talking = { folder, ...(about ? { about } : {}) }
  talking = one
  drawAgain($)
  await runOn($, ['mkdir', '-p', folder])
  // what it is about, for the voice to read as the window opens, so it knows before it says a word
  if (about) await $.fs.write(`${folder}/about.json`, JSON.stringify(about)).catch(err => log($, `talk's about.json not written: ${String(err)}`))
  // the window shows this chat's own steps as it works, and its tasks
  const chat = (await read($, me)).id || (await $.session.id().catch(() => ''))
  const follow = chat ? await transcriptOf($, chat).catch(() => '') : ''
  const argv = [meetBin($), 'open', folder, '--talk', ...(chat ? ['--chat', chat] : []), ...(follow ? ['--follow', follow] : [])]
  void runOn($, argv, { timeoutMs: TALK_LONGEST })
    .then(async r => {
      if (r.exitCode === 3) await $.prompt.submit({ text: named(TALK_NEEDS_KEY) })
      else if (r.exitCode !== 0) await log($, `talk ended: ${cut(r.stderr || r.stdout, 200)}`)
    })
    .catch(err => log($, `talk not opened: ${String(err)}`))
    .finally(() => void (talking === one && ((talking = undefined), drawAgain($))))
  void talkListen($, one).catch(err => log($, `talk not heard: ${String(err)}`))
}
// End talk: the voice finishes what it is saying and the window closes
const talkEnd = async ($: EngineInterface) => {
  const one = talking
  if (!one) return
  talking = undefined
  drawAgain($)
  await runOn($, [meetBin($), 'end', one.folder], { timeoutMs: 30_000 }).catch(err => log($, `talk not ended: ${String(err)}`))
}

// What the window hands over, one at a time, for as long as the talk is open; until its server answers (it writes room.json as it
// starts), and should it stop answering, the watch tries again every half second, for at most twenty seconds in a row
const talkListen = async ($: EngineInterface, one: Talking) => {
  let misses = 0
  while (talking === one) {
    const r = await runOn($, [meetBin($), 'next', one.folder, '--json'], { timeoutMs: 60_000 }).catch(() => undefined)
    if (talking !== one) return
    const e = talkEventOf(r?.stdout ?? '')
    if (e) misses = 0
    if (e?.kind === 'question') await talkHeard($, one, e.id, e.said).catch(err => log($, `words said aloud not sent: ${String(err)}`))
    else if (e?.kind === 'ended' || (!e && (misses += 1) > 40)) return void (talking === one && ((talking = undefined), drawAgain($)))
    else if (!e) await $.clock.sleep(500)
  }
}
// Their words come into the chat as their own message, as if typed: the chat starts tasks, changes plans and shows things for them
const talkHeard = async ($: EngineInterface, one: Talking, id: string, said: string) => {
  if (!said) return void (await talkSay($, one, id, 'Nothing of what they said came through: ask them to say it again.', true))
  talkWaiting.set(said, id)
  sentForPerson.add(said)
  await $.prompt.submit({ text: said, asUser: true })
}
const talkSay = async ($: EngineInterface, one: Talking, id: string, text: string, isQuiet = false) => {
  const r = await runOn($, [meetBin($), 'say', one.folder, '--to', id, ...(isQuiet ? ['--quiet'] : []), text], { timeoutMs: 30_000 }).catch(() => undefined)
  if (r?.exitCode !== 0) await log($, `reply not said: ${cut(r?.stderr ?? '', 200)}`)
}
// The words said aloud that a turn of the chat's carries (chatHooks' turn.start)
const talkTurnStarts = (turn: string, text: string) => {
  const ids = [...talkWaiting].filter(([said]) => text.includes(said))
  for (const [said] of ids) talkWaiting.delete(said)
  if (ids.length) talkTurns.set(turn, [...(talkTurns.get(turn) ?? []), ...ids.map(([, id]) => id)])
}
// That turn ended: its reply goes to the voice, which says its gist; words said while it ran, which went into it, are answered by it
const talkTurnEnds = async ($: EngineInterface, turn: string, answer: string) => {
  const ids = talkTurns.get(turn)
  const one = talking
  if (!ids) return
  talkTurns.delete(turn)
  if (!one) return
  const [first, ...rest] = ids
  if (first) await talkSay($, one, first, spokenOf(answer) || 'It is done, and on their screen.')
  for (const id of rest) await talkSay($, one, id, 'Answered together with what they said next.', true)
}
// The context a message said aloud goes into the chat with (chatHooks' prompt.submit)
const talkContext = (text: string) => (talkWaiting.has(text) ? named(TALK_TURN(talking?.about ? talkAbout(talking.about) : '')) : '')

// Talk in the bar above the chat, at its right on the desktop: Talk, or while a talk is open, that it is on and End talk
const talkControl = ($: EngineInterface, ui: Ui, surface: string) => {
  if (surface === 'terminal' || !isMeeting || isOff || !dir) return null
  const { Box, Button, Text } = ui
  return talking ? (
    <Box key="band-talk" flexDirection="row" alignItems="center" gap={1} flexShrink={0}>
      <Text color={stageColor('working')}>● Talking</Text>
      <Button key="band-talk-end" label="End talk" plain dimColor onPress={() => void talkEnd($).catch(err => log($, `talk not ended: ${String(err)}`))} />
    </Box>
  ) : (
    <Button key="band-talk" label={TALK_LABEL} plain onPress={() => void talkOpen($).catch(err => log($, `talk not opened: ${String(err)}`))} />
  )
}
