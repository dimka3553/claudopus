import { expect, test } from 'claude-code/testing'

import { glanceDrawn, glanceOf, isPushable, placeDetail, placeLinkOf, placeOf } from './glance'

const PRICING = [
  'You now have four plans with checkout, and a pricing page where a brand moves a slider and sees what it would pay.',
  '',
  '**See it:**',
  '/private/tmp/s/scratchpad/pricing-before-after.png',
  'Try it: open https://staging.clipify.app/pricing and move the slider under "What do you pay creators a month?".',
  'Where it is: on staging, not yet live',
  'Not done: nothing',
  'Your move: try one checkout on staging.',
  '',
  '---',
  '',
  'Yearly is 20% off the monthly charge.',
].join('\n')

test('a short result is read into its parts: the answer, the picture, what Try it opens, where it is, and the rest after its dashes', () => {
  const g = glanceOf(PRICING)
  expect(g?.lead).toBe('You now have four plans with checkout, and a pricing page where a brand moves a slider and sees what it would pay.')
  expect(g?.see).toEqual(['/private/tmp/s/scratchpad/pricing-before-after.png'])
  expect(g?.target).toBe('https://staging.clipify.app/pricing')
  expect([g?.where, g?.place]).toEqual(['on staging, not yet live', 'staging'])
  expect([g?.notDone, g?.yourMove]).toEqual(['nothing', 'try one checkout on staging.'])
  expect(g?.rest).toBe('Yearly is 20% off the monthly charge.')
  expect(g?.changes).toEqual([])
})

test('several changes are a row each with where each is; a file named alone is a file to open; an answer or a result with one label is drawn as written', () => {
  const g = glanceOf(['Two things changed:', '- Four plans with checkout (on staging)', '- Talk to us opens your calendar (live)', '/Users/sam/notes/plans.md', 'See it: nothing to see; 14 tests pass', 'Try it: /Users/sam/notes/plans.md', 'Where it is: on staging'].join('\n'))
  expect(g?.changes).toEqual([
    { text: 'Four plans with checkout', place: 'staging', where: 'on staging' },
    { text: 'Talk to us opens your calendar', place: 'live', where: 'live' },
  ])
  expect([g?.lead, g?.files, g?.see, g?.seeSaid, g?.target]).toEqual(['Two things changed:', ['/Users/sam/notes/plans.md'], [], 'nothing to see; 14 tests pass', '/Users/sam/notes/plans.md'])
  expect(glanceOf('Revenue rose 12%.\n\nNot done:\n- Sending it needs your go-ahead.')).toBeUndefined()
  expect(glanceOf('The rule is saved.')).toBeUndefined()
  // A list whose lines say no place is no list of changes: findings, a note or a recommendation stay part of the answer (7 Dec)
  const findings = glanceOf(['Moving creators costs them one step.', '- Money in their Stripe accounts stays theirs.', '- Tax: Stripe files forms per company.', '- My recommendation is on the card.', 'Try it: nothing to try yet', 'Where it is: live on clipify.app'].join('\n'))
  expect([findings?.changes, findings?.lead]).toEqual([[], 'Moving creators costs them one step.\n- Money in their Stripe accounts stays theirs.\n- Tax: Stripe files forms per company.\n- My recommendation is on the card.'])
  // A command named in Try it is no file to open: nothing for its button (7 Dec: "type /reload-plugins" made a button that opened nothing)
  expect(glanceOf('Fixed.\nTry it: press Update, then type /reload-plugins in each chat.\nWhere it is: live')?.target).toBe('')
  expect(glanceOf('Fixed.\nTry it: open ~/notes/plan.md\nWhere it is: live')?.target).toBe('~/notes/plan.md')
})

test('where it is reads as a place, what it is not left out, and only what is live has nothing left to push', () => {
  const cases: [string, string][] = [
    ['live on main', 'live'],
    ['Released as 0.2.401', 'live'],
    ['on staging, not yet live', 'staging'],
    ['in a pull request', 'pr'],
    ['saved as a branch on GitHub, not merged', 'branch'],
    ['only on this computer', 'mac'],
    ['not live yet, only on this Mac', 'mac'],
    ['somewhere', ''],
  ]
  expect(cases.map(([words]) => placeOf(words))).toEqual(cases.map(([, place]) => place))
  expect((['live', 'staging', 'pr', 'branch', 'mac', ''] as const).map(isPushable)).toEqual([false, true, true, true, true, false])
  // and says what names it, from those words, else from what Try it opens (7 Dec, the person, of a bare "Live": "it should explain,
  // maybe version, branch, website where applicable")
  const named: [string, string, string][] = [
    ['live, released as Codopus 0.2.413.', '', 'Codopus 0.2.413'],
    ['live on main as 0.2.399.', '', 'version 0.2.399'],
    ['live on https://clipify.app/pricing', '', 'clipify.app/pricing'],
    ['on staging', 'https://staging.clipify.app/pricing', 'staging.clipify.app/pricing'],
    ['in a pull request: https://github.com/acme/heads/pull/7', '', 'pull request #7'],
    ['saved as branch quote-own-words on GitHub', '', 'quote-own-words'],
    ['live on main.', '', 'on main'],
    ['only on this computer.', '', ''],
    ['live on your Mac.', '', ''],
  ]
  expect(named.map(([where, link]) => placeDetail(where, placeOf(where), link))).toEqual(named.map(([, , said]) => said))
  // and a press on it opens the page its words link to, the site they name (at Try it's page when that is on it), else Try it's page
  const links: [string, string, string][] = [
    ['in a pull request: https://github.com/acme/heads/pull/7', '', 'https://github.com/acme/heads/pull/7'],
    ['live on clipify.app', 'https://clipify.app/dashboard/money', 'https://clipify.app/dashboard/money'],
    ['live on clipify.app', 'https://other.example.com/x', 'https://clipify.app'],
    ['on staging', 'https://staging.clipify.app/pricing', 'https://staging.clipify.app/pricing'],
    ['live, released as Codopus 0.2.413.', '', ''],
  ]
  expect(links.map(([where, link]) => placeLinkOf(where, placeOf(where), link))).toEqual(links.map(([, , url]) => url))
})

test('changes that all went to one place show that place once, under them; changes in different places each show their own (7 Dec, the person: "no need for multiple live things unless there are actually multiple deployments")', () => {
  const ui = { Box: 'Box', Text: 'Text', Button: 'Button', Markdown: 'Markdown' } as never
  const acts = { onAsk: () => {}, onOpen: () => {} }
  // the tags drawn: every text of the tree that begins with a tag's dot, however the tree holds its children
  const tags = (lines: string[]) => {
    const tree = JSON.stringify(glanceDrawn(ui, 'k', glanceOf([...lines, 'Where it is: live on clipify.app'].join('\n'))!, undefined, acts, '0', 'this Mac'))
    const unique = (re: RegExp) => [...new Set([...tree.matchAll(re)].map(m => m[1]))]
    return [unique(/"key":"(glance-chip|glance-change-place-\d+)"/g), unique(/"(● [^"]*)"/g)]
  }
  expect(tags(['Two things changed:', '- Bank top-ups (live on clipify.app)', '- Card top-ups (live on clipify.app)', 'Try it: nothing to try'])).toEqual([['glance-chip'], ['● Live · clipify.app ↗']])
  expect(tags(['Two things changed:', '- Bank top-ups (live on clipify.app)', '- The new plans (on staging)', 'Try it: nothing to try'])).toEqual([['glance-change-place-0', 'glance-change-place-1'], ['● Live · clipify.app ↗', '● On staging']])
})
