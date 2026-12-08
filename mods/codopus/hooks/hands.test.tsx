// hooks/hands.ts: what in a task's command or tool would type, press or bring an app in front on the person's own desktop
import { expect, test } from 'claude-code/testing'
import { handsOf, handsTool } from './hands'

test('a command that would type, press or bring an app in front on the desktop is found in each form it takes, its scripts too, and one that only names such things passes; computer use and Claude in Chrome are tools of the desktop, the browser pane is not', () => {
  const KEYSTROKE = 'a keystroke sent through AppleScript'
  const PRESS = 'a press through System Events'
  const FRONT = 'bringing an app in front'
  const POSTED = 'a key or mouse event posted from a script'
  const R = '/Users/sam/mods/codopus/bin/screen'
  const cases: [string, string[], string][] = [
    // 8 Dec: its keystrokes went into the person's own chat box, the app in front
    [`B=${R}; S=make-a-song-in-logic; osascript -e 'tell application id "com.apple.logic10" to activate'; $B $S click 560 260 2>&1 | tail -1; osascript -e 'tell application "System Events" to tell process "Logic Pro" to keystroke "86 1 1 1"' -e 'tell application "System Events" to key code 36'; sleep 1; $B $S shot /tmp/s21.png >/dev/null`, [], KEYSTROKE],
    [`osascript -e 'tell application "System Events" to keystroke "v" using command down'`, [], KEYSTROKE],
    [`osascript -e 'tell application "System Events" to click button "OK" of window 1 of process "Logic Pro"'`, [], PRESS],
    [`osascript -e 'tell application "Logic Pro" to activate'`, [], FRONT],
    [`osascript -e 'tell application "Logic Pro"' -e 'activate' -e 'end tell'`, [], FRONT],
    [`osascript -l JavaScript -e 'Application("System Events").keystroke("a")'`, [], KEYSTROKE],
    [`osascript <<'EOF'\ntell application "System Events"\n  key code 36\nend tell\nEOF`, [], KEYSTROKE],
    [`cat <<EOF | osascript\ntell application "Logic Pro" to activate\nEOF`, [], FRONT],
    [`echo 'tell application "System Events" to keystroke "a"' | osascript`, [], KEYSTROKE],
    [`python3 -c 'import Quartz; e = Quartz.CGEventCreateKeyboardEvent(None, 36, True); Quartz.CGEventPost(Quartz.kCGHIDEventTap, e)'`, [], POSTED],
    [`python3 - <<'EOF'\nimport pyautogui\npyautogui.click(560, 260)\nEOF`, [], POSTED],
    [`swift - <<EOF\nimport CoreGraphics\nCGEvent(keyboardEventSource: nil, virtualKey: 36, keyDown: true)?.post(tap: .cghidEventTap)\nEOF`, [], POSTED],
    ['cliclick c:560,260', [], 'cliclick'],
    ['eval "xdotool key Return"', [], 'xdotool'],
    [`bash -c "osascript -e 'tell application \\"System Events\\" to keystroke \\"a\\"'"`, [], KEYSTROKE],
    // the text of each script the command runs, by what it is
    ['osascript /tmp/bounce.applescript', ['tell application "System Events"\n\ttell process "Logic Pro"\n\t\tclick menu item "Bounce" of menu 1 of menu bar 1\n\tend tell\nend tell\n'], PRESS],
    ['python3 /tmp/press.py', ['import Quartz\ne = Quartz.CGEventCreateMouseEvent(None, Quartz.kCGEventLeftMouseDown, (560, 260), 0)\nQuartz.CGEventPost(Quartz.kCGHIDEventTap, e)\n'], POSTED],
    ['python3 /tmp/type.py', ['import subprocess\nsubprocess.run(["osascript", "-e", \'tell application "System Events" to keystroke "a"\'])\n'], KEYSTROKE],
    ['sh /tmp/go.sh', ['#!/bin/sh\n# press Return in Logic\nosascript -e \'tell application "System Events" to keystroke return\'\n'], KEYSTROKE],
    // what only names such things, reads with System Events or shows a notification passes
    ['grep -n keystroke file', [], ''],
    ['git commit -m "no keystroke leaves"', [], ''],
    [`git commit -m "$(cat <<'EOF'\nA task sends no keystroke: osascript -e 'keystroke' is refused\nEOF\n)"`, [], ''],
    ['cat main.swift', [], ''],
    ['rg CGEventPost', [], ''],
    ['swiftc main.swift', [], ''],
    ['echo "use osascript keystroke"', [], ''],
    [`${R} song key down && ${R} song click button Close; osascript -e 'display notification "x"'`, [], ''],
    [`source .venv/bin/activate && osascript -e 'display notification "done"'`, [], ''],
    [`osascript -e 'tell application "System Events" to get name of every window of process "Logic Pro"'`, [], ''],
    [`osascript -e 'tell application "System Events" to tell process "Logic Pro" to get value of text field 1 of window 1'`, [], ''],
    [`osascript -e 'tell application "System Events" to get enabled of menu item "Bounce" of menu 1 of menu bar 1 of process "Logic Pro"'`, [], ''],
    [`osascript -e 'tell application "System Events" to exists process "Logic Pro"'`, [], ''],
    [`osascript -e 'display dialog "Done"' -e 'do shell script "ls"'; osascript -e 'tell application "Finder" to reveal POSIX file "/tmp/a.png"'; osascript -e 'tell application "Music" to play'`, [], ''],
    [`cat > /tmp/press.applescript <<'EOF'\ntell application "System Events" to keystroke "a"\nEOF`, [], ''],
    [`tee /tmp/press.py <<'EOF' >/dev/null\nimport pyautogui\nEOF`, [], ''],
    ['python3 tool.py <<EOF\nkeystroke\nEOF', [], ''],
  ]
  for (const [command, scripts, what] of cases) expect([command, handsOf(command, scripts)]).toEqual([command, what])
  for (const [tool, kind] of [
    ['mcp__computer-use__left_click', 'desktop'],
    ['mcp__plugin_x_computer-use__type', 'desktop'],
    ['mcp__claude-in-chrome__computer', 'chrome'],
    ['mcp__Claude_in_Chrome__navigate', 'chrome'],
    ['mcp__Claude_Browser__click', ''],
    ['Bash', ''],
  ] as const) expect([tool, handsTool(tool)]).toEqual([tool, kind])
})
