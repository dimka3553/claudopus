// A long output of a task's command, cut to its start and its end: what a task reads back stays in its context for the rest of the
// task, and on 10 Dec Bash output was 41% of every token tasks read again, outputs over ~11,000 characters 41% of that. The whole
// output is kept in a file the task reads only the lines it needs from. The engine itself cuts only outputs over about 30,000
// characters, saving them to a file of its own: one it cut is left as it is. Nothing here touches the engine

// Over OUTPUT_MOST characters, the first OUTPUT_HEAD and the last OUTPUT_TAIL are shown, with one line between them
export const OUTPUT_MOST = 10_000
export const OUTPUT_HEAD = 6_000
export const OUTPUT_TAIL = 2_000

const lineCount = (text: string) => (text.match(/\n/g)?.length ?? 0) + 1
// The line between the start and the end: the lines left out, by number, and where the whole output is
export const outputCutLine = (from: number, to: number, total: number, path: string) =>
  `[... ${(to - from + 1).toLocaleString('en-US')} lines left out here (lines ${from.toLocaleString('en-US')} to ${to.toLocaleString('en-US')} of ${total.toLocaleString('en-US')}). The whole output is in ${path}: read only the lines you need from it, with Read's offset and limit, or grep it. ...]`

export const cutText = (text: string, path: string) => {
  const head = text.slice(0, OUTPUT_HEAD)
  const tail = text.slice(-OUTPUT_TAIL)
  const from = lineCount(head)
  const to = lineCount(text.slice(0, text.length - OUTPUT_TAIL))
  return `${head}${head.endsWith('\n') ? '' : '\n'}${outputCutLine(from, to, lineCount(text), path)}${tail.startsWith('\n') ? '' : '\n'}${tail}`
}

// A command of Codopus's own runners (bin/screen schema prints a manual that must stay whole, bin/details, bin/release, bin/turn):
// by the plugin's own folder, or a codopus checkout's bin
export const isOwnRunner = (command: string, root: string) => (Boolean(root) && command.replace(/\\/g, '/').includes(`${root}/bin/`)) || /(?:^|[\s'"`=;&|(/])codopus\/bin\/[\w.-]+/.test(command.replace(/\\/g, '/'))

// What a Bash result shows when it is too long: the whole text, and the result with it cut; undefined for one left as it is (short,
// a picture, sent to the background, or one the engine cut and saved itself)
export const longOutput = (result: unknown): { text: string; cut: (path: string) => unknown } | undefined => {
  const saved = (text: string) => text.includes('<persisted-output>') || /Output too large \([^)]*\)\. Full output saved to: /.test(text) || /persist limit; only the first/.test(text)
  if (typeof result === 'string') return result.length > OUTPUT_MOST && !saved(result) ? { text: result, cut: path => cutText(result, path) } : undefined
  if (!result || typeof result !== 'object') return undefined
  const r = result as { stdout?: unknown; stderr?: unknown; isImage?: unknown; persistedOutputPath?: unknown; backgroundTaskId?: unknown; structuredContent?: unknown }
  if (typeof r.stdout !== 'string' || r.isImage || r.persistedOutputPath || r.backgroundTaskId || r.structuredContent) return undefined
  const stderr = typeof r.stderr === 'string' ? r.stderr : ''
  const text = stderr ? `${r.stdout}${r.stdout && !r.stdout.endsWith('\n') ? '\n' : ''}${stderr}` : r.stdout
  if (text.length <= OUTPUT_MOST || saved(text)) return undefined
  return { text, cut: path => ({ ...r, stdout: cutText(text, path), stderr: '' }) }
}

// Where a task's whole output is kept, in the runs folder, and the command that makes that folder and drops output files over a
// day old (the day offerRun keeps that folder's logs)
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const outputFile = (memory: string, agent: string, call: string) => `${memory}/runs/output-${slug(agent)}-${slug(call)}.log`
export const outputTidy = (memory: string) => ['sh', '-c', 'mkdir -p "$1" && find "$1" -type f -name "output-*.log" -mtime +1 -delete', 'sh', `${memory}/runs`]

// A task's Bash output to cut, with the file it is kept in and the result that shows it cut: not the chat's own (no agent id) nor
// a Codopus runner's
export const toCut = (e: { agentId?: string; tool?: string; command?: unknown; tool_use_id?: string }, result: unknown, root: string, memory: string) => {
  const long = e.agentId && e.tool === 'Bash' && !isOwnRunner(String(e.command ?? ''), root) ? longOutput(result) : undefined
  const path = outputFile(memory, e.agentId ?? '', e.tool_use_id ?? '')
  return long && { text: long.text, path, cut: long.cut(path) }
}
