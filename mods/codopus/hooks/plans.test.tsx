import { expect, test } from 'claude-code/testing'

import { asked, followed, itemStage, linesOf, linked, planAt, planBoxHead, planLine, planLinkOf, planPane, planOf, planWorkOf, sectionOf, startTask, startText, talkTask, talkText, ticked, worked } from './plans'
import type { Plan } from './plans'

const plan: Plan = { id: 'shop', title: 'Seed shop', folder: '/repo', topic: 'Shop', doc: '/repo/plan.md', items: [{ id: '1', text: 'Fit the checkout', group: 'Phase 1' }, { id: '2', text: 'Open the bank account', group: 'Only you', you: true }] }

test("a plan file is taken only with ids that are safe in a file's name, and Start's message carries the line that links the task back to its to-do", () => {
  expect(planOf(JSON.stringify(plan))?.items.length).toBe(2)
  for (const id of ['../keys', 'a/b', '']) expect(planOf(JSON.stringify({ ...plan, id }))).toBeNull()
  expect(planOf(JSON.stringify({ ...plan, items: [{ id: '../x', text: 'x' }, { id: '3', text: 'Ship it' }] }))?.items.map(one => one.id)).toEqual(['3'])
  expect(planOf('not json')).toBeNull()
  const said = startText(plan, '1', 'Sam')
  expect(said).toContain('"Fit the checkout"')
  expect(said).toContain('working in /repo, on the topic "Shop"')
  expect(planLinkOf(`Do the thing.\n${said.slice(said.indexOf('Plan to-do:'))}\nMore.`)).toEqual({ plan: 'shop', item: '1' })
  expect(planLinkOf('Plan to-do: ../x/1')).toBeNull()
  // The to-do's full words go with it, cut short past a page
  const full = (detail: string) => startText({ ...plan, items: [{ id: '1', text: 'Fit it', detail }] }, '1', 'Sam')
  expect(full('Cards and\nreceipts.')).toContain('The task in full: Cards and receipts.')
  expect(full('x'.repeat(9000)).length).toBeLessThan(4900)
  // A phase started: one task for all of it, which works out itself what goes side by side, with one line naming every task
  const many = startText(plan, '1,2', 'Sam', '/m/plans')
  for (const text of ['pressed Start phase on "Phase 1"', 'Start one task whose job is the whole phase', 'works out itself', 'Plan to-do: shop/1,2', '/m/plans/shop.json']) expect(many).toContain(text)
  expect(planLinkOf(many)).toEqual({ plan: 'shop', item: '1,2' })
  expect((linked(plan, '1,2', 'chat-a', 't7') as Plan).items.map(one => one.task)).toEqual(['t7', 't7'])
  // What the panel starts itself: Codopus's own kind of task, its instructions the task in full and the line the plan follows it by
  const one = startTask({ ...plan, items: [{ id: '1', text: 'Fit it', detail: 'Cards and\nreceipts.' }] }, '1', 'Sam', '/m/plans')
  expect(one).toMatchObject({ subagentType: 'codopus:task', description: 'Fit it' })
  for (const text of ['Cards and\nreceipts.', 'Work in /repo, on the topic "Shop"', '/m/plans/shop.json', 'Plan to-do: shop/1']) expect(one?.prompt).toContain(text)
  const phase = startTask(plan, '1,2', 'Sam', '/m/plans')
  expect(phase?.description).toBe('Phase 1')
  for (const text of ['the whole phase is your job', '- 1: Fit the checkout', 'helpers of your own', 'Plan to-do: shop/1,2']) expect(phase?.prompt).toContain(text)
  // One to-do of a phase with others still to build never hands in with nothing asked: it asks for main only when it works by itself,
  // and else for staging or for its branch saved (the person's own to-dos and delivered ones don't hold it); the last one, or a whole
  // phase, asks for what is not yet on main
  const meet: Plan = { ...plan, items: [{ id: '1', text: 'Try it', group: 'P1', task: 't1', state: 'delivered' }, { id: '2', text: 'Build the room', group: 'P1' }, { id: '3', text: 'Add the octopus', group: 'P1' }, { id: '4', text: 'Ship the app', group: 'P2' }, { id: 'o1', text: 'Give the key', group: 'P1', you: true }] }
  for (const said of [startTask(meet, '2', 'Sam', '/m/plans')?.prompt, startText(meet, '2', 'Sam')]) {
    for (const text of ['The phase "P1" is what makes this usable for Sam', '3 (Add the octopus)', "the plan's own branch on GitHub is plan/shop", 'push it there (git push origin HEAD:plan/shop), with nothing asked', 'ask nothing about main for your piece', 'read the plan\'s file again', 'then ask Sam once to release the phase "P1"']) expect(said).toContain(text)
    for (const text of ['1 (Try it)', 'Ship the app', 'Give the key', 'staging', 'if it works by itself']) expect(said).not.toContain(text)
  }
  for (const said of [startTask({ ...meet, items: meet.items.map(one => (one.id === '2' ? { ...one, task: 't2', state: 'delivered' } : one)) }, '3', 'Sam', '/m/plans')?.prompt, startTask(meet, '2,3', 'Sam', '/m/plans')?.prompt, startText(meet, '2,3', 'Sam', '/m/plans')]) {
    expect(said).toContain('Yours finishes the phase "P1", so once it is built and tested, merge into your branch plan/shop and the branches of its other to-dos')
    expect(said).toContain('push it to plan/shop, then ask Sam once to release the whole of it')
    expect(said).not.toContain('ask nothing about main')
  }
  expect(startTask(meet, '4', 'Sam', '/m/plans')?.prompt).toContain('Yours finishes the phase "P2", so once it is built and tested, merge into your branch plan/shop, build and test, push it to plan/shop, then ask Sam once to release')
  expect(startTask(plan, '9', 'Sam', '/m/plans')).toBeNull()
  expect(asked(plan, '1,2', 5).items.map(one => one.asked)).toEqual([5, 5])
  expect(startText(plan, '9', 'Sam')).toBe('')
  // A heading of the plan's document is what stands under it, to the next heading as high: 7 is never 7a
  const doc = '# Plan\n## 7. Brands\nKept apart.\n### Tests\nEach read.\n## 7a. Admin\nPages.\n## 8. Stripe\nApp.'
  expect(sectionOf(doc, '7')).toEqual({ head: '7. Brands', body: 'Kept apart.\n### Tests\nEach read.' })
  expect(sectionOf(doc, '7a')).toEqual({ head: '7a. Admin', body: 'Pages.' })
  expect(sectionOf(doc, '9')).toBeNull()
  // Talking a plan over: the words go with the line that links the task back to the plan, a new plan's to none yet
  expect(planWorkOf(talkText(plan, 'Add refunds', 'Sam', '/m/plans'))).toBe('shop')
  expect(talkText(plan, 'Add refunds', 'Sam', '/m/plans')).toContain('/m/plans/shop.json')
  expect(planWorkOf(talkText(undefined, 'A garden plan', 'Sam', '/m/plans'))).toBe('plans-new')
  // What the box starts itself carries the same line, and a question about one task names that task and gives it in full
  expect(planWorkOf(talkTask(plan, '', 'Add refunds', 'Sam', '/m/plans').prompt)).toBe('shop')
  expect(planWorkOf(talkTask(undefined, '', 'A garden plan', 'Sam', '/m/plans').prompt)).toBe('plans-new')
  const about = talkTask(plan, plan.items[0]?.id ?? '', 'Which cards?', 'Sam', '/m/plans')
  expect(about.prompt).toContain(`the task ${plan.items[0]?.id}, "${plan.items[0]?.text}": "Which cards?"`)
  expect(about).toMatchObject({ subagentType: 'codopus:task', background: true, description: `About: ${plan.items[0]?.text}`.slice(0, 60) })
  expect(planBoxHead(plan, plan.items[0]?.id)).toContain('About the task')
  expect(planAt([plan], planPane('shop', plan.items[0]?.id ?? ''))).toMatchObject({ item: plan.items[0]?.id })
  expect(planAt([plan], 'plan-shop')).toMatchObject({ item: '' })
  expect(planAt([plan], 'plan-other')).toBeUndefined()
  expect(planWorkOf('Plan to work on: ../x')).toBe('')
  // A to-do's words broken into lines between words, a word longer than a line cut where it must be
  expect(linesOf(' Fit the  checkout for cards ', 12)).toEqual(['Fit the', 'checkout for', 'cards'])
  expect(linesOf('Supercalifragilistic', 8)).toEqual(['Supercal', 'ifragili', 'stic'])
})

