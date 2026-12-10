import { expect, test } from 'claude-code/testing'

import { appOf, batteryOfLinux, batteryOfMac, batteryOfWindows, batteryShown, batterySvg, CHART_W, chartSvg, gpuOf, HISTORY_SPAN, leftText, claudeOf, figuresOf, footprintOf, gbText, isMemoryHigh, keptOf, meterOf, nextKept, pctText, rateText, rawOfLinux, rawOfMac, secondsOfTime, usageMac, usageSvg, USAGE_AMBER, USAGE_PURPLE } from './usage'

const GiB = 1024 ** 3
// A figure to six places, as two sums of tenths rarely meet exactly
const near = (n: number | undefined) => Math.round((n ?? NaN) * 1e6) / 1e6
// A Mac's look, as its commands print it: the app, a chat's engine under it, a command that chat started, and another app
const macLook = (o: { appCpu: string; shellCpu: string; otherCpu: string; disk: string; inBytes: number; outBytes: number; anon?: number; top?: string }) =>
  [
    '@@SELF@@ 1423',
    '@@PS@@',
    '    1     0  20000   1:00.00 /sbin/launchd',
    `  852     1 686704   ${o.appCpu} /Applications/Claude.app/Contents/MacOS/Claude`,
    '  932   852 1247440   0:10.00 /Applications/Claude.app/Contents/Frameworks/Claude Helper (Renderer).app/Contents/MacOS/Claude Helper (Renderer)',
    ' 1422   852    640   0:00.00 /Applications/Claude.app/Contents/Helpers/disclaimer',
    ' 1423  1422 1745264  29:03.86 /Users/sam/Library/Application Support/Claude/claude-code/2.1.325/x/claude.app/Contents/MacOS/claude',
    ` 5000  1423  52000   ${o.shellCpu} /bin/zsh`,
    `  700     1 400000   ${o.otherCpu} /Applications/Safari.app/Contents/MacOS/Safari`,
    '@@VM@@',
    'Mach Virtual Memory Statistics: (page size of 16384 bytes)',
    'Pages wired down:                             207303.',
    'Pages purgeable:                               42324.',
    `Anonymous pages:                             ${o.anon ?? 1583261}.`,
    'Pages occupied by compressor:                 125152.',
    '@@SYS@@',
    '68719476736',
    '10',
    '@@IO@@',
    '              disk0               disk4 ',
    '    KB/t xfrs   MB     KB/t xfrs   MB ',
    `   19.03 42547108 ${o.disk}   10.00 100 1.00 `,
    '@@NET@@',
    'Name       Mtu   Network       Address            Ipkts Ierrs     Ibytes    Opkts Oerrs     Obytes  Coll',
    'lo0        16384 <Link#1>                         25664     0    7582357    25664     0    7582357     0',
    'utun0      1380  <Link#18>                            0     0     900000        4     0     900000     0',
    `en0        1500  <Link#15>   02:00:00:00:00:01 14440816     0 ${o.inBytes} 21265608     0 ${o.outBytes}     0`,
    'en0        1500  fe80::1     fe80:15::1        14440816     - 99999999999 21265608     - 99999999999     -',
    ...(o.top ? ['@@TOP@@', 'Processes: 845 total', '', 'PID    MEM', o.top] : []),
    '',
  ].join('\n')

test('a Mac is read as Activity Monitor reads it: memory used, Claude the app with its chats and all they started', async () => {
  expect(usageMac(false)).not.toContain('top -l')
  // rusage_info_v6's disk bytes read and written, and its processor energy (ri_energy_nj; 41 is ri_pcycles), after the uuid
  expect(usageMac(false)).toContain('print(p,B[18],B[19],B[42])')
  expect(usageMac(true)).toContain('top -l 1 -stats pid,mem')
  expect(near(secondsOfTime('29:03.86'))).toBe(1743.86)
  expect(secondsOfTime('1-00:00:01')).toBe(86401)
  const raw = rawOfMac(macLook({ appCpu: '0:10.00', shellCpu: '0:00.00', otherCpu: '0:00.00', disk: '1000.00', inBytes: 1_000_000, outBytes: 2_000_000 }), 0)
  // App memory (anonymous less purgeable), wired and compressed, of 64 GB
  expect(raw?.memTotal).toBe(64 * GiB)
  expect(gbText(raw?.memUsed ?? 0)).toBe('29')
  expect(raw?.memUsed).toBe((1583261 - 42324 + 207303 + 125152) * 16384)
  // The app, its helper, its chat's engine and the shell that chat started; not Safari, not launchd
  expect(raw?.claude.sort()).toEqual(['1422', '1423', '5000', '852', '932'])
  // Only the Mac's own port counts, not the tunnel that carries the same bytes again
  expect(raw?.net).toEqual({ en0: 3_000_000 })
  expect(raw?.disk).toEqual({ disk0: 1000 * 1024 * 1024, disk4: 1024 * 1024 })
  // top's own memory of a process, where it was asked, in place of its resident memory
  expect(footprintOf('PID    MEM\n932    1097M\n1423   625M+\n852    435M-\n5000   1.5G\n')).toEqual({ '932': 1097 * 1024 ** 2, '1423': 625 * 1024 ** 2, '852': 435 * 1024 ** 2, '5000': 1.5 * GiB })
  const withTop = rawOfMac(macLook({ appCpu: '0:10.00', shellCpu: '0:00.00', otherCpu: '0:00.00', disk: '1000.00', inBytes: 0, outBytes: 0 }), 0, { '852': GiB, '932': GiB, '1422': 0, '1423': GiB })
  // The shell top had not seen counts by its resident memory
  expect(withTop?.claudeMem).toBe(3 * GiB + 52000 * 1024)
})

