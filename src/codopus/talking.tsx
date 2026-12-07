// Talk: the voice window over this chat (how it works: hooks/meetings.ts)

// The talk open now, and what it is about
type Talking = { folder: string; about?: Meet }
let talking: Talking | undefined
// Words said aloud on their way into the chat: the id each was handed over under
const talkWaiting = new Map<string, string>()
// The chat's turns carrying them: the ids each reply answers
const talkTurns = new Map<string, string[]>()
const TALK_LABEL = '🎙 Talk'
// Presses on the bar's Talk and End talk, in their keys
let talkPresses = 0
const meetBin = ($: EngineInterface) => `${pluginRoot($)}/bin/meet`

// Talk pressed: the window opens, about what it stood beside, or comes to the front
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
  // (for the voice to know as it opens)
  if (about) await $.fs.write(`${folder}/about.json`, JSON.stringify(about)).catch(err => log($, `talk's about.json not written: ${String(err)}`))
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

// What the window hands over, one at a time, once its room.json is there; with no key, a task that asks for it starts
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
// Their words go into the chat as theirs, from inside a drawing (talkSendHeld), never from this watch (meetings.ts says why)
const talkHeld: string[] = []
const talkHeard = async ($: EngineInterface, one: Talking, id: string, said: string) => {
  if (!said) return void (await talkSay($, one, id, TALK_SAID.lost, true))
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
const talkTurnStarts = (turn: string, text: string) => {
  const ids = talkTaken(talkWaiting, text)
  if (ids.length) talkTurns.set(turn, [...(talkTurns.get(turn) ?? []), ...ids])
}
// Its reply goes to the voice, which says its gist
const talkTurnEnds = async ($: EngineInterface, turn: string, answer: string) => {
  const ids = talkTurns.get(turn)
  const one = talking
  if (!ids) return
  talkTurns.delete(turn)
  if (!one) return
  const [first, ...rest] = ids
  if (first) await talkSay($, one, first, spokenOf(answer) || TALK_SAID.done)
  for (const id of rest) await talkSay($, one, id, TALK_SAID.joined, true)
}
const talkContext = (text: string) => (talkWaiting.has(text) ? named(TALK_TURN(talking?.about ? talkAbout(talking.about) : '')) : '')

// Talk at the right of the bar on the desktop, or Talking with End talk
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
