import { expect, test } from 'claude-code/testing'

import { anonymized, feedbackBody, setupLine, feedbackReady, feedbackSent, feedbackTask, namesOf, withoutSecrets } from './feedback'
import type { Feedback } from './feedback'

const one: Feedback = { id: 'fb-abc123', at: 1, mode: 'anonymized', problem: 'Sam here: my acme-shop tasks stop, see /Users/sam/acme-shop/log.txt', state: 'gathering' }
const known = { home: '/Users/sam', names: namesOf('- Shop | /Users/sam/acme-shop |  | done | x\n- Codopus | /Users/sam/codopus |  | x | y\n', ['Sam', 'sam']) }

test('anonymized feedback leaves out names, emails, paths, links, project folders and keys, and in full only keys', () => {
  expect(known.names).toEqual(['acme-shop', 'Sam', 'sam'])
  const text = 'Sam (sam@acme.io) ran ~/.claude/codopus/streams/shop.md and /Users/sam/acme-shop/a.ts, saw https://acme.io/x and https://codopus.ai/changelog.html, key sk-ant-api03-abcdefghijklmnopqrstuv, token: hunter2'
  const out = anonymized(text, known)
  for (const gone of ['Sam', 'sam@acme.io', 'acme-shop', 'acme.io/x', 'sk-ant', 'hunter2', 'shop.md']) expect(out).not.toContain(gone)
  for (const kept of ['<name>', '<email>', '~/.claude/codopus/streams/…', '<path>', '<link>', 'https://codopus.ai/changelog.html', '<secret>', 'token: <secret>']) expect(out).toContain(kept)
  expect(withoutSecrets('in /Users/sam/acme-shop with ghp_abcdefghijklmnopqrstuvwxyz0123')).toBe('in /Users/sam/acme-shop with <secret>')
  const ready = feedbackReady(one, '# Stops\nIn /Users/sam/acme-shop it stops.', known)
  expect(ready).toMatchObject({ state: 'ready', problem: '<name> here: my <name> tasks stop, see <path>', report: '# Stops\nIn <path> it stops.' })
  expect(feedbackReady({ ...one, mode: 'full' }, 'In /Users/sam/acme-shop it stops.', known).report).toBe('In /Users/sam/acme-shop it stops.')
  expect(feedbackBody(ready, true, '0.2.9', 'Codopus 0.2.9 · Claude Code 2.1 · macOS · the Claude app')).toEqual({ mode: 'anonymized', problem: ready.problem, report: ready.report, version: '0.2.9', setup: 'Codopus 0.2.9 · Claude Code 2.1 · macOS · the Claude app' })
  expect(feedbackBody(ready, false, '0.2.9', '').report).toBe('')
  expect(setupLine('0.2.9', '2.1', 'macOS', 'terminal')).toBe('Codopus 0.2.9 · Claude Code 2.1 · macOS · a terminal')
})

test("only a 2xx answer marks feedback sent, and a failed send says what to do and keeps it ready", () => {
  const ready: Feedback = { ...one, state: 'sending' }
  expect(feedbackSent(ready, 0, '{"ok":true}\n200', 5, true)).toMatchObject({ state: 'sent', sentAt: 5, withReport: true })
  expect(feedbackSent(ready, 0, '{"ok":false}\n429', 5)).toMatchObject({ state: 'ready', said: expect.stringContaining('Try again tomorrow') })
  expect(feedbackSent(ready, 28, '', 5)).toMatchObject({ state: 'ready', said: expect.stringContaining('submit again') })
})

test('the feedback task reads the memory folder, writes nothing, sends nothing and hands its report to the feedback tool', () => {
  const task = feedbackTask('fb-abc123', 'It "stops"', 'anonymized', 'Sam', '/home/x/.claude/codopus', '0.2.9')
  expect(task).toMatchObject({ subagentType: 'codopus:task', background: true, description: 'Gather evidence for your feedback' })
  for (const said of ["pressed Gather evidence: \"It 'stops'\"", 'send nothing yourself', '/home/x/.claude/codopus', 'words/*.said.md', 'Anonymized: leave out', 'select:mcp__codopus__feedback', 'id "fb-abc123"', 'Codopus 0.2.9', 'Feedback to write: fb-abc123']) expect(task.prompt).toContain(said)
  expect(feedbackTask('fb-abc123', 'x', 'full', 'Sam', '/m', '').prompt).toContain('In full: names of projects')
})