test('the figures come from two looks five seconds apart: the processor as a part of all its cores, Claude part of it, speeds a second', async () => {
  const first = nextKept(undefined, macLook({ appCpu: '0:10.00', shellCpu: '0:00.00', otherCpu: '0:00.00', disk: '1000.00', inBytes: 1_000_000, outBytes: 0, top: '852    435M' }), 0, false)
  // Memory is known at once; the rest only once there is a look before
  expect(first?.figures.cpu).toBeUndefined()
  expect(first?.footprint?.byPid).toEqual({ '852': 435 * 1024 ** 2 })
  const second = nextKept(first, macLook({ appCpu: '0:20.00', shellCpu: '0:05.00', otherCpu: '0:15.00', disk: '1050.00', inBytes: 6_000_000, outBytes: 5_000_000 }), 5000, false)
  const f = second?.figures
  // 10 cores for 5 s are 50 s; Claude used 15 of them (app 10, its shell 5), Safari 15
  expect(near(f?.cpu)).toBe(0.6)
  expect(near(f?.cpuClaude)).toBe(0.3)
  expect(near(f?.disk)).toBe((50 * 1024 * 1024) / 5)
  expect(f?.net).toBe(2_000_000)
  // top's memory is kept from the look before, for a minute
  expect(second?.footprint?.at).toBe(0)
  // A look too long after the last gives memory alone
  expect(nextKept(first, macLook({ appCpu: '0:20.00', shellCpu: '0:05.00', otherCpu: '0:15.00', disk: '1050.00', inBytes: 0, outBytes: 0 }), 600_000, false)?.figures.cpu).toBeUndefined()
  // A disk plugged in between two looks brings no speed of its own, and one taken out hides none of the others'
  const one = { at: 0, cpu: {}, claude: [], claudeMem: 0, memUsed: 1, memTotal: 2, ncpu: 1, disk: { disk0: 100 }, net: { en0: 0 } }
  expect(figuresOf(one, { ...one, at: 1000, disk: { disk0: 150, disk6: 9e12 } }).disk).toBe(50)
  expect(figuresOf({ ...one, disk: { disk0: 100, disk6: 9e12 } }, { ...one, at: 1000, disk: { disk0: 150 } }).disk).toBe(50)
  // top is asked once a minute whether or not it answers
  expect(nextKept(first, macLook({ appCpu: '0:20.00', shellCpu: '0:05.00', otherCpu: '0:15.00', disk: '1050.00', inBytes: 0, outBytes: 0 }), 5000, false, true)?.topAt).toBe(5000)
  expect(second?.topAt).toBeUndefined()
  // A process that started between the looks counts all its time; one whose number came back with less time is new too
  const a = { at: 0, cpu: { '1': 100 }, claude: ['1'], claudeMem: 0, memUsed: 1, memTotal: 2, ncpu: 2, disk: {}, net: {} }
  expect(near(figuresOf(a, { ...a, at: 10_000, cpu: { '1': 2, '2': 4 } }).cpu)).toBe(0.3)
  expect(near(figuresOf(a, { ...a, at: 10_000, cpu: { '1': 2, '2': 4 } }).cpuClaude)).toBe(0.1)
  // The shared file is read back as it was written, and anything else is no state
  expect(near(keptOf(JSON.stringify(second))?.figures.cpu)).toBe(0.6)
  expect(keptOf('{"at":1}')).toBeUndefined()
  // A file left by the version that kept one total for all disks is no state
  expect(keptOf(JSON.stringify({ ...second, raw: { ...second?.raw, disk: 5 } }))).toBeUndefined()
  expect(keptOf('not json')).toBeUndefined()
  // Each look adds its figures to the last ten minutes the charts draw, so the charts take no look of their own: older ones go
  expect(second?.history?.map(p => [p.at, p.cpu?.map(near)])).toEqual([[0, undefined], [5000, [0.6, 0.3]]])
  expect(second?.history?.[1]?.mem?.[0]).toBe(Math.round((f!.memUsed / f!.memTotal) * 1000) / 1000)
  const later = nextKept(second, macLook({ appCpu: '0:30.00', shellCpu: '0:05.00', otherCpu: '0:15.00', disk: '1050.00', inBytes: 6_000_000, outBytes: 5_000_000 }), 5000 + HISTORY_SPAN, false)
  expect(later?.history?.map(p => p.at)).toEqual([5000, 5000 + HISTORY_SPAN])
  expect(keptOf(JSON.stringify(second))?.history?.length).toBe(2)
  expect(keptOf(JSON.stringify({ ...second, history: 'x' }))?.history).toBeUndefined()
  // The chart: the newest look at its right edge, Claude's part in purple over the whole, a gap where no look was had, and nothing
  // for a single look
  const minute = 60_000
  const svg = chartSvg([[0, 0.5, 0.25], [5000, 1, 0.5], [5 * minute, 0.2, 0], [5 * minute + 5000, 0.2, 0]], 5 * minute + 5000, 1)?.source ?? ''
  expect(svg.match(/<path /g)?.length).toBe(4)
  expect(svg).toContain(`fill="${USAGE_PURPLE}"`)
  expect(svg).toContain(`L${CHART_W} `)
  expect(chartSvg([[0, 1, 0]], 0, 1)).toBeUndefined()
  // On battery the looks come every 30 s and a little more: they are one area, not each look a thin spike over nothing
  expect(chartSvg([[0, 0.5, 0], [30_100, 0.4, 0], [60_300, 0.6, 0], [90_400, 0.5, 0]], 90_400, 1)?.source.match(/<path /g)?.length).toBe(1)
})