test("a plan's task follows the task that took it on, with its note, its to-dos and its result: delivered is not yet done, it is Done once its card is marked done, and a tick of the person's own stays", () => {
  const on = linked(plan, '1', 'chat-a', 't1') as Plan
  expect(on.items[0]).toMatchObject({ task: 't1', chat: 'chat-a', state: 'working', done: false })
  expect(itemStage(plan.items[0] as Plan['items'][number])).toBe('planned')
  expect(linked(plan, '9', 'chat-a', 't1')).toBeNull()
  // (another chat's task of the same id moves nothing)
  expect(followed(on, 'chat-b', [{ id: 't1', state: 'delivered' }])).toBeNull()
  expect(followed(on, 'chat-a', [{ id: 't1', state: 'working' }])).toBeNull()
  // (while it works, its last note and how many of its own to-dos are done, the dropped left out)
  expect((followed(on, 'chat-a', [{ id: 't1', state: 'working', note: 'Fitting\nthe till', card: { items: [{ state: 'done' }, { state: 'doing' }, { state: 'dropped' }] } }]) as Plan).items[0]).toMatchObject({ now: 'Fitting the till', todo: '1 of 2', result: '' })
  const delivered = followed(on, 'chat-a', [{ id: 't1', state: 'delivered', card: { answer: '\n**Fitted**: cards work.\n\n---\nMore.' } }]) as Plan
  expect(delivered.items[0]).toMatchObject({ state: 'delivered', done: false, result: 'Fitted: cards work.' })
  expect(planLine(delivered)).toBe('0 of 2 tasks done · 1 delivered')
  // (its card marked done leaves the chat's tasks: Done; one still at work that is not among them stays as it is)
  expect((followed(delivered, 'chat-a', []) as Plan).items[0]).toMatchObject({ state: 'done', done: true })
  expect(followed(on, 'chat-a', [])).toBeNull()
  expect((followed(delivered, 'chat-a', [{ id: 't1', state: 'working' }]) as Plan).items[0]).toMatchObject({ state: 'working', done: false, result: '' })
  expect((followed(on, 'chat-a', [{ id: 't1', state: 'failed' }]) as Plan).items[0]?.done).toBe(false)
  // The task that talks the plan over is followed the same way
  const talked = worked(on, 'chat-a', 't9')
  expect((followed(talked, 'chat-a', [{ id: 't9', state: 'waiting' }]) as Plan).planner).toEqual({ task: 't9', chat: 'chat-a', state: 'waiting' })
  expect(followed(talked, 'chat-b', [{ id: 't9', state: 'waiting' }])).toBeNull()
  const mine = ticked(on, '1')
  expect((followed(mine, 'chat-a', [{ id: 't1', state: 'waiting' }]) as Plan).items[0]).toMatchObject({ state: 'waiting', done: true })
})
