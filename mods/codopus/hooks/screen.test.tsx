// hooks/screen.ts: which screen a card serves, read from its background commands
import { expect, test } from 'claude-code/testing'
import { opensView, screenOf, screenStop, screenView } from './screen'

test('a card serves the screen its background command started, by name, however the runner is written, and none once that command is gone', () => {
  const cases: [string, string | undefined][] = [
    ['/Users/sam/mods/codopus/bin/screen fix-the-nose start', 'fix-the-nose'],
    ["'/Users/sam/My Code/mods/codopus/bin/screen' nose.2 start --size 1440x900", 'nose.2'],
    ['cd /repo && mods/codopus/bin/screen a_b start', 'a_b'],
    ['C:\\mods\\codopus\\bin\\screen nose start', 'nose'],
    // a screen's other commands, and other programs named screen, start none
    ['/Users/sam/mods/codopus/bin/screen fix-the-nose shot /tmp/a.png', undefined],
    ['/Users/sam/mods/codopus/bin/screen list', undefined],
    ['screen -S build start', undefined],
  ]
  for (const [cmd, name] of cases) expect([cmd, screenOf({ bg: [{ cmd }] })]).toEqual([cmd, name])
  expect(screenOf({ bg: [{ cmd: 'npm run dev' }, {}, { cmd: '/m/bin/screen nose start' }] })).toBe('nose')
  expect(screenOf({ bg: [] })).toBeUndefined()
  expect(screenOf(undefined)).toBeUndefined()
  expect(screenView('/m/bin/screen', 'nose', 'Fix the nose', false)).toEqual(['/m/bin/screen', 'nose', 'view', '--title', 'Fix the nose'])
  expect(screenView('/m/bin/screen', 'nose', 'Fix the nose', true)).toEqual(['/m/bin/screen', 'nose', 'view', '--control', '--title', 'Fix the nose'])
  expect(screenStop('/m/bin/screen', 'nose')).toEqual(['/m/bin/screen', 'nose', 'stop'])
  // A task's own command that opens the person's window onto its screen is told apart from its others
  for (const [cmd, isView] of [
    ['/Users/sam/mods/codopus/bin/screen nose view', true],
    ["'/Users/sam/My Code/mods/codopus/bin/screen' nose view --control --title Fix", true],
    ['/Users/sam/mods/codopus/bin/screen nose shot /tmp/view.png', false],
    ['/Users/sam/mods/codopus/bin/screen nose browser https://example.com/view', false],
  ] as const) expect([cmd, opensView(cmd)]).toEqual([cmd, isView])
})
