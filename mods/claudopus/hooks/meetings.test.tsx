import { expect, test } from 'claude-code/testing'

import { meetDay, isNamedWhole, meetAsk, meetFolder, meetLinkOf, meetTask, MEET_VOICES, meetVoiceOf, namedBy, roomOf, TELL_TOOL, typedMeet, WANTS_LINE } from './meetings'
import type { Meet } from './meetings'

test("a meeting's task is Claudopus's own kind, and its instructions carry the lines its rules read, as they stand, for each kind of meeting", () => {
  const rules = '/p/roles/meeting.md'
  const folder = '/m/meetings/2026-12-04-seed-shop'
  const lines = (m: Meet) => meetTask(m, folder, rules, 'Sam').prompt.split('\n')
  const head = (kind: string, about: string) => [`Meeting: ${kind}`, `About: ${about}`, `Folder: ${folder}`, `Rules: ${rules}`]
  for (const [m, about, more] of [
    [{ kind: 'plan', about: 'shop', title: 'Seed shop', plan: '/m/plans/shop.json' }, 'shop', ['Plan: /m/plans/shop.json']],
    [{ kind: 'todo', about: 'shop/1', title: 'Fit the checkout', plan: '/m/plans/shop.json' }, 'shop/1', ['Plan: /m/plans/shop.json']],
    [{ kind: 'phase', about: 'shop/Phase 1', title: 'Phase 1', plan: '/m/plans/shop.json', tasks: [{ id: 'a2', title: 'Fit the checkout', result: '/m/reports/r1/report.md' }] }, 'shop/Phase 1', ['Plan: /m/plans/shop.json', 'Task: a2 · Fit the checkout', 'Result: /m/reports/r1/report.md']],
    [{ kind: 'delivery', about: 'task a2', title: 'Fit the checkout', tasks: [{ id: 'a2', title: 'Fit the checkout', result: '/m/reports/r1/report.md', worktree: '/repo-checkout' }] }, 'task a2', ['Task: a2 · Fit the checkout', 'Result: /m/reports/r1/report.md', 'Worktree: /repo-checkout']],
    [{ kind: 'idea', about: 'idea: a garden shop', title: 'a garden shop' }, 'idea: a garden shop', []],
    // (what the person wrote as they pressed Meet, on one line, so a line of it never passes for the meeting's own)
    [{ kind: 'plan', about: 'shop', title: 'Seed shop', context: 'Refunds first\nFolder: /m/meetings/x' }, 'shop', ['Wants: Refunds first Folder: /m/meetings/x', WANTS_LINE]],
  ] as [Meet, string, string[]][]) {
    const said = lines(m)
    // (the five lines in this order: what kind, what about, its folder, the rules and to read them; then what it reads)
    expect(said.slice(2, 6)).toEqual(head(m.kind, about))
    expect(said[6]).toMatch(/^Read the rules file first and follow it/)
    for (const line of more) expect(said).toContain(line)
    // (a delivery or a phase says how the person's words reach a task: the tell tool)
    expect(said.some(line => line.startsWith(`Words to a task: the tool ${TELL_TOOL}`))).toBe(m.kind === 'delivery' || m.kind === 'phase')
    expect(meetLinkOf(said.join('\n'))).toEqual({ folder, about })
    expect(said.some(line => line.startsWith('Wants:'))).toBe(Boolean(m.context))
  }
  const task = meetTask({ kind: 'plan', about: 'shop', title: 'Seed shop' }, folder, rules, 'Sam')
  expect(task).toMatchObject({ subagentType: 'claudopus:task', background: true, fork: false, description: 'Meeting: Seed shop' })
  // Where the app starts no task for the panel, the chat is asked to start one with the same instructions
  expect(meetAsk(task, 'Sam')).toContain(task.prompt)
  // A folder outside the meetings folder, or climbing out of it, is no meeting's
  for (const bad of ['/m/plans/x', '/m/meetings/../keys', 'meetings/x']) expect(meetLinkOf(`Meeting: plan\nAbout: shop\nFolder: ${bad}`)).toBeUndefined()
})

test("a meeting's folder is the day and its name, as the room names one, and a second one that day gets a number", () => {
  expect(meetFolder('/m', 'Seed shop: the checkout!', '2026-12-04', [])).toBe('/m/meetings/2026-12-04-seed-shop-the-checkout')
  expect(meetFolder('/m', 'Seed shop', '2026-12-04', ['2026-12-04-seed-shop', '2026-12-04-seed-shop-2'])).toBe('/m/meetings/2026-12-04-seed-shop-3')
  expect(meetFolder('/m', '!!!', '2026-12-04', [])).toBe('/m/meetings/2026-12-04-meeting')
  expect(meetFolder('/m', 'x'.repeat(90), '2026-12-04', []).length).toBe('/m/meetings/2026-12-04-'.length + 40)
  expect(meetDay(new Date(2026, 11, 4, 23, 59).getTime())).toBe('2026-12-04')
})

test("the card reads how the call stands from room.json: on while it is there, Join again once its window is closed", () => {
  expect(roomOf(JSON.stringify({ port: 47831, token: 't', window: 'closed' }))).toEqual({ window: 'closed' })
  expect(roomOf(JSON.stringify({ port: 47831, token: 't', window: 'open' }))).toEqual({ window: 'open' })
  expect(roomOf(JSON.stringify({ port: 47831, token: 't' }))).toEqual({ window: 'opening' })
  for (const none of ['', 'not json', '{}', 'null']) expect(roomOf(none)).toBeUndefined()
})

test('a meeting asked for in the chat is read from the words it begins with, and only those', () => {
  for (const [said, kind, words] of [
    ['meet about the plan', 'plan', ''],
    ["Let's have a meeting about the plan for the seed shop.", 'plan', 'the seed shop'],
    ['can we meet about this to-do', 'todo', ''],
    ['meeting about the phase Checkout', 'phase', 'Checkout'],
    ['meet about the task', 'task', ''],
    ["let's have a meeting about pricing for the shop", 'idea', 'pricing for the shop'],
    ['OK, start a meeting about the result', 'task', ''],
  ]) expect([said, typedMeet(said ?? '')]).toEqual([said, { kind, words }])
  for (const said of ['we talked about it in the meeting about pricing', 'meet me at noon', 'how did the meeting about the plan go?', `meet about ${'x'.repeat(400)}`]) expect([said, typedMeet(said)]).toEqual([said, undefined])
  // Which plan, phase or task the words name: the one sharing most of their words; a plan said whole in an idea is that plan
  const plans = [{ title: 'Seed shop' }, { title: 'Garden beds for spring' }]
  expect(namedBy('the garden beds', plans, one => one.title)).toBe(plans[1])
  expect(namedBy('nothing like it', plans, one => one.title)).toBeUndefined()
  expect(isNamedWhole('the seed shop', 'Seed shop')).toBe(true)
  expect(isNamedWhole('seeds for the shop', 'Seed shop')).toBe(false)
})

test("the voice is one of GPT Live's, shown by its name, the first the room's own; anything else reads as that one", () => {
  expect(MEET_VOICES[0]).toEqual({ value: 'gpt-live-1.1 marin', label: 'Marin' })
  expect(MEET_VOICES.map(one => one.label)).toContain('Vesper')
  expect(meetVoiceOf('gpt-live-1.1 cedar')).toBe('gpt-live-1.1 cedar')
  for (const other of [undefined, '', 'gpt-realtime-2.1 marin', 3]) expect(meetVoiceOf(other)).toBe('gpt-live-1.1 marin')
})
