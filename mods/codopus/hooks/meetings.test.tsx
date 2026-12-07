import { expect, test } from 'claude-code/testing'

import { meetDay, isNamedWhole, meetFolder, MEET_VOICES, meetVoiceOf, namedBy, spokenOf, talkAbout, talkEventOf, TALK_SAY_MOST, typedMeet } from './meetings'

test("what the talking window hands over is read from its one line: the person's own words with the id to answer under, its end, or nothing yet", () => {
  expect(talkEventOf('{"kind":"question","id":"d1","said":"What is  left\\non the plan?","text":"Codopus: Hi\\nYou: What is left"}\n')).toEqual({ kind: 'question', id: 'd1', said: 'What is left on the plan?' })
  // (with none of their words gathered, their last line of what was said last)
  expect(talkEventOf('{"kind":"question","id":"d2","said":"","text":"You: Hello\\nCodopus: Hi\\nYou: Start the receipts"}')).toEqual({ kind: 'question', id: 'd2', said: 'Start the receipts' })
  expect(talkEventOf('{"kind":"ended","why":"the window was closed"}')).toEqual({ kind: 'ended', why: 'the window was closed' })
  expect(talkEventOf('{"kind":"none"}')).toEqual({ kind: 'none' })
  for (const other of ['', 'meet: no meeting is open', '{"kind":"question"}', '{"kind":"other"}']) expect(talkEventOf(other)).toBeUndefined()
})

test("the voice gets the chat's reply up to anything to read, without Markdown's marks, and short; and the chat is told what a talk is about", () => {
  for (const [answer, said] of [
    ['Only **the receipts** are left; I started them.\n\n- Send the receipts\n- Refunds', 'Only the receipts are left; I started them.'],
    ['Here is the list:\n\n1. One\n2. Two', 'Here is the list:'],
    ['- One\n- Two\n\nThat is all of it, see [the plan](https://x.y).', 'That is all of it, see the plan.'],
    ['It works.\n\n```sh\nnpm test\n```\n\nMore after the code.', 'It works.'],
    ['/Users/sam/notes/a.png\n\nThe picture is on your screen.', 'The picture is on your screen.'],
    ['', ''],
  ]) expect([answer, spokenOf(answer ?? '')]).toEqual([answer, said])
  expect(spokenOf('Word '.repeat(400)).length).toBeLessThanOrEqual(TALK_SAY_MOST)
  expect(talkAbout({ kind: 'phase', about: 'shop/Phase 1', title: 'Phase 1', plan: '/m/plans/shop.json', tasks: [{ id: 'a9', title: 'Fit the checkout', result: '/m/reports/r1/report.md' }] }).split('\n')).toEqual([
    'It is about the phase “Phase 1” (shop/Phase 1).',
    'Its plan: /m/plans/shop.json',
    'Task: a9 · Fit the checkout',
    'Its result: /m/reports/r1/report.md',
  ])
  expect(talkAbout({ kind: 'idea', about: 'idea: a garden shop', title: 'a garden shop' })).toBe('It is about a new idea “a garden shop”.')
})

test("a meeting's folder is the day and its name, as the room names one, and a second one that day gets a number", () => {
  expect(meetFolder('/m', 'Seed shop: the checkout!', '2026-12-04', [])).toBe('/m/meetings/2026-12-04-seed-shop-the-checkout')
  expect(meetFolder('/m', 'Seed shop', '2026-12-04', ['2026-12-04-seed-shop', '2026-12-04-seed-shop-2'])).toBe('/m/meetings/2026-12-04-seed-shop-3')
  expect(meetFolder('/m', '!!!', '2026-12-04', [])).toBe('/m/meetings/2026-12-04-meeting')
  expect(meetFolder('/m', 'x'.repeat(90), '2026-12-04', []).length).toBe('/m/meetings/2026-12-04-'.length + 40)
  expect(meetDay(new Date(2026, 11, 4, 23, 59).getTime())).toBe('2026-12-04')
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