test('Linux is read from /proc: the processor from its own counts, memory as available says, whole disks and real ports only', async () => {
  const look = (o: { claudeTicks: number; otherTicks: number; idle: number; busy: number; sectors: number; rx: number }) =>
    [
      '@@SELF@@ 300',
      '@@STAT@@',
      `/proc/1/stat:1 (systemd) S 0 1 1 0 -1 4194560 0 0 0 0 100 50 0 0 20 0 1 0 1 1000 2000 0`,
      `/proc/300/stat:300 (claude) S 1 300 300 0 -1 4194560 0 0 0 0 ${o.claudeTicks} 0 0 0 20 0 1 0 1 1000 2000 0`,
      `/proc/301/stat:301 (python3 (x)) R 300 300 300 0 -1 4194560 0 0 0 0 ${o.claudeTicks} 0 0 0 20 0 1 0 1 1000 2000 0`,
      `/proc/400/stat:400 (postgres) S 1 400 400 0 -1 4194560 0 0 0 0 ${o.otherTicks} 0 0 0 20 0 1 0 1 1000 2000 0`,
      '@@STATM@@',
      '/proc/300/statm:100000 50000 10000 1 0 1 0',
      '/proc/301/statm:100000 30000 5000 1 0 1 0',
      '/proc/400/statm:100000 90000 1000 1 0 1 0',
      '@@SYS@@',
      '4096',
      '100',
      `cpu  ${o.busy} 0 0 ${o.idle} 0 0 0 0 0 0`,
      '@@MEM@@',
      'MemTotal:       16000000 kB',
      'MemFree:         1000000 kB',
      'MemAvailable:    6000000 kB',
      '@@DISK@@',
      `   8       0 sda 100 0 ${o.sectors} 0 50 0 ${o.sectors} 0 0 0 0`,
      `   8       1 sda1 100 0 ${o.sectors} 0 50 0 ${o.sectors} 0 0 0 0`,
      `   7       0 loop0 100 0 99999 0 50 0 99999 0 0 0 0`,
      '@@NET@@',
      'Inter-|   Receive                                                |  Transmit',
      ' face |bytes    packets errs drop fifo frame compressed multicast|bytes    packets errs drop fifo colls carrier compressed',
      `    lo: 999999 1 0 0 0 0 0 0 999999 1 0 0 0 0 0 0`,
      `  eth0: ${o.rx} 1 0 0 0 0 0 0 1000 1 0 0 0 0 0 0`,
      `tailscale0: 777777 1 0 0 0 0 0 0 777777 1 0 0 0 0 0 0`,
      '',
    ].join('\n')
  const a = rawOfLinux(look({ claudeTicks: 100, otherTicks: 100, idle: 1000, busy: 1000, sectors: 1000, rx: 1000 }), 0)
  expect(a?.claude.sort()).toEqual(['300', '301'])
  expect(a?.memUsed).toBe(10_000_000 * 1024)
  // Each of Claude's processes counts its resident memory less what it shares
  expect(a?.claudeMem).toBe((40000 + 25000) * 4096)
  const b = rawOfLinux(look({ claudeTicks: 200, otherTicks: 300, idle: 1400, busy: 1600, sectors: 3000, rx: 11000 }), 2000)
  const f = figuresOf(a, b!)
  // 1000 ticks passed on all cores, 600 busy; Claude's two processes 200 of them
  expect(near(f.cpu)).toBe(0.6)
  expect(near(f.cpuClaude)).toBe(0.2)
  expect(f.disk).toBe((2000 + 2000) * 512 / 2)
  expect(f.net).toBe(5000)
})

