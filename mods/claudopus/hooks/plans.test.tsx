import { expect, test } from 'claude-code/testing'

import { followed, linked, planIdOf, planLinkOf, planOf, startText, ticked, withItem } from './plans'
import type { Plan } from './plans'

const plan: Plan = { id: 'shop', title: 'Seed shop', folder: '/repo', topic: 'Shop', doc: '/repo/plan.md', items: [{ id: '1', text: 'Fit the checkout', group: 'Phase 1' }, { id: '2', text: 'Open the bank account', group: 'Only you', you: true }] }

test("a plan file is taken only with ids that are safe in a file's name, and Start's message carries the line that links the task back to its to-do", () => {
  expect(planOf(JSON.stringify(plan))?.items.length).toBe(2)
  for (const id of ['../keys', 'a/b', '']) expect(planOf(JSON.stringify({ ...plan, id }))).toBeNull()
  expect(planOf(JSON.stringify({ ...plan, items: [{ id: '../x', text: 'x' }, { id: '3', text: 'Ship it' }] }))?.items.map(one => one.id)).toEqual(['3'])
  expect(planOf('not json')).toBeNull()
  const said = startText(plan, plan.items[0] as Plan['items'][number], 'Sam')
  expect(said).toContain('"Fit the checkout"')
  expect(said).toContain('working in /repo, on the topic "Shop"')
  expect(planLinkOf(`Do the thing.\n${said.slice(said.indexOf('Plan to-do:'))}\nMore.`)).toEqual({ plan: 'shop', item: '1' })
  expect(planLinkOf('Plan to-do: ../x/1')).toBeNull()
  // A new plan's id is its name, unlike any taken; a to-do added goes under the last heading
  expect(planIdOf('Seed shop!', ['seed-shop'])).toBe('seed-shop-2')
  expect(withItem(plan, ' Pay the lawyer ').items.at(-1)).toEqual({ id: '3', text: 'Pay the lawyer', group: 'Only you' })
})

test("a to-do follows the state of the task that took it on: ticked once it is delivered, unticked when it goes back to work, and a tick of the person's own stays", () => {
  const on = linked(plan, '1', 'chat-a', 't1') as Plan
  expect(on.items[0]).toMatchObject({ task: 't1', chat: 'chat-a', state: 'working', done: false })
  expect(linked(plan, '9', 'chat-a', 't1')).toBeNull()
  // (another chat's task of the same id moves nothing)
  expect(followed(on, 'chat-b', [{ id: 't1', state: 'delivered' }])).toBeNull()
  expect(followed(on, 'chat-a', [{ id: 't1', state: 'working' }])).toBeNull()
  const delivered = followed(on, 'chat-a', [{ id: 't1', state: 'delivered' }]) as Plan
  expect(delivered.items[0]).toMatchObject({ state: 'delivered', done: true })
  expect((followed(delivered, 'chat-a', [{ id: 't1', state: 'working' }]) as Plan).items[0]?.done).toBe(false)
  expect((followed(on, 'chat-a', [{ id: 't1', state: 'failed' }]) as Plan).items[0]?.done).toBe(false)
  const mine = ticked(on, '1')
  expect((followed(mine, 'chat-a', [{ id: 't1', state: 'waiting' }]) as Plan).items[0]).toMatchObject({ state: 'waiting', done: true })
})
