// Heavy commands take their turn on the Mac: a task's test run, build, browser it drives or render runs only through the mod's turn
// runner (bin/turn), which lets one run at a time across every chat and task, waits while the Mac is busy, and runs it at a low
// priority with few workers. One sent any other way is refused at once with how to send it. On 16 Nov ten tasks each drove headless
// browsers on one Mac at once, on 15 Nov its load average reached 204 on 18 cores, and on 4 Dec three tasks' test runs at once had
// it at 102, with tests failing under that load. What counts as heavy is heavyOf in hooks/jobs.ts; the person's setting `heavy`
// "never" (HEAVY_MODES in hooks/config.tsx) lets every one run at once, as before
const turnHeavy = async ($: EngineInterface, e: ToolCallInput): Promise<{ deny?: string }> => {
  const command = String((e as { command?: unknown }).command ?? '')
  const kind = isInTurn(command) ? '' : heavyOf(command, await scriptsRun($, command))
  if (!kind || !(await ownCards($)).some(one => one.id === e.agentId && !one.chat) || heavyModeOf(await readConfig($, dir)).value === 'never') return {}
  await log($, `work ${e.agentId}'s ${kind} refused outside its turn`)
  return { deny: TURN_SEND(kind, runnerAt(pluginRoot($), 'turn'), machineWord()) }
}