test('the figures read short, a meter keeps a small part in sight, and memory past nine tenths turns amber', async () => {
  expect([gbText(3.4 * GiB), gbText(30.2 * GiB), gbText(2 * GiB)]).toEqual(['3.4', '30', '2'])
  expect(rateText(62_400_000)).toEqual(['62', 'MB/s'])
  expect(rateText(1_040_000)).toEqual(['1', 'MB/s'])
  expect(rateText(2_150_000)).toEqual(['2', 'MB/s'])
  expect(rateText(960_000)).toEqual(['1', 'MB/s'])
  expect(rateText(240_000)).toEqual(['0.2', 'MB/s'])
  expect(rateText(20_000)).toEqual(['0', 'MB/s'])
  expect(rateText(999_700_000)).toEqual(['1', 'GB/s'])
  expect(rateText(3_100_000_000)).toEqual(['3.1', 'GB/s'])
  expect(pctText(0.404)).toBe('40')
  // Claude's 3.4 of 64 GB is still one step of eighteen; nothing in use is no step
  expect(meterOf(3.4 / 64, 30 / 64, 18)).toEqual({ mine: 1, rest: 7 })
  expect(meterOf(0, 0, 4)).toEqual({ mine: 0, rest: 0 })
  expect(meterOf(1, 1, 4)).toEqual({ mine: 4, rest: 0 })
  expect(isMemoryHigh({ memUsed: 58 * GiB, memTotal: 64 * GiB, memClaude: 0 })).toBe(true)
  expect(isMemoryHigh({ memUsed: 57 * GiB, memTotal: 64 * GiB, memClaude: 0 })).toBe(false)
  const calm = usageSvg('memory', { claude: 0.05, used: 0.5 })
  expect(calm.source).toContain(USAGE_PURPLE)
  expect(calm.source).not.toContain(USAGE_AMBER)
  expect(usageSvg('memory', { claude: 0.05, used: 0.95, isHigh: true }).source).toContain(USAGE_AMBER)
  expect(usageSvg('net').width).toBeLessThan(calm.width)
})

test('the battery is taken as the system says it: the Mac own battery only, a time only when one is given, a Linux laptop without a time', async () => {
  const mac = (line: string) => `Now drawing from 'Battery Power'\n -InternalBattery-0 (id=22872163)\t${line} present: true\n`
  expect(batteryOfMac(mac('85%; discharging; 4:12 remaining'))).toEqual({ pct: 85, state: 'battery', left: 252 })
  expect(batteryOfMac(mac('85%; discharging; (no estimate)'))).toEqual({ pct: 85, state: 'battery' })
  expect(batteryOfMac(mac('62%; charging; 1:05 remaining'))).toEqual({ pct: 62, state: 'charging', left: 65 })
  expect(batteryOfMac(mac('99%; finishing charge; 0:05 remaining'))).toEqual({ pct: 99, state: 'charging', left: 5, finishing: true })
  expect(batteryOfMac(mac('100%; charged; 0:00 remaining'))).toEqual({ pct: 100, state: 'plugged' })
  expect(batteryOfMac(mac('80%; AC attached; not charging'))).toEqual({ pct: 80, state: 'plugged' })
  expect(batteryOfMac(mac('0%; charging; (no estimate)'))).toEqual({ pct: 0, state: 'charging' })
  // A wording not known here is told by where the power comes from
  expect(batteryOfMac(mac('70%; some new word; (no estimate)'))).toEqual({ pct: 70, state: 'battery' })
  expect(batteryOfMac(` -InternalBattery-0 (id=1)\t70%; some new word; 1:00 remaining present: true`)).toEqual({ pct: 70, state: 'unknown' })
  // A desktop: no battery, and a UPS it is plugged into is not its own
  expect(batteryOfMac("Now drawing from 'AC Power'\n")).toBeUndefined()
  expect(batteryOfMac("Now drawing from 'AC Power'\n -CP1500PFCLCDa (id=1)\t100%; charged; 0:00 remaining present: true\n")).toBeUndefined()
  expect(leftText(252)).toBe('4h 12m')
  expect(leftText(65)).toBe('1h 05m')
  expect(leftText(5)).toBe('5m')
  const sys = (rows: Record<string, Record<string, string>>) => Object.entries(rows).flatMap(([name, f]) => Object.entries(f).map(([k, v]) => `/sys/class/power_supply/${name}/${k}:${v}`)).join('\n')
  expect(batteryOfLinux(sys({ AC: { type: 'Mains' }, BAT0: { type: 'Battery', capacity: '57', status: 'Discharging' } }))).toEqual({ pct: 57, state: 'battery' })
  expect(batteryOfLinux(sys({ BAT1: { type: 'Battery', capacity: '40', status: 'Charging' } }))).toEqual({ pct: 40, state: 'charging' })
  expect(batteryOfLinux(sys({ BAT0: { type: 'Battery', capacity: '100', status: 'Full' } }))).toEqual({ pct: 100, state: 'plugged' })
  // A state the system does not name is not taken as on power; two batteries read as one
  expect(batteryOfLinux(sys({ BAT0: { type: 'Battery', capacity: '70', status: 'Unknown' } }))).toEqual({ pct: 70, state: 'unknown' })
  expect(batteryOfLinux(sys({ BAT0: { type: 'Battery', capacity: '10', status: 'Not charging' }, BAT1: { type: 'Battery', capacity: '90', status: 'Discharging' } }))).toEqual({ pct: 50, state: 'battery' })
  // A server, and a wireless mouse's battery
  expect(batteryOfLinux('')).toBeUndefined()
  expect(batteryOfLinux(sys({ 'hidpp_battery_0': { type: 'Battery', scope: 'Device', capacity: '90', status: 'Discharging' } }))).toBeUndefined()
  // Windows: its state by number, a time only on battery (on power it says 71582788), and none on a desktop
  expect(batteryOfWindows('85 1 252')).toEqual({ pct: 85, state: 'battery', left: 252 })
  expect(batteryOfWindows('9 4 71582788')).toEqual({ pct: 9, state: 'battery' })
  expect(batteryOfWindows('62 6 71582788')).toEqual({ pct: 62, state: 'charging' })
  expect(batteryOfWindows('80 2 71582788')).toEqual({ pct: 80, state: 'plugged' })
  expect(batteryOfWindows('100 3 ')).toEqual({ pct: 100, state: 'plugged' })
  expect(batteryOfWindows('70 11 0')).toEqual({ pct: 70, state: 'unknown' })
  expect(batteryOfWindows('')).toBeUndefined()
})

