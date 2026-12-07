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
const TALK_LABEL = '🎙 Talk'
// Presses on the bar's Talk and End talk, in their keys, so each press is a button of its own
let talkPresses = 0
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
  const r = await runOn($, ['/bin/sh', '-c', TALK_START, 'sh', `${folder}/talk.log`, ...argv], { timeoutMs: 15_000 }).catch(err => ({ exitCode: 1, stdout: '', stderr: String(err) }))
  if (r.exitCode !== 0) return void (await log($, `talk not opened: ${cut(r.stderr, 200)}`), talking === one && ((talking = undefined), drawAgain($)))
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

// What the window hands over, one at a time, for as long as the talk is open. Until its server answers (it writes room.json as it
// starts) the watch looks again every half second, for twenty seconds at most; a window that could not open for want of the voice's
// key says so in its log (bin/meet's exit 3), and a task that asks for it starts
const talkListen = async ($: EngineInterface, one: Talking) => {
  const gone = () => void (talking === one && ((talking = undefined), drawAgain($)))
  for (let n = 0; talking === one && !(await $.fs.exists(`${one.folder}/room.json`).catch(() => false)); n += 1) {
    if (/no OpenAI key/.test(await readOr($, `${one.folder}/talk.log`))) return void (gone(), await panelStart($, { ...TALK_KEY_TASK, prompt: named(TALK_KEY_TASK.prompt) }).catch(err => log($, `key task not started: ${String(err)}`)))
    if (n >= 40) return void (gone(), await log($, `talk window did not open: ${cut(await readOr($, `${one.folder}/talk.log`), 200)}`))
    await $.clock.sleep(500)
  }
  while (talking === one) {
    const r = await runOn($, [meetBin($), 'next', one.folder, '--json'], { timeoutMs: 60_000 }).catch(() => undefined)
    if (talking !== one) return
    const e = talkEventOf(r?.stdout ?? '')
    if (e?.kind === 'question') await talkHeard($, one, e.id, e.said).catch(err => log($, `words said aloud not sent: ${String(err)}`))
    else if (e?.kind === 'ended') return gone()
    else if (!e) await $.clock.sleep(1000)
  }
}
// Their words come into the chat as their own message, as if typed: the chat starts tasks, changes plans and shows things for them.
// They go from inside a drawing of the bar (talkSendHeld), never from this watch: a message the mod sends with no hook of its own
// around it runs with every hook of the mod left out (prompts.tsx, sendOwn), and its turn would neither carry what the talk is about
// nor give its reply back to the voice
const talkHeld: string[] = []
const talkHeard = async ($: EngineInterface, one: Talking, id: string, said: string) => {
  if (!said) return void (await talkSay($, one, id, 'Nothing of what they said came through: ask them to say it again.', true))
  talkWaiting.set(said, id)
  talkHeld.push(said)
  drawAgain($)
}
const talkSendHeld = async ($: EngineInterface) => {
  if (!talkHeld.length || !(await isInHook($))) return
  for (let said = talkHeld.shift(); said !== undefined; said = talkHeld.shift()) await $.prompt.submit({ text: said, asUser: true })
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
      <Button key={`band-talk-end-${talkPresses}`} label="End talk" plain dimColor onPress={() => void ((talkPresses += 1), talkEnd($).catch(err => log($, `talk not ended: ${String(err)}`)))} />
    </Box>
  ) : (
    <Button key={`band-talk-${talkPresses}`} label={TALK_LABEL} plain onPress={() => void ((talkPresses += 1), talkOpen($).catch(err => log($, `talk not opened: ${String(err)}`)))} />
  )
}