test('the battery as the bar shows it never puts a time beside a charge the system calls full while charging, or empty on battery', async () => {
  const mac = (from: string, line: string) => batteryOfMac(`Now drawing from '${from}'\n -InternalBattery-0 (id=1)\t${line} present: true\n`)!
  // What this Mac reported: 100% (the cells at 95%), still charging, "finishing charge", 0:36 to full
  const finishing = mac('AC Power', '100%; finishing charge; 0:36 remaining')
  expect(finishing).toEqual({ pct: 100, state: 'charging', left: 36, finishing: true })
  expect(batteryShown(finishing)).toEqual({ pct: 100, state: 'charging', finishing: true })
  expect(batteryShown(mac('AC Power', '100%; charging; 0:12 remaining'))).toEqual({ pct: 100, state: 'charging' })
  expect(batteryShown(mac('Battery Power', '0%; discharging; 0:09 remaining'))).toEqual({ pct: 0, state: 'battery' })
  // A time beside a charge that is not full or empty stays as the system gives it
  expect(batteryShown(mac('AC Power', '99%; finishing charge; 0:05 remaining'))).toEqual({ pct: 99, state: 'charging', left: 5, finishing: true })
  expect(batteryShown(mac('Battery Power', '100%; discharging; 9:41 remaining'))).toEqual({ pct: 100, state: 'battery', left: 581 })
  expect(batteryShown(mac('AC Power', '0%; charging; 2:10 remaining'))).toEqual({ pct: 0, state: 'charging', left: 130 })
  // The icon: a bolt while it finishes the charge, a plug when held on power and not charging
  expect(batterySvg(finishing).source).toContain('M4.2 2.5')
  expect(batterySvg(mac('AC Power', '80%; AC attached; not charging')).source).toContain('M1 5.4h5')
  // Two Linux batteries on average are never rounded up to full while one is not, nor down to empty while one is not
  const sys = (rows: Record<string, Record<string, string>>) => Object.entries(rows).flatMap(([name, f]) => Object.entries(f).map(([k, v]) => `/sys/class/power_supply/${name}/${k}:${v}`)).join('\n')
  expect(batteryOfLinux(sys({ BAT0: { type: 'Battery', capacity: '100', status: 'Full' }, BAT1: { type: 'Battery', capacity: '99', status: 'Charging' } }))).toEqual({ pct: 99, state: 'charging' })
  expect(batteryOfLinux(sys({ BAT0: { type: 'Battery', capacity: '0', status: 'Discharging' }, BAT1: { type: 'Battery', capacity: '1', status: 'Discharging' } }))).toEqual({ pct: 1, state: 'battery' })
})

test('the graphics processor: the Mac busiest accelerator, Linux GPUs on average, none when nothing answers', async () => {
  expect(gpuOf('"Device Utilization %"=62\n', false)).toBe(0.62)
  expect(gpuOf('', false)).toBeUndefined()
  expect(gpuOf('40\n80\n', true)).toBe(0.6)
  expect(gpuOf('[N/A]\n', true)).toBeUndefined()
  expect(gpuOf('', true)).toBeUndefined()
})

test('programs are named as a person knows them: the app, Claude Code\'s engine under its version number as Claude', async () => {
  expect(appOf('/Applications/Safari.app/Contents/MacOS/Safari')).toBe('Safari')
  expect(appOf('/Users/sam/.local/share/claude/versions/2.1.325')).toBe('Claude')
  expect(appOf('2.1.325')).toBe('Claude')
  expect(appOf('/Applications/Claude.app/Contents/Frameworks/Claude Helper.app/Contents/MacOS/Claude Helper')).toBe('Claude')
  expect(appOf('/usr/bin/python3')).toBe('python3')
  expect(appOf('/opt/tool/1.2.3')).toBe('1.2.3')
})

test("Claude's own part, where the Mac tells each process's: of the graphics processor, the disk, the network, and the power its processors draw", async () => {
  // The renderer (932, under the app) draws with the graphics processor; Safari too. A process of another user gives no rusage
  const own = (o: { gpu932: number; gpu700: number; in932: number; out932: number; in700: number; disk1423: number; disk700: number; nj1423: number; load: number | string }) =>
    [
      '@@GPU@@',
      '"Device Utilization %"=50',
      '@@POWER@@',
      typeof o.load === 'string' ? o.load : `"SystemLoad"=${o.load}`,
      '@@GPUP@@',
      `      "AppUsage" = ({"API"="Metal","accumulatedGPUTime"=${o.gpu932 - 100},"lastSubmittedTime"=1},{"API"="Metal","accumulatedGPUTime"=100})`,
      '      "IOUserClientCreator" = "pid 932, Claude Helper (Renderer)"',
      '      "AppUsage" = ()',
      '      "IOUserClientCreator" = "pid 852, Claude"',
      `      "AppUsage" = ({"API"="Metal","accumulatedGPUTime"=${o.gpu700}})`,
      '      "IOUserClientCreator" = "pid 700, Safari"',
      '@@NETP@@',
      ',bytes_in,bytes_out,',
      `Claude Helper (Renderer).932,${o.in932},${o.out932},`,
      `Safari.700,${o.in700},0,`,
      '@@RU@@',
      `1423 ${o.disk1423} 0 ${o.nj1423}`,
      `700 ${o.disk700} 0 1`,
      '',
    ].join('\n')
  const look = { appCpu: '0:10.00', shellCpu: '0:00.00', otherCpu: '0:00.00', disk: '1000.00', inBytes: 0, outBytes: 0 }
  const first = nextKept(undefined, `${macLook(look)}${own({ gpu932: 1e9, gpu700: 1e9, in932: 0, out932: 0, in700: 0, disk1423: 0, disk700: 0, nj1423: 0, load: 98316 })}`, 0, false)
  const second = nextKept(first, `${macLook(look)}${own({ gpu932: 2e9, gpu700: 4e9, in932: 5e6, out932: 1e6, in700: 9e6, disk1423: 10e6, disk700: 50e6, nj1423: 38e9, load: 98316 })}`, 5000, false)
  const f = second?.figures
  // Of all clients' graphics time Claude's renderer had a quarter, of a device half busy
  expect(near(f?.gpuClaude)).toBe(0.125)
  // Claude's own speeds, a second: only its processes, not Safari's
  expect(f?.diskClaude).toBe(2e6)
  expect(f?.netInClaude).toBe(1e6)
  expect(f?.netOutClaude).toBe(2e5)
  // 38 joules over five seconds is 7.6 W of the 98 W the Mac draws
  expect(near(f?.wattsClaude)).toBe(7.6)
  expect(near(f?.watts)).toBe(98.316)
  // The gauge writes numbers below zero as unsigned 64-bit ones. Its system load is off on battery (below zero, which once showed
  // 18446744073709544 W, or 2 W of a 69 W draw) and counts the charging on the charger (82 W while the Mac drew 19 W and the battery
  // took 69 W, 25 Nov), so the battery's voltage times its current is what goes in or out of it, and the Mac draws what the charger
  // gives less that; a draw no Mac makes shows none. The charger's own watts are what it can give
  const u = (n: number) => (2n ** 64n + BigInt(n)).toString()
  const battery = (load: string, mv: number, ma: string) => `"Voltage"=20000\n"SystemLoad"=${load}\n"SystemPowerIn"=0\n"Voltage" = ${mv}\n"InstantAmperage" = ${ma}`
  const charger = (load: string, ma = '1200', powerIn = 95000) => `"Watts"=94\n"Watts"=60\n"SystemLoad"=${load}\n"SystemPowerIn"=${powerIn}\n"Voltage" = 12500\n"InstantAmperage" = ${ma}`
  for (const [load, watts, battIn, powerIn, adapter] of [
    [battery(u(-7552), 12203, u(-5552)), 67.751056, -67.751056, undefined, undefined],
    [battery('2095', 12156, u(-5709)), 69.398604, -69.398604, undefined, undefined],
    [battery('2095', 12156, '1200'), undefined, 14.5872, undefined, undefined],
    [charger('80000'), 80, 15, 95, 94],
    // Charging hard: the system load says 82 W
    ['"Watts"=94\n"SystemLoad"=81580\n"SystemPowerIn"=87753\n"Voltage" = 11792\n"InstantAmperage" = 5842', 18.864136, 68.888864, 87.753, 94],
    // On the charger and still draining: the Mac draws more than the charger gives
    [charger(u(-3000), u(-2000)), 120, -25, 95, 94],
    [charger('5000000', '1200', 5_000_000), undefined, 15, undefined, undefined],
    ['"SystemLoad"=0', undefined, undefined, undefined, undefined],
  ] as [string, ...(number | undefined)[]][]) {
    const odd = nextKept(first, `${macLook(look)}${own({ gpu932: 2e9, gpu700: 4e9, in932: 0, out932: 0, in700: 0, disk1423: 0, disk700: 0, nj1423: 0, load })}`, 5000, false)?.figures
    const n = (v: number | undefined) => (v === undefined ? undefined : near(v))
    expect([load, n(odd?.watts), n(odd?.battIn), n(odd?.powerIn), odd?.adapter]).toEqual([load, watts, battIn, powerIn, adapter])
  }
  // A Mac that tells none of it shows none
  const bare = nextKept(nextKept(undefined, macLook(look), 0, false), macLook(look), 5000, false)?.figures
  expect([bare?.gpuClaude, bare?.diskClaude, bare?.netInClaude, bare?.wattsClaude, bare?.watts]).toEqual([undefined, undefined, undefined, undefined, undefined])
})

// A look with each process's process group, as the bar now asks ps for it: the app and its chat; a script a chat left running
// with nohup, whose shell has ended (launchd took it in, its group's leader gone), and the Python it runs; a crash reporter an app
// left the same way; a job left running from a terminal, which leads its own group; and the whole Mac's processor and graphics
// energy, with each process's own
const leftLook = (o: { nj1423: number; nj9001: number; nj9100?: number; cpuNj: number; gpuNj: number; gpu932: number; gpu408: number; energyAll?: boolean }) =>
  [
    '@@SELF@@ 1423',
    '@@PS@@',
    '    1     0  20000   1:00.00     1 /sbin/launchd',
    '  852     1 686704   0:10.00   852 /Applications/Claude.app/Contents/MacOS/Claude',
    '  932   852 1247440   0:10.00   852 /Applications/Claude.app/Contents/Frameworks/Claude Helper (Renderer).app/Contents/MacOS/Claude Helper (Renderer)',
    ' 1423   852 1745264   1:00.00  1423 /Users/sam/Library/Application Support/Claude/claude-code/2.1.325/x/claude.app/Contents/MacOS/claude',
    '  408     1 200000   1:00.00   408 /System/Library/PrivateFrameworks/SkyLight.framework/Resources/WindowServer',
    ' 9000     1  52000   0:00.00  8990 /bin/bash',
    ' 9001  9000 400000   0:30.00  8990 /opt/homebrew/bin/python3',
    ...(o.nj9100 !== undefined ? [' 9100  9000 100000   0:01.00  8990 /usr/local/bin/ffmpeg'] : []),
    ' 1151     1  10000   0:00.00  1143 /Applications/Slack.app/Contents/Frameworks/Electron Framework.framework/Helpers/chrome_crashpad_handler',
    ' 7000     1  30000   0:05.00  7000 /usr/local/bin/rsync',
    ' 9200     1  30000   0:05.00  9190 /Applications/Xcode.app/Contents/Developer/Library/Frameworks/Python3.framework/Versions/3.9/Resources/Python.app/Contents/MacOS/Python',
    '@@VM@@',
    'Mach Virtual Memory Statistics: (page size of 16384 bytes)',
    'Anonymous pages:                             1583261.',
    '@@SYS@@',
    '68719476736',
    '18',
    '@@GPU@@',
    '"Device Utilization %"=60',
    '@@GPUP@@',
    `      "AppUsage" = ({"API"="Metal","accumulatedGPUTime"=${o.gpu932}})`,
    '      "IOUserClientCreator" = "pid 932, Claude Helper (Renderer)"',
    `      "AppUsage" = ({"API"="Metal","accumulatedGPUTime"=${o.gpu408}})`,
    '      "IOUserClientCreator" = "pid 408, WindowServer"',
    '@@RU@@',
    `1423 0 0 ${o.nj1423}`,
    `9001 0 0 ${o.nj9001}`,
    ...(o.nj9100 !== undefined ? [`9100 0 0 ${o.nj9100}`] : []),
    '7000 0 0 5000000000',
    `E ${o.cpuNj} ${o.gpuNj}`,
    '',
  ].join('\n')

test('work a chat left running after its command ended is Claude\'s; an app\'s crash reporter and a terminal\'s job are not', async () => {
  const raw = rawOfMac(leftLook({ nj1423: 0, nj9001: 0, cpuNj: 0, gpuNj: 0, gpu932: 0, gpu408: 0 }), 0)
  // The Mac's own python3, which runs from Xcode, left running too
  expect(new Set(raw?.claude)).toEqual(new Set(['852', '932', '1423', '9000', '9001', '9200']))
  // A look from before the process group was asked for still reads, and takes no left work
  const old = rawOfMac(macLook({ appCpu: '0:10.00', shellCpu: '0:00.00', otherCpu: '0:00.00', disk: '1000.00', inBytes: 0, outBytes: 0 }), 0)
  expect(old?.claude).toContain('5000')
  expect(usageMac(false)).toContain('ps -axo pid=,ppid=,rss=,time=,pgid=,comm=')
})

test('Claude\'s watts count every process of its work, one started between two looks from its start, never past the processors', async () => {
  const first = nextKept(undefined, leftLook({ nj1423: 10e9, nj9001: 50e9, cpuNj: 1000e9, gpuNj: 100e9, gpu932: 1e9, gpu408: 1e9 }), 0, false)
  // Five seconds on: the chat used 25 J, the left script 50 J, an ffmpeg it started since 10 J; the processors 150 J in all, the
  // graphics processor 6.5 J, a fifth of its busy time Claude's renderer's and the rest the screen's drawing
  const second = nextKept(first, leftLook({ nj1423: 35e9, nj9001: 100e9, nj9100: 10e9, cpuNj: 1150e9, gpuNj: 106.5e9, gpu932: 1.2e9, gpu408: 1.8e9 }), 5000, false)
  const f = second?.figures
  expect(near(f?.wattsClaude)).toBe(17)
  expect(near(f?.wattsCpu)).toBe(30)
  expect(near(f?.wattsGpu)).toBe(1.3)
  // Claude's graphics power is its share of the busy time times what the graphics processor drew: an estimate
  expect(near(f?.wattsGpuClaude)).toBe(0.26)
  expect(near(f?.gpuClaude)).toBe(0.12)
  expect(f?.gpuTop?.map(([name, n]) => [name, near(n)])).toEqual([['WindowServer', 0.48], ['Claude', 0.12]])
  // Never more than all the processors drew
  const over = nextKept(first, leftLook({ nj1423: 35e9, nj9001: 100e9, nj9100: 10e9, cpuNj: 1010e9, gpuNj: 100e9, gpu932: 1e9, gpu408: 1e9 }), 5000, false)
  expect(near(over?.figures.wattsClaude)).toBe(2)
  // Against a look kept by an earlier version, which held Claude's processes alone, only what was in both is counted
  const kept = first ? { ...first, raw: { ...first.raw, energyAll: undefined, energyBy: { '1423': 10e9, '9001': 50e9 } } } : undefined
  expect(near(nextKept(kept, leftLook({ nj1423: 35e9, nj9001: 100e9, nj9100: 10e9, cpuNj: 1150e9, gpuNj: 106.5e9, gpu932: 1.2e9, gpu408: 1.8e9 }), 5000, false)?.figures.wattsClaude)).toBe(15)
  // A Mac with no energy counters of its own gives no whole
  const bare = nextKept(nextKept(undefined, leftLook({ nj1423: 0, nj9001: 0, cpuNj: 0, gpuNj: 0, gpu932: 0, gpu408: 0 }).replace(/^E .*$/m, ''), 0, false), leftLook({ nj1423: 5e9, nj9001: 0, cpuNj: 0, gpuNj: 0, gpu932: 0, gpu408: 0 }).replace(/^E .*$/m, ''), 5000, false)?.figures
  expect([bare?.wattsCpu, bare?.wattsGpu, bare?.wattsGpuClaude]).toEqual([undefined, undefined, undefined])
  expect(near(bare?.wattsClaude)).toBe(1)
  // On battery: lean looks every half minute read the whole Mac's power each time, and the whole look a little over two minutes
  // on still counts Claude's power against the last whole one
  const lean = (load: number) => `${leftLook({ nj1423: 0, nj9001: 0, cpuNj: 0, gpuNj: 0, gpu932: 0, gpu408: 0 }).replace(/@@RU@@[\s\S]*$/, '@@LEAN@@\n')}@@POWER@@\n"SystemLoad"=${load}\n`
  const whole = nextKept(undefined, `${leftLook({ nj1423: 10e9, nj9001: 50e9, cpuNj: 1000e9, gpuNj: 100e9, gpu932: 1e9, gpu408: 1e9 })}@@POWER@@\n"SystemLoad"=20000\n`, 600_000, false)
  const looks = [whole]
  for (const [at, load] of [[630_100, 6000], [660_200, 7000], [690_300, 8000]] as const) looks.push(nextKept(looks[looks.length - 1], lean(load), at, false))
  expect(looks.slice(1).map(k => k?.figures.watts)).toEqual([6, 7, 8])
  const after = nextKept(looks[looks.length - 1], `${leftLook({ nj1423: 35e9, nj9001: 100e9, nj9100: 10e9, cpuNj: 1150e9, gpuNj: 106.5e9, gpu932: 1.2e9, gpu408: 1.8e9 })}@@POWER@@\n"SystemLoad"=9000\n`, 720_400, false)
  expect(near(after?.figures.wattsClaude)).toBe(near(85 / 120.4))
})

test('the look reads the whole processors\' and graphics processor\'s energy from IOReport, and the heat from the SMC, with no admin and no prompt', async () => {
  expect(usageMac(false)).toContain('IOReportCopyChannelsInGroup')
  expect(usageMac(false)).toContain('print("E",E["CPU Energy"],E["GPU Energy"])')
  expect(usageMac(false)).not.toMatch(/powermetrics|sudo/)
  // The sensors are searched for only when no look found them before; once found they are given to the look, and anything else is not
  expect(usageMac(false)).toContain('AppleSMC')
  expect(usageMac(false)).toMatch(/except Exception:pass' '' 2>\/dev\/null/)
  expect(usageMac(false, true, '', 'Tp00,Tg08')).toMatch(/except Exception:pass' Tp00,Tg08 2>\/dev\/null/)
  expect(usageMac(false, true, '', '-')).toMatch(/except Exception:pass' - 2>\/dev\/null/)
  expect(usageMac(false, true, '', 'Tp00;rm -rf ~')).toMatch(/except Exception:pass' '' 2>\/dev\/null/)
  // The sensors one look found are kept for the next, which reads only those; the heat as it was read
  const found = nextKept(undefined, `${macLook({ appCpu: '0:10.00', shellCpu: '0:00.00', otherCpu: '0:00.00', disk: '1000.00', inBytes: 0, outBytes: 0 })}@@POWER@@\n"Temperature" = 3075\n@@RU@@\nK Tp00,Tg08\nH cpu 51.4 49.5\nH gpu 48.2 47.6\nH level 0\nH ssd 35.0\n`, 0, false)
  expect(found?.raw.heatKeys).toBe('Tp00,Tg08')
  expect(found?.figures.heat).toEqual({ cpu: 51.4, cpuAvg: 49.5, gpu: 48.2, gpuAvg: 47.6, level: 0, ssd: 35, battery: 30.75 })
  expect(nextKept(found, macLook({ appCpu: '0:10.00', shellCpu: '0:00.00', otherCpu: '0:00.00', disk: '1000.00', inBytes: 0, outBytes: 0 }), 5000, false)?.raw.heatKeys).toBe('Tp00,Tg08')
})
