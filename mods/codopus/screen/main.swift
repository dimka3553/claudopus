// A task's own screen on a Mac: a virtual display out of the person's sight, where the task opens a browser and apps,
// clicks, types and takes pictures without moving the person's mouse, keyboard focus or windows. bin/screen runs it.
//   screen NAME start [--size WxH]   makes the screen and serves it until stopped; the screen goes when this program ends
//   screen NAME <verb> ...           asks the serving program over its socket (see `usage` below)
// It is used as a computer is: what is on it is seen through screen recording, and every app on it gets the clicks, keys and
// scrolls a mouse and keyboard would give it, sent to that app alone, so the person's own mouse, keyboard and app in front
// stay theirs: the browser a real mouse's press, drag and wheel at the very spot (see "A hand's mouse"), a Mac app a press
// through the accessibility interface. The browser is a normal Google Chrome with a
// profile of its own that keeps its sign-ins from task to task, started with no remote debugging and no automation switch, so
// sites (Google's sign-in, captchas) see the browser it is. The person's window onto the screen (view) shows it live over
// everything on their display, full-screen apps too; with control taken their clicks, scrolls and drags there are the Mac's own
// at the matching point of the screen, and their keys go to the screen's app in front. Nothing ever leaves the screen.
import AppKit
import CoreGraphics
import Darwin
import IOKit.pwr_mgt
import ScreenCaptureKit
import Vision

setvbuf(stdout, nil, _IOLBF, 0)

let usage = """
screen NAME start [--size WxH]      make the screen (1280x800) and serve it; run this in the background, it ends with `stop`
screen NAME shot OUT.png            a picture of the whole screen
screen NAME browser [URL] [--new]   open its browser there (your own Chrome, your sign-ins), or go to URL (--new: a new tab)
screen NAME app APP [ARG...]        open an app there, by name or path
screen NAME look [WORDS] [--wait S]  read what is on the screen as a screen reader does: each button, link, field, choice and
                                    line of words with its name, how it stands and where it is, frames of other sites too;
                                    WORDS keeps the lines that hold them (--wait S: for up to S seconds, until one shows)
screen NAME click X Y [--right] [--double]   in its browser a real mouse press at that spot, whatever is there
                                    (--pointer: with the person's pointer, borrowed for a moment; --reader: as a screen reader)
screen NAME click WORDS             the same press on the part `look` reads by that name, as in: click Continue, click button Close
screen NAME move X Y
screen NAME drag X1 Y1 X2 Y2 [--pointer]     --pointer for a slider or a drop the page did not take
screen NAME scroll X Y DY [DX]      turn the wheel at X Y by DY pixels down (negative: up): what is under it scrolls
screen NAME type TEXT               type into what was last clicked
screen NAME key KEYS...             keys such as enter, tab, escape, cmd+a, shift+tab
                                    click, type and key say what they did: where the typing went, what showed and what went
                                    (--quiet: without that)
screen NAME js CODE                 run JavaScript in the browser's page and print what it gives (an expression or statements)
screen NAME aim click WORDS|X Y     what that press would hit, as one line of JSON, pressing nothing: {"need":true,...} when it
                                    would pay, send or delete something on a money, email or account page (also aim key KEYS...,
                                    aim type TEXT, aim js CODE)
screen NAME windows                 what is open on the screen
screen NAME info                    its size, who has it
screen NAME view [--control] [--title T]   open the person's window onto it (--control: with their hands on it)
screen NAME wait                    ends when the person hands the screen back
screen NAME back                    take the screen back from the person
screen NAME stop                    close what is open on it and remove it
screen list                         the screens there are
screen check                        whether this Mac lets it take pictures and use apps, and which browser it opens
X and Y are pixels from the screen's top left corner, as in its pictures.
Exit 7: a press that waits for the person's confirmation (one that pays, sends or deletes something that can't be undone).
"""

// MARK: - Where things are

let env = ProcessInfo.processInfo.environment
let screensDir = env["CODOPUS_SCREENS_DIR"] ?? (NSHomeDirectory() + "/.claude/codopus/screens")

func statePath(_ name: String) -> String { "\(screensDir)/\(name).json" }
func socketPath(_ name: String) -> String {
    let p = "\(screensDir)/\(name).sock"
    if p.utf8.count < 100 { return p }
    var h: UInt64 = 1469598103934665603
    for b in p.utf8 { h = (h ^ UInt64(b)) &* 1099511628211 }
    return "/tmp/codopus-screen-\(getuid())-\(String(h, radix: 36)).sock"
}
func pidsPath(_ name: String) -> String { "\(screensDir)/\(name).pids" }
func isName(_ s: String) -> Bool { !s.isEmpty && s.count <= 80 && s.range(of: "^[A-Za-z0-9][A-Za-z0-9._-]*$", options: .regularExpression) != nil }
func readState(_ name: String) -> [String: Any]? {
    guard let d = FileManager.default.contents(atPath: statePath(name)) else { return nil }
    return (try? JSONSerialization.jsonObject(with: d)) as? [String: Any]
}
func isAlive(_ pid: Int32) -> Bool { pid > 0 && (kill(pid, 0) == 0 || errno == EPERM) }
func fail(_ s: String, _ code: Int32 = 1) -> Never { FileHandle.standardError.write((s + "\n").data(using: .utf8)!); exit(code) }

/// Which build of this program this is: a sum of its own file. A screen is served by the program that started it until it is
/// stopped, so after an update a screen still open goes on working the old way; the asking side sees that its own build is
/// another and says so. (8 Dec: a task pressed the wrong bank in Stripe's list all night on a screen started half an hour
/// before the release that made its presses a real mouse's.)
let buildMark: String = env["CODOPUS_SCREEN_BUILD"] ?? {
    guard let d = FileManager.default.contents(atPath: Bundle.main.executablePath ?? CommandLine.arguments[0]) else { return "" }
    var h: UInt64 = 1469598103934665603
    d.withUnsafeBytes { for b in $0 { h = (h ^ UInt64(b)) &* 1099511628211 } }
    return String(h, radix: 36)
}()

func unixAddress(_ path: String) -> sockaddr_un {
    var a = sockaddr_un(); a.sun_family = sa_family_t(AF_UNIX)
    let bytes = Array(path.utf8)
    withUnsafeMutableBytes(of: &a.sun_path) { p in for (i, b) in bytes.enumerated() where i < p.count - 1 { p[i] = b } }
    return a
}

// MARK: - The asking side

func ask(_ name: String, _ req: [String: Any], waits: Bool = false) -> Never {
    guard let st = readState(name), let pid = st["pid"] as? Int, isAlive(Int32(pid)), let sock = st["sock"] as? String else {
        fail("screen: \"\(name)\" is not there. Start it first, in the background: screen \(name) start", 4)
    }
    let fd = socket(AF_UNIX, SOCK_STREAM, 0)
    var a = unixAddress(sock)
    let ok = withUnsafePointer(to: &a) { $0.withMemoryRebound(to: sockaddr.self, capacity: 1) { connect(fd, $0, socklen_t(MemoryLayout<sockaddr_un>.size)) } }
    guard ok == 0 else { fail("screen: \"\(name)\" does not answer", 4) }
    var out = try! JSONSerialization.data(withJSONObject: req); out.append(10)
    out.withUnsafeBytes { _ = write(fd, $0.baseAddress, out.count) }
    var got = Data(); var buf = [UInt8](repeating: 0, count: 65536)
    while true { let n = read(fd, &buf, buf.count); if n <= 0 { break }; got.append(buf, count: n) }
    guard let res = (try? JSONSerialization.jsonObject(with: got)) as? [String: Any] else { fail("screen: \"\(name)\" ended before it answered", 4) }
    let text = res["text"] as? String ?? ""
    if !buildMark.isEmpty, st["build"] as? String != buildMark, !["stop", "wait", "back"].contains(req["do"] as? String ?? "") {
        FileHandle.standardError.write("screen: \"\(name)\" was started before Codopus was updated and still works the old way, so a press or a key there can miss and what is new is not there. When you can, stop it (`screen \(name) stop`), start it again and open the page again: its browser keeps its sign-ins.\n".data(using: .utf8)!)
    }
    if res["ok"] as? Bool == true { if !text.isEmpty { print(text) }; exit(0) }
    fail("screen: " + text, Int32(res["code"] as? Int ?? 1))
}

// MARK: - Keys

struct Key { let mac: CGKeyCode; let key: String; let code: String; let vk: Int; let text: String? }
let namedKeys: [String: Key] = {
    var k: [String: Key] = [
        "enter": Key(mac: 36, key: "Enter", code: "Enter", vk: 13, text: "\r"), "tab": Key(mac: 48, key: "Tab", code: "Tab", vk: 9, text: nil),
        "escape": Key(mac: 53, key: "Escape", code: "Escape", vk: 27, text: nil), "backspace": Key(mac: 51, key: "Backspace", code: "Backspace", vk: 8, text: nil),
        "delete": Key(mac: 117, key: "Delete", code: "Delete", vk: 46, text: nil), "space": Key(mac: 49, key: " ", code: "Space", vk: 32, text: " "),
        "up": Key(mac: 126, key: "ArrowUp", code: "ArrowUp", vk: 38, text: nil), "down": Key(mac: 125, key: "ArrowDown", code: "ArrowDown", vk: 40, text: nil),
        "left": Key(mac: 123, key: "ArrowLeft", code: "ArrowLeft", vk: 37, text: nil), "right": Key(mac: 124, key: "ArrowRight", code: "ArrowRight", vk: 39, text: nil),
        "home": Key(mac: 115, key: "Home", code: "Home", vk: 36, text: nil), "end": Key(mac: 119, key: "End", code: "End", vk: 35, text: nil),
        "pageup": Key(mac: 116, key: "PageUp", code: "PageUp", vk: 33, text: nil), "pagedown": Key(mac: 121, key: "PageDown", code: "PageDown", vk: 34, text: nil),
    ]
    k["return"] = k["enter"]; k["esc"] = k["escape"]
    for (i, mac) in [122, 120, 99, 118, 96, 97, 98, 100, 101, 109, 103, 111].enumerated() {
        k["f\(i + 1)"] = Key(mac: CGKeyCode(mac), key: "F\(i + 1)", code: "F\(i + 1)", vk: 112 + i, text: nil)
    }
    return k
}()
let macCodes: [Character: CGKeyCode] = [
    "a": 0, "s": 1, "d": 2, "f": 3, "h": 4, "g": 5, "z": 6, "x": 7, "c": 8, "v": 9, "b": 11, "q": 12, "w": 13, "e": 14, "r": 15, "y": 16, "t": 17,
    "1": 18, "2": 19, "3": 20, "4": 21, "6": 22, "5": 23, "=": 24, "9": 25, "7": 26, "-": 27, "8": 28, "0": 29, "]": 30, "o": 31, "u": 32, "[": 33,
    "i": 34, "p": 35, "l": 37, "j": 38, "'": 39, "k": 40, ";": 41, "\\": 42, ",": 43, "/": 44, "n": 45, "m": 46, ".": 47, "`": 50,
]
let macToNamed: [CGKeyCode: Key] = Dictionary(namedKeys.values.map { ($0.mac, $0) }, uniquingKeysWith: { a, _ in a })

struct Stroke { var key: Key; var cmd = false, shift = false, alt = false, ctrl = false
    var cdpModifiers: Int { (alt ? 1 : 0) | (ctrl ? 2 : 0) | (cmd ? 4 : 0) | (shift ? 8 : 0) }
    var flags: CGEventFlags { var f = CGEventFlags(); if cmd { f.insert(.maskCommand) }; if shift { f.insert(.maskShift) }; if alt { f.insert(.maskAlternate) }; if ctrl { f.insert(.maskControl) }; return f }
}
func charKey(_ c: Character, shift: Bool) -> Key {
    let lower = Character(c.lowercased()); let s = String(c)
    let a = lower.asciiValue ?? 0
    let code = lower.isLetter && a != 0 ? "Key\(s.uppercased())" : lower.isNumber && a != 0 ? "Digit\(s)" : ""
    let vk = (lower.isLetter || lower.isNumber) && a != 0 ? Int(Character(s.uppercased()).asciiValue ?? 0) : 0
    return Key(mac: macCodes[lower] ?? 0xFFFF, key: shift ? s.uppercased() : s, code: code, vk: vk, text: shift ? s.uppercased() : s)
}
func stroke(_ words: String) -> Stroke? {
    var parts = words.lowercased() == "+" ? ["+"] : words.split(separator: "+", omittingEmptySubsequences: false).map(String.init)
    if words.hasSuffix("++") { parts = Array(parts.dropLast(2)) + ["+"] }
    guard let last = parts.last, !last.isEmpty else { return nil }
    var st = Stroke(key: Key(mac: 0, key: "", code: "", vk: 0, text: nil))
    for m in parts.dropLast() {
        switch m.lowercased() {
        case "cmd", "command", "meta": st.cmd = true
        case "shift": st.shift = true
        case "alt", "option", "opt": st.alt = true
        case "ctrl", "control": st.ctrl = true
        default: return nil
        }
    }
    if let k = namedKeys[last.lowercased()] { st.key = k } else if last.count == 1 { st.key = charKey(last.first!, shift: st.shift) } else { return nil }
    return st
}

@_silgen_name("CGEventSetWindowLocation") func CGEventSetWindowLocation(_ event: CGEvent, _ point: CGPoint)

// MARK: - A hand's mouse, for a browser that is not in front
//
// A browser takes a mouse event sent to it alone only when the event is made as the Mac's own are: its window told it has the
// keys (a record the window server sends an app, here sent to the browser only, so the person's app in front and their keys
// stay theirs), and the event naming its window, where in it, and the app it is for, sent the way the window server sends one.
// The page then gets a real press at that very spot (pointer down and up, trusted, a gesture of the user's), whatever is
// there: a frame of another site, a popup, a part that names nothing to a screen reader. The person's pointer never moves.
// (7 Dec: pressed through accessibility instead, a press in Stripe's bank list landed on the row beside it, and its buttons
// took none.) The window server's own calls for it are looked up as the program starts; where one is missing the browser is
// pressed through accessibility as before.

let skyLight = dlopen("/System/Library/PrivateFrameworks/SkyLight.framework/SkyLight", RTLD_NOW)
func found<T>(_ name: String, _ lib: UnsafeMutableRawPointer? = skyLight) -> T? { dlsym(lib, name).map { unsafeBitCast($0, to: T.self) } }
let postRecord: (@convention(c) (UnsafeRawPointer, UnsafeRawPointer) -> Int32)? = found("SLPSPostEventRecordTo")
let postHand: (@convention(c) (pid_t, CGEvent) -> Void)? = found("SLEventPostToPid")
let setHandField: (@convention(c) (CGEvent, UInt32, Int64) -> Void)? = found("SLEventSetIntegerValueField")
let processOf: (@convention(c) (pid_t, UnsafeMutableRawPointer) -> Int32)? = found("GetProcessForPID", dlopen("/System/Library/Frameworks/ApplicationServices.framework/ApplicationServices", RTLD_NOW))
let displayImage: (@convention(c) (CGDirectDisplayID) -> Unmanaged<CGImage>?)? = found("CGDisplayCreateImage", dlopen("/System/Library/Frameworks/CoreGraphics.framework/CoreGraphics", RTLD_NOW))
let hasHand = postRecord != nil && postHand != nil && setHandField != nil && processOf != nil && env["CODOPUS_SCREEN_READER"] == nil

/// Tells an app one of its windows has the keys, as the window server does when a person clicks it, without bringing the app
/// to the front. False when the Mac refused.
@discardableResult func giveKeys(_ pid: pid_t, window: Int) -> Bool {
    guard let postRecord, let processOf else { return false }
    var psn: (UInt32, UInt32) = (0, 0)
    guard processOf(pid, &psn) == 0 else { return false }
    var b = [UInt8](repeating: 0, count: 0xf8)
    b[0x04] = 0xf8; b[0x08] = 0x0d; b[0x8a] = 0x01
    var id = UInt32(window)
    withUnsafeBytes(of: &id) { for i in 0..<4 { b[0x3c + i] = $0[i] } }
    return postRecord(&psn, b) == 0
}
var handGesture: Int64 = 0
/// One event of a hand's, to one window of one app: a mouse step, or a turn of the wheel when `wheel` is given.
func hand(_ type: CGEventType, at g: CGPoint, pid: pid_t, window: Int, frame: CGRect, clicks: Int = 1, button: CGMouseButton = .left, wheel: CGPoint? = nil, isPrimer: Bool = false) {
    guard let postHand, let setHandField else { return }
    let source = CGEventSource(stateID: .hidSystemState)
    let made = wheel.map { CGEvent(scrollWheelEvent2Source: source, units: .pixel, wheelCount: 2, wheel1: Int32(-$0.y), wheel2: Int32(-$0.x), wheel3: 0) }
        ?? CGEvent(mouseEventSource: source, mouseType: type, mouseCursorPosition: g, mouseButton: button)
    guard let e = made else { return }
    e.location = g
    // no key the person holds down at that moment goes with it
    e.flags = []
    if wheel == nil {
        let isPress = type != .mouseMoved, isDrag = [.leftMouseDragged, .rightMouseDragged].contains(type)
        // which step of the gesture it is, how many clicks, the button, and that it is a pointer's
        for (f, v) in [(0, isPrimer ? (type == .leftMouseDown ? 1 : 2) : isPress ? 3 : 2), (1, isPress ? Int64(clicks) : 0), (3, Int64(button.rawValue)), (7, isDrag ? 0 : 3), (58, handGesture)] as [(UInt32, Int64)] { setHandField(e, f, v) }
    }
    // the app and the window it is for, and where in that window
    for (f, v) in [(40, Int64(pid)), (51, Int64(window)), (91, Int64(window)), (92, Int64(window))] as [(UInt32, Int64)] { setHandField(e, f, v) }
    CGEventSetWindowLocation(e, isPrimer ? g : CGPoint(x: g.x - frame.minX, y: g.y - frame.minY))
    postHand(pid, e)
}

extension String { var capitalizedFirst: String { prefix(1).uppercased() + dropFirst() } }

struct Trouble: Error, CustomStringConvertible { let description: String; init(_ s: String) { description = s } }

// MARK: - Accessibility

func axValue<T>(_ el: AXUIElement, _ name: String) -> T? {
    var v: CFTypeRef?
    guard AXUIElementCopyAttributeValue(el, name as CFString, &v) == .success else { return nil }
    return v as? T
}
/// Asks a browser to name its pages' parts to accessibility, as it does for a screen reader: both ways of asking, as Chrome
/// builds a page's parts only for the second, though it answers the first
func nameParts(_ pid: pid_t) {
    let app = AXUIElementCreateApplication(pid)
    AXUIElementSetAttributeValue(app, "AXManualAccessibility" as CFString, kCFBooleanTrue)
    AXUIElementSetAttributeValue(app, "AXEnhancedUserInterface" as CFString, kCFBooleanTrue)
}
func axElement(_ el: AXUIElement, _ name: String) -> AXUIElement? {
    var v: CFTypeRef?
    guard AXUIElementCopyAttributeValue(el, name as CFString, &v) == .success, let v, CFGetTypeID(v) == AXUIElementGetTypeID() else { return nil }
    return (v as! AXUIElement)
}
func axPoint(_ el: AXUIElement, _ name: String) -> CGPoint? {
    var v: CFTypeRef?
    guard AXUIElementCopyAttributeValue(el, name as CFString, &v) == .success, let v, CFGetTypeID(v) == AXValueGetTypeID() else { return nil }
    var p = CGPoint.zero; AXValueGetValue(v as! AXValue, .cgPoint, &p); return p
}
func axSize(_ el: AXUIElement, _ name: String) -> CGSize? {
    var v: CFTypeRef?
    guard AXUIElementCopyAttributeValue(el, name as CFString, &v) == .success, let v, CFGetTypeID(v) == AXValueGetTypeID() else { return nil }
    var s = CGSize.zero; AXValueGetValue(v as! AXValue, .cgSize, &s); return s
}

// MARK: - Reading what is on the screen, as a screen reader does
//
// A task knows a page best the way a screen reader does: every button, link, field, choice and line of words by its name, how
// it stands (what a field holds, what is ticked or chosen, where the typing cursor is) and where it is, frames of other sites
// and popups too, which a script in the page never sees. It reads that (`look`), presses a part by its name (`click WORDS`, a
// real mouse's press at its middle), and after each press, key and typing is told what showed and what went, so it need not
// take a picture to know what its hand did. (8 Dec, the person: "make the screen much more usable for agents ... Maybe use it
// as a screen reader".)

let readAttrs = ["AXRole", "AXSubrole", "AXTitle", "AXDescription", "AXValue", "AXFrame", "AXChildren", "AXFocused", "AXEnabled", "AXPlaceholderValue", "AXSelected"] as CFArray
/// One part as accessibility names it, all read in one question.
struct Read {
    var role = "", subrole = "", title = "", desc = "", value = "", place = ""
    var r = CGRect.null, kids: [AXUIElement] = [], hasCursor = false, isEnabled = true, isSelected = false, isOn = false
}
func axRead(_ el: AXUIElement) -> Read? {
    var got: CFArray?
    guard AXUIElementCopyMultipleAttributeValues(el, readAttrs, AXCopyMultipleAttributeOptions(rawValue: 0), &got) == .success, let a = got as? [AnyObject], a.count == 11 else { return nil }
    var x = Read()
    x.role = a[0] as? String ?? ""; x.subrole = a[1] as? String ?? ""; x.title = a[2] as? String ?? ""; x.desc = a[3] as? String ?? ""
    if let s = a[4] as? String { x.value = s } else if let n = a[4] as? NSNumber { x.value = n.stringValue; x.isOn = n.intValue != 0 }
    if CFGetTypeID(a[5]) == AXValueGetTypeID() { var r = CGRect.zero; if AXValueGetValue(a[5] as! AXValue, .cgRect, &r) { x.r = r } }
    if let kids = a[6] as? NSArray { x.kids = kids.compactMap { CFGetTypeID($0 as CFTypeRef) == AXUIElementGetTypeID() ? ($0 as! AXUIElement) : nil } }
    x.hasCursor = (a[7] as? NSNumber)?.boolValue ?? false; x.isEnabled = (a[8] as? NSNumber)?.boolValue ?? true
    x.place = a[9] as? String ?? ""; x.isSelected = (a[10] as? NSNumber)?.boolValue ?? false
    return x
}
/// What a part is, in the words a task is told it by; nil for a part that only holds others.
func partKind(_ x: Read) -> String? {
    switch x.role {
    case "AXButton", "AXMenuButton", "AXDisclosureTriangle": return "button"
    case "AXLink": return "link"
    case "AXTextField", "AXTextArea", "AXSearchField", "AXComboBox", "AXIncrementor": return x.subrole == "AXSecureTextField" ? "password field" : "field"
    case "AXSecureTextField": return "password field"
    case "AXCheckBox": return ["AXSwitch", "AXToggle"].contains(x.subrole) ? "switch" : "checkbox"
    case "AXRadioButton": return x.subrole == "AXTabButton" ? "tab" : "choice"
    case "AXPopUpButton": return "list of choices"
    case "AXMenuItem": return "menu item"
    case "AXHeading": return "heading"
    case "AXStaticText": return "text"
    case "AXImage": return "picture"
    case "AXSlider": return "slider"
    default: return nil
    }
}
let partKinds = ["password field", "list of choices", "menu item", "button", "link", "field", "checkbox", "switch", "tab", "choice", "heading", "text", "picture", "slider"]
func oneLine(_ s: String, _ most: Int) -> String {
    let t = s.filter { !"\u{200B}\u{200C}\u{200D}\u{2060}\u{FEFF}".contains($0) }.split(whereSeparator: { $0.isWhitespace || $0.isNewline }).joined(separator: " ")
    return t.count > most ? t.prefix(most) + "…" : t
}
struct Part {
    let el: AXUIElement; let kind: String; let name: String; let state: String; let r: CGRect; let isShown: Bool; let hasCursor: Bool; let role: String
    /// A part a page keeps for a screen reader alone, a dot of no size: it is read out, and drawn elsewhere or not at all
    /// (8 Dec: the choices of Stripe's bank search, all read at one spot under the field while drawn in a list below it).
    let isSaidOnly: Bool
    var at: CGPoint { CGPoint(x: r.midX, y: r.midY) }
    /// As it is read out: what it is, its name, how it stands.
    var words: String { kind + (name.isEmpty ? (kind == "text" ? "" : " with no name") : " \"\(name)\"") + state }
    var line: String { isSaidOnly ? "\(words) (read out only: `click` it by its name, which finds where it is drawn)" : "\(words) at \(Int(at.x)),\(Int(at.y))" }
    init(_ el: AXUIElement, _ x: Read, kind: String, name: String, r: CGRect, isShown: Bool) {
        self.el = el; self.kind = kind; self.name = name; self.r = r; hasCursor = x.hasCursor; role = x.role
        isSaidOnly = kind != "window" && !x.r.isNull && (x.r.width < 3 || x.r.height < 3)
        self.isShown = isShown && !isSaidOnly
        var s = ""
        switch kind {
        case "field": s = x.value.isEmpty ? ", empty" : ", holding \"\(oneLine(x.value, 60))\""
        case "password field": s = x.value.isEmpty ? ", empty" : ", filled"
        case "checkbox": s = x.isOn ? ", ticked" : ", not ticked"
        case "switch": s = x.isOn ? ", on" : ", off"
        case "list of choices": s = x.value.isEmpty ? "" : ", showing \"\(oneLine(x.value, 60))\""
        case "slider": s = x.value.isEmpty ? "" : ", at \(x.value)"
        case "choice", "tab": s = x.isOn || x.isSelected ? ", chosen" : ""
        case "window": s = ""
        default: s = x.isSelected ? ", chosen" : ""
        }
        if x.hasCursor, kind != "window" { s += ", has the typing cursor" }
        if !x.isEnabled, kind != "text", kind != "window" { s += ", greyed out" }
        state = s
    }
}

// MARK: - The person's window

@MainActor final class Glass: NSView {
    weak var screen: Screen?
    let dot = CALayer()
    override var acceptsFirstResponder: Bool { false }
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
    override init(frame: NSRect) {
        super.init(frame: frame)
        wantsLayer = true
        layer?.backgroundColor = NSColor.black.cgColor
        layer?.contentsGravity = .resizeAspect
        dot.bounds = CGRect(x: 0, y: 0, width: 14, height: 14); dot.cornerRadius = 7
        dot.backgroundColor = NSColor.systemPurple.withAlphaComponent(0.55).cgColor
        dot.borderColor = NSColor.white.cgColor; dot.borderWidth = 1.5; dot.opacity = 0
        layer?.addSublayer(dot)
    }
    required init?(coder: NSCoder) { nil }
    /// Where a point of this view is on the screen it shows, or nil outside the picture.
    func onScreen(_ e: NSEvent) -> CGPoint? {
        guard let s = screen else { return nil }
        let p = convert(e.locationInWindow, from: nil)
        let scale = min(bounds.width / s.size.width, bounds.height / s.size.height)
        let w = s.size.width * scale, h = s.size.height * scale
        let x = (p.x - (bounds.width - w) / 2) / scale, y = (bounds.height - p.y - (bounds.height - h) / 2) / scale
        guard x >= 0, y >= 0, x < s.size.width, y < s.size.height else { return nil }
        return CGPoint(x: x, y: y)
    }
    func show(_ p: CGPoint) {
        guard let s = screen else { return }
        let scale = min(bounds.width / s.size.width, bounds.height / s.size.height)
        let w = s.size.width * scale, h = s.size.height * scale
        CATransaction.begin(); CATransaction.setDisableActions(true)
        dot.position = CGPoint(x: (bounds.width - w) / 2 + p.x * scale, y: bounds.height - ((bounds.height - h) / 2 + p.y * scale))
        dot.opacity = 1
        CATransaction.commit()
        let fade = CABasicAnimation(keyPath: "opacity"); fade.fromValue = 1; fade.toValue = 0; fade.duration = 1.6
        dot.opacity = 0; dot.add(fade, forKey: "fade")
    }
    /// A point of this view, from its top left, for a point of the screen it shows.
    func inView(_ p: CGPoint) -> CGPoint? {
        guard let s = screen else { return nil }
        let scale = min(bounds.width / s.size.width, bounds.height / s.size.height)
        return CGPoint(x: (bounds.width - s.size.width * scale) / 2 + p.x * scale, y: (bounds.height - s.size.height * scale) / 2 + p.y * scale)
    }
    /// The screen's point for a point of this view given from its top left, as the test's person-click gives it.
    func onScreen(top q: CGPoint) -> CGPoint? {
        guard let s = screen else { return nil }
        let scale = min(bounds.width / s.size.width, bounds.height / s.size.height)
        let x = (q.x - (bounds.width - s.size.width * scale) / 2) / scale, y = (q.y - (bounds.height - s.size.height * scale) / 2) / scale
        guard x >= 0, y >= 0, x < s.size.width, y < s.size.height else { return nil }
        return CGPoint(x: x, y: y)
    }

    // The person's hands, while they have control: a press is played on the screen as it is let go (a click, or a drag along
    // the way it went), so the Mac's own button is up again before the screen gets its press
    private var path: [CGPoint] = []
    private var isDown = false
    override func mouseDown(with e: NSEvent) {
        guard screen?.isPersons == true, let p = onScreen(e) else { return }
        isDown = true; path = [p]
    }
    override func mouseDragged(with e: NSEvent) {
        guard isDown, let p = onScreen(e) else { return }
        if let l = path.last, hypot(p.x - l.x, p.y - l.y) >= 3 { path.append(p) }
    }
    override func mouseUp(with e: NSEvent) {
        guard isDown, let s = screen, s.isPersons else { isDown = false; return }
        isDown = false
        if let p = onScreen(e), let l = path.last, p != l { path.append(p) }
        guard let a = path.first, let b = path.last else { return }
        if hypot(b.x - a.x, b.y - a.y) > 4 { s.personDrag(path) } else { s.personClick(a, right: false, count: max(e.clickCount, 1)) }
        path = []
    }
    override func rightMouseDown(with e: NSEvent) {}
    override func rightMouseUp(with e: NSEvent) {
        guard let s = screen, s.isPersons, let p = onScreen(e) else { return }
        s.personClick(p, right: true, count: 1)
    }
    override func scrollWheel(with e: NSEvent) {
        guard let s = screen, s.isPersons, let p = onScreen(e) else { return }
        s.personScroll(p, dx: e.scrollingDeltaX, dy: e.scrollingDeltaY, precise: e.hasPreciseScrollingDeltas)
    }
}

/// The person's window onto the screen: it shows over the app they opened it from, on whichever desktop that is, full screen too, never
/// becomes the window their keys go to, and never brings this program to the front, so their typing reaches the screen's app.
final class PersonsPanel: NSPanel {
    override var canBecomeKey: Bool { false }
    override var canBecomeMain: Bool { false }
}
/// A button that takes the first press on a window that is not in front.
final class FirstButton: NSButton {
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
}

// MARK: - The screen

enum Spot {
    case window(pid: pid_t, id: Int, at: CGPoint, owner: String, frame: CGRect)
    case nothing
}
enum Focus { case none, app(pid_t) }

@MainActor final class Screen: NSObject, NSWindowDelegate, SCStreamOutput, SCStreamDelegate {
    let name: String
    let size: CGSize
    private var display: CGVirtualDisplay?
    private var id: CGDirectDisplayID { display?.displayID ?? 0 }
    private var bounds: CGRect { CGDisplayBounds(id) }
    private var listener: DispatchSourceRead?
    private var sources: [DispatchSourceProtocol] = []
    private let started = Date()

    // who has it
    private(set) var isPersons = false
    private var waiters: [([String: Any]) -> Void] = []
    private var focus = Focus.none

    // the browser
    private var browser: NSRunningApplication?
    private var browserApp: URL?
    private var profile = ""
    private var usesKept = false

    // apps opened here
    private var apps: [NSRunningApplication] = []
    private var pulls = 0

    // the person's window
    private var window: NSWindow?
    private var glass: Glass?
    private var word: NSTextField?
    private var button: NSButton?
    private var stream: SCStream?
    private var title = ""
    private var frontBefore: NSRunningApplication?
    private var forHands = false
    private var wheel = CGPoint.zero
    private var pressedAt: (pid: pid_t, id: Int, frame: CGRect)?
    // the person's app in front, kept theirs
    private var personsFront: NSRunningApplication?
    private var actedAt = Date.distantPast
    private var isBorrowing = false
    // the browser's window that was last told it has the keys, when, and when an app of the person's last came in front
    private var keysAt = 0
    // where the browser's own bars are on the screen, above its pages, as last read
    private var ownBars: [CGRect] = []
    private var keysSince = Date.distantPast
    private var yielded = Date()

    init(name: String, size: CGSize) { self.name = name; self.size = size }

    func say(_ s: String) { print(s) }

    // MARK: making and ending

    func begin() {
        try? FileManager.default.createDirectory(atPath: screensDir, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700])
        if let st = readState(name), let pid = st["pid"] as? Int, isAlive(Int32(pid)) { fail("screen: \"\(name)\" is already there", 5) }
        _ = buildMark
        // with the person away and their display asleep the Mac makes no new screen, or takes ten seconds over it: it is woken
        // as a touch of the keyboard wakes it (8 Dec: "this Mac made no screen" eight minutes after the person left)
        var woke: IOPMAssertionID = 0
        IOPMAssertionDeclareUserActivity("A task's own screen" as CFString, kIOPMUserActiveLocal, &woke)
        let d = CGVirtualDisplayDescriptor()
        d.queue = DispatchQueue.main
        d.name = "Task screen"
        d.maxPixelsWide = UInt32(size.width) * 2; d.maxPixelsHigh = UInt32(size.height) * 2
        d.sizeInMillimeters = CGSize(width: size.width * 0.27, height: size.height * 0.27)
        var h: UInt32 = 2166136261
        for b in name.utf8 { h = (h ^ UInt32(b)) &* 16777619 }
        d.vendorID = 0xC0D0; d.productID = 0x5C01; d.serialNum = h
        d.redPrimary = CGPoint(x: 0.6797, y: 0.3203); d.greenPrimary = CGPoint(x: 0.2559, y: 0.6983)
        d.bluePrimary = CGPoint(x: 0.1494, y: 0.0557); d.whitePoint = CGPoint(x: 0.3125, y: 0.3291)
        guard let v = CGVirtualDisplay(descriptor: d) else { fail("screen: this Mac made no screen") }
        let s = CGVirtualDisplaySettings(); s.hiDPI = 0
        s.modes = [CGVirtualDisplayMode(width: UInt32(size.width), height: UInt32(size.height), refreshRate: 30)]
        guard v.apply(s) else { fail("screen: this Mac made no screen") }
        display = v
        RunLoop.main.run(until: Date().addingTimeInterval(0.4))
        tuck()
        serve()
        for sig in [SIGTERM, SIGINT, SIGHUP] {
            signal(sig, SIG_IGN)
            let src = DispatchSource.makeSignalSource(signal: sig, queue: .main)
            src.setEventHandler { [weak self] in Task { @MainActor in await self?.end() } }
            src.resume(); sources.append(src)
        }
        let parent = getppid()
        let watch = DispatchSource.makeTimerSource(queue: .main)
        watch.schedule(deadline: .now() + 1, repeating: 0.5)
        var ticks = 0
        watch.setEventHandler { [weak self] in
            guard let self else { return }
            ticks += 1
            self.keepMouseOut()
            if ticks % 4 == 0 {
                // whoever started it is gone: the task ended, so the screen goes too
                if getppid() != parent { Task { @MainActor in await self.end() } }
                // its windows stay on it, the person's hands on it or not
                self.pullAll()
            } else if self.pulls > 0 { self.pulls -= 1; self.pullAll() }
        }
        watch.resume(); sources.append(watch)
        NotificationCenter.default.addObserver(forName: NSApplication.didChangeScreenParametersNotification, object: nil, queue: .main) { [weak self] _ in
            Task { @MainActor in self?.tuck() }
        }
        if let f = NSWorkspace.shared.frontmostApplication, f.processIdentifier != getpid() { personsFront = f }
        NSWorkspace.shared.notificationCenter.addObserver(forName: NSWorkspace.didActivateApplicationNotification, object: nil, queue: .main) { [weak self] note in
            let app = note.userInfo?[NSWorkspace.applicationUserInfoKey] as? NSRunningApplication
            Task { @MainActor in self?.cameFront(app) }
        }
        let reaper = Process()
        reaper.executableURL = URL(fileURLWithPath: CommandLine.arguments[0])
        reaper.arguments = ["reap", name, String(getpid())]
        reaper.standardInput = FileHandle.nullDevice; reaper.standardOutput = FileHandle.nullDevice; reaper.standardError = FileHandle.nullDevice
        try? reaper.run()
        save()
        say("Its own screen is ready, \(Int(size.width)) x \(Int(size.height)), out of the person's sight")
    }

    /// Put the screen where the mouse does not reach it: touching the other screens only at their far corner.
    private func tuck() {
        guard id != 0 else { return }
        var n: UInt32 = 0; CGGetOnlineDisplayList(0, nil, &n)
        var ids = [CGDirectDisplayID](repeating: 0, count: Int(n)); CGGetOnlineDisplayList(n, &ids, &n)
        var all = CGRect.null
        for d in ids where d != id && CGDisplayVendorNumber(d) != 0xC0D0 { all = all.union(CGDisplayBounds(d)) }
        guard !all.isNull else { return }
        let b = bounds
        if b.minX >= all.maxX && b.minY >= all.maxY { return }
        var cfg: CGDisplayConfigRef?
        CGBeginDisplayConfiguration(&cfg)
        CGConfigureDisplayOrigin(cfg, id, Int32(all.maxX) + 4000 + Int32(id % 16) * 3000, Int32(all.maxY) + 4000)
        CGCompleteDisplayConfiguration(cfg, .forSession)
    }

    private func keepMouseOut() {
        guard id != 0, let p = CGEvent(source: nil)?.location, bounds.contains(p) else { return }
        let m = CGDisplayBounds(CGMainDisplayID())
        CGWarpMouseCursorPosition(CGPoint(x: m.maxX - 40, y: m.maxY - 40))
        CGAssociateMouseAndMouseCursorPosition(1)
    }

    private func save() {
        var st: [String: Any] = ["name": name, "pid": Int(getpid()), "sock": socketPath(name), "display": Int(id), "width": Int(size.width), "height": Int(size.height),
                                 "started": Int(started.timeIntervalSince1970), "has": isPersons ? "person" : "task", "viewed": window != nil, "build": buildMark]
        if let b = browser, !b.isTerminated { st["browser"] = Int(b.processIdentifier) }
        if let d = try? JSONSerialization.data(withJSONObject: st) {
            try? d.write(to: URL(fileURLWithPath: statePath(name)), options: .atomic)
            chmod(statePath(name), 0o600)
        }
    }

    /// What is open here, by process, for `reap` to close should this program be killed outright.
    private func savePids() {
        var pids = apps.filter { !$0.isTerminated }.map { $0.processIdentifier }
        if let b = browser, !b.isTerminated { pids.append(b.processIdentifier) }
        try? pids.map(String.init).joined(separator: "\n").write(toFile: pidsPath(name), atomically: true, encoding: .utf8)
    }

    private var isEnding = false
    func end() async {
        if isEnding { return }
        isEnding = true
        stopStream(); window?.orderOut(nil)
        // what is open here closes first, or it would land on the person's screen as this one goes
        browser?.terminate()
        for a in apps { a.terminate() }
        for _ in 0..<30 {
            if (browser?.isTerminated ?? true) && apps.allSatisfy({ $0.isTerminated }) { break }
            try? await Task.sleep(nanoseconds: 100_000_000)
        }
        if let b = browser, !b.isTerminated { b.forceTerminate() }
        for a in apps where !a.isTerminated { a.forceTerminate() }
        if !usesKept, !profile.isEmpty { try? FileManager.default.removeItem(atPath: profile) }
        for w in waiters { w(["ok": false, "text": "the screen was removed"]) }
        display = nil
        unlink(socketPath(name)); unlink(statePath(name)); unlink(pidsPath(name))
        say("The screen is removed")
        exit(0)
    }

    // MARK: answering

    private func serve() {
        let path = socketPath(name)
        unlink(path)
        let fd = socket(AF_UNIX, SOCK_STREAM, 0)
        var a = unixAddress(path)
        let ok = withUnsafePointer(to: &a) { $0.withMemoryRebound(to: sockaddr.self, capacity: 1) { Darwin.bind(fd, $0, socklen_t(MemoryLayout<sockaddr_un>.size)) } }
        guard ok == 0, listen(fd, 16) == 0 else { fail("screen: could not listen at \(path)") }
        chmod(path, 0o600)
        let src = DispatchSource.makeReadSource(fileDescriptor: fd, queue: .main)
        src.setEventHandler { [weak self] in
            let c = accept(fd, nil, nil)
            guard c >= 0 else { return }
            var one: Int32 = 1; setsockopt(c, SOL_SOCKET, SO_NOSIGPIPE, &one, socklen_t(MemoryLayout<Int32>.size))
            DispatchQueue.global().async {
                var got = Data(); var buf = [UInt8](repeating: 0, count: 65536)
                while !got.contains(10) { let n = read(c, &buf, buf.count); if n <= 0 { break }; got.append(buf, count: n) }
                let req = (try? JSONSerialization.jsonObject(with: got)) as? [String: Any] ?? [:]
                Task { @MainActor in
                    guard let self else { close(c); return }
                    let res = await self.answer(req)
                    let out = (try? JSONSerialization.data(withJSONObject: res)) ?? Data()
                    out.withUnsafeBytes { _ = write(c, $0.baseAddress, out.count) }
                    close(c)
                    if req["do"] as? String == "stop" { await self.end() }
                }
            }
        }
        src.resume(); listener = src
    }

    private func answer(_ req: [String: Any]) async -> [String: Any] {
        let verb = req["do"] as? String ?? ""
        func num(_ k: String) -> CGFloat { CGFloat((req[k] as? NSNumber)?.doubleValue ?? 0) }
        let handVerbs = ["click", "move", "drag", "scroll", "type", "key", "browser", "app", "js"]
        if isPersons, handVerbs.contains(verb) {
            return ["ok": false, "code": 3, "text": "the person has this screen now. Carry on once they hand it back: `screen \(name) wait` ends then"]
        }
        if handVerbs.contains(verb) { actedAt = Date() }
        let isQuiet = req["quiet"] as? Bool == true
        do {
            switch verb {
            case "shot":
                let path = req["path"] as? String ?? ""
                let img = try await picture()
                guard let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: path) as CFURL, (path.lowercased().hasSuffix(".jpg") ? "public.jpeg" : "public.png") as CFString, 1, nil) else { throw Trouble("could not write \(path)") }
                CGImageDestinationAddImage(dest, img, nil)
                guard CGImageDestinationFinalize(dest) else { throw Trouble("could not write \(path)") }
                say("Took a picture of the screen")
                return ["ok": true, "text": "wrote \(path) \(img.width)x\(img.height)"]
            case "windows":
                pullAll()
                let rows = windowsHere().filter { $0.layer == 0 }.map { "\($0.owner): \($0.name.isEmpty ? "a window" : $0.name) at \(Int($0.r.minX - bounds.minX)),\(Int($0.r.minY - bounds.minY)) size \(Int($0.r.width))x\(Int($0.r.height))" }
                return ["ok": true, "text": rows.isEmpty ? "nothing is open on the screen" : rows.joined(separator: "\n")]
            case "info":
                var t = "screen \(name): \(Int(size.width))x\(Int(size.height)), \(isPersons ? "the person has it" : "the task has it")\(window != nil ? ", the person's window is open" : "")"
                if let b = browser, !b.isTerminated { t += "\nbrowser: \(b.localizedName ?? "open")" }
                if let w = window, let g = glass {
                    let f = w.frame, top = NSScreen.screens.first?.frame.height ?? 0
                    let at = g.convert(NSPoint(x: 0, y: g.bounds.height), to: nil), on = w.convertPoint(toScreen: at)
                    t += "\nwindow: \(Int(f.minX)),\(Int(top - f.maxY)) size \(Int(f.width))x\(Int(f.height)), its picture at \(Int(on.x)),\(Int(top - on.y)) size \(Int(g.bounds.width))x\(Int(g.bounds.height))"
                }
                return ["ok": true, "text": t]
            case "look":
                let words = req["words"] as? String ?? "", until = Date().addingTimeInterval(min(Double(num("wait")), 20))
                while true {
                    if let text = await look(words, all: req["all"] as? Bool == true) { return ["ok": true, "text": text] }
                    if Date() >= until { break }
                    if !isPersons, ownBars.isEmpty { await wake() }
                    try? await Task.sleep(nanoseconds: 300_000_000)
                }
                return ["ok": false, "text": words.isEmpty ? "nothing is open on the screen to read" : "nothing on the screen reads \"\(words)\"\(num("wait") > 0 ? ", \(Int(num("wait"))) seconds on" : ""): `screen \(name) look` reads all there is"]
            case "click":
                let before = isQuiet ? nil : parts(within: 2.5)
                var p = CGPoint(x: num("x"), y: num("y")), named = ""
                if let words = req["words"] as? String {
                    let part = try await find(words, in: before?.parts)
                    p = part.at; named = part.said
                }
                if let refused = await held(.click(p), read: before?.parts) { return refused }
                var said = try await click(p, right: req["right"] as? Bool == true, count: req["double"] as? Bool == true ? 2 : 1, reader: req["reader"] as? Bool == true, pointer: req["pointer"] as? Bool == true)
                if !named.isEmpty { said = "\(named): \(said)" }
                if let before { said += await changes(since: before) }
                return ["ok": true, "text": said]
            case "move":
                try await pointer("mouseMoved", at: CGPoint(x: num("x"), y: num("y")), buttons: 0)
                return ["ok": true, "text": ""]
            case "drag":
                let a = CGPoint(x: num("x"), y: num("y")), b = CGPoint(x: num("x2"), y: num("y2"))
                if req["pointer"] as? Bool == true {
                    try await borrowed(at: a) { personDrag((0...24).map { i in CGPoint(x: a.x + (b.x - a.x) * CGFloat(i) / 24, y: a.y + (b.y - a.y) * CGFloat(i) / 24) }) }
                    say("Dragged across the screen")
                    return ["ok": true, "text": "dragged, with the person's pointer borrowed for a moment"]
                }
                try await pointer("mouseMoved", at: a, buttons: 0)
                try? await Task.sleep(nanoseconds: 20_000_000)
                try await pointer("mousePressed", at: a, buttons: 1)
                // held a moment before it moves, as a hand holds: a page still ending a turn of the wheel drops what was
                // picked up sooner (8 Dec: two drags in four, each straight after a scroll, moved one step and no more)
                try? await Task.sleep(nanoseconds: 160_000_000)
                for i in 1...20 {
                    let f = CGFloat(i) / 20
                    try await pointer("mouseMoved", at: CGPoint(x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f), buttons: 1)
                    try? await Task.sleep(nanoseconds: 20_000_000)
                }
                // it rests where it ends before it lets go, as a hand does: a page drops what it holds where it last saw it move
                try? await Task.sleep(nanoseconds: 60_000_000)
                try await pointer("mouseMoved", at: b, buttons: 1)
                try? await Task.sleep(nanoseconds: 60_000_000)
                try await pointer("mouseReleased", at: b, buttons: 0)
                say("Dragged across the screen")
                return ["ok": true, "text": "dragged"]
            case "scroll":
                try await scroll(at: CGPoint(x: num("x"), y: num("y")), dx: num("dx"), dy: num("dy"))
                return ["ok": true, "text": "scrolled"]
            case "type":
                let text = req["text"] as? String ?? ""
                if let refused = await held(.type(text)) { return refused }
                let before = isQuiet ? nil : parts(within: 2.5)
                try await type(text)
                say("Typed \(text.count) characters")
                var said = "typed \(text.count) characters"
                if let before { said += await typedInto() + changes(since: before, butCursor: true) }
                return ["ok": true, "text": said]
            case "key":
                if let refused = await held(.key(req["keys"] as? [String] ?? [])) { return refused }
                let before = isQuiet ? nil : parts(within: 2.5)
                for w in req["keys"] as? [String] ?? [] {
                    guard let st = stroke(w) else { throw Trouble("no key \"\(w)\"") }
                    try await press(st)
                    say("Pressed \(w)")
                }
                var said = "pressed"
                if let before { said += await changes(since: before) }
                return ["ok": true, "text": said]
            case "browser":
                return ["ok": true, "text": try await openBrowser(req["url"] as? String, isNew: req["new"] as? Bool == true)]
            case "js":
                if let refused = await held(.js(req["code"] as? String ?? "")) { return refused }
                return ["ok": true, "text": try await script(req["code"] as? String ?? "")]
            case "aim":
                return try await aimAnswer(req)
            case "app":
                return ["ok": true, "text": try await openApp(req["app"] as? String ?? "", args: req["args"] as? [String] ?? [])]
            case "view":
                if let t = req["title"] as? String, !t.isEmpty { title = t }
                try await view(control: req["control"] as? Bool == true)
                return ["ok": true, "text": "the person's window onto the screen is open"]
            case "wait":
                if !isPersons { return ["ok": true, "text": "the task has the screen"] }
                return await withCheckedContinuation { c in waiters.append { c.resume(returning: $0) } }
            case "person-close":
                // for tests: the person closes their window with its own close button
                window?.close()
                return ["ok": true, "text": "closed"]
            case "back":
                give(toPerson: false)
                return ["ok": true, "text": "the task has the screen"]
            case "person-click":
                // for tests: a press of the person's at a point of their window's picture, from its top left, played as theirs is
                guard isPersons, let g = glass, let p = g.onScreen(top: CGPoint(x: num("x"), y: num("y"))) else { throw Trouble("the person has no control, or that point is not on the picture") }
                return ["ok": true, "text": personClick(p, right: req["right"] as? Bool == true, count: req["double"] as? Bool == true ? 2 : 1)]
            case "person-type":
                // for tests: the person's own keyboard, which types into the app in front; refused unless that is the screen's
                guard isPersons else { throw Trouble("the person has no control") }
                func mineInFront() -> Bool { let f = NSWorkspace.shared.frontmostApplication?.processIdentifier; return taskApps().contains { $0.processIdentifier == f } }
                for _ in 0..<20 where !mineInFront() { try? await Task.sleep(nanoseconds: 100_000_000) }
                for unit in (req["text"] as? String ?? "").utf16 {
                    guard mineInFront() else { throw Trouble("the app in front is not the screen's") }
                    for down in [true, false] {
                        guard let e = CGEvent(keyboardEventSource: hands, virtualKey: 0, keyDown: down) else { continue }
                        var c = unit; e.keyboardSetUnicodeString(stringLength: 1, unicodeString: &c)
                        e.post(tap: .cghidEventTap)
                    }
                    try? await Task.sleep(nanoseconds: 10_000_000)
                }
                return ["ok": true, "text": "typed"]
            case "stop":
                return ["ok": true, "text": "the screen is removed"]
            default:
                return ["ok": false, "code": 2, "text": "no such thing to do: \(verb)"]
            }
        } catch {
            return ["ok": false, "text": "\(error)"]
        }
    }

    // MARK: pictures

    private func shown() async throws -> SCDisplay {
        let content = try await SCShareableContent.excludingDesktopWindows(false, onScreenWindowsOnly: true)
        guard let d = content.displays.first(where: { $0.displayID == id }) else { throw Trouble("the screen is not there to take a picture of") }
        return d
    }
    private func setup(fps: Int32) -> SCStreamConfiguration {
        let c = SCStreamConfiguration()
        c.width = Int(size.width); c.height = Int(size.height); c.showsCursor = false
        c.minimumFrameInterval = CMTime(value: 1, timescale: fps); c.queueDepth = 3
        return c
    }
    private func picture() async throws -> CGImage {
        guard CGPreflightScreenCaptureAccess() else { throw Trouble("this app may not record the screen: allow it in System Settings, Privacy & Security, Screen & System Audio Recording") }
        // the Mac now and then never answers a request for a picture (8 Dec: one waited seven hours): it is given eight seconds,
        // then asked once more
        // (8 Dec, later: it gave none at all for minutes, of a page where nothing moved, while the Mac's older way, which reads
        // the screen as it stands, answered at once: that one is asked when the first gives nothing in three seconds)
        for n in 0..<2 {
            let filter = SCContentFilter(display: try await shown(), excludingWindows: []), cfg = setup(fps: 30)
            let got: CGImage? = await withCheckedContinuation { (c: CheckedContinuation<CGImage?, Never>) in
                let once = Once()
                SCScreenshotManager.captureImage(contentFilter: filter, configuration: cfg) { img, _ in if once.first() { c.resume(returning: img) } }
                DispatchQueue.main.asyncAfter(deadline: .now() + (n == 0 ? 3 : 8)) { if once.first() { c.resume(returning: nil) } }
            }
            if let got { return got }
            if n == 0 {
                if let img = displayImage?(id)?.takeRetainedValue(), img.width > 1 { return img }
                if !isPersons { await wake() }
                say("The Mac gave no picture of the screen: asking once more")
            }
        }
        throw Trouble("the Mac gave no picture of the screen: take it again, or `screen \(name) look` reads what is on it")
    }

    // MARK: what is where

    struct Win { let id: Int; let pid: pid_t; let r: CGRect; let name: String; let owner: String; let layer: Int }
    private func windowsHere() -> [Win] {
        let list = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]] ?? []
        let b = bounds, me = getpid()
        return list.compactMap { w in
            guard let rd = w[kCGWindowBounds as String], let r = CGRect(dictionaryRepresentation: rd as! CFDictionary), b.intersects(r),
                  let pid = w[kCGWindowOwnerPID as String] as? Int32, pid != me else { return nil }
            let owner = w[kCGWindowOwnerName as String] as? String ?? ""
            if ["Window Server", "Control Center", "Dock", "SystemUIServer", "Spotlight", "Notification Center"].contains(owner) { return nil }
            if let alpha = w[kCGWindowAlpha as String] as? Double, alpha == 0 { return nil }
            return Win(id: w[kCGWindowNumber as String] as? Int ?? 0, pid: pid, r: r, name: w[kCGWindowName as String] as? String ?? "", owner: owner, layer: w[kCGWindowLayer as String] as? Int ?? 0)
        }
    }

    /// What is under a point of the screen: the top window there, or nothing.
    private func spot(_ p: CGPoint) -> Spot {
        let g = CGPoint(x: bounds.minX + p.x, y: bounds.minY + p.y)
        guard let w = windowsHere().first(where: { $0.r.contains(g) }) else { return .nothing }
        return .window(pid: w.pid, id: w.id, at: g, owner: w.owner, frame: w.r)
    }

    // MARK: reading

    /// Everything on the screen as a screen reader reads it, in reading order: each window, then its parts. A browser's own
    /// bars above its page are left out (its tabs and buttons a task does not need for a page), its bubbles are not. `isWhole` is
    /// false when there was more than could be read in the time given.
    private func parts(all: Bool = false, within seconds: Double = 6) -> (parts: [Part], isWhole: Bool) {
        var out: [Part] = [], seen = 0, isWhole = true
        ownBars = []
        let until = Date().addingTimeInterval(seconds), b = bounds
        for app in taskApps() {
            let pid = app.processIdentifier, isBrowser = pid == browser?.processIdentifier
            if isBrowser { nameParts(pid) }
            guard let wins: [AXUIElement] = axValue(AXUIElementCreateApplication(pid), kAXWindowsAttribute) else { continue }
            var pageTop: CGFloat?, bars: [(Int, CGFloat)] = []
            func walk(_ el: AXUIElement, inPage: Bool, under: String, clip: CGRect, depth: Int) {
                guard depth < 150 else { return }
                guard seen < 12000, Date() < until else { isWhole = false; return }
                seen += 1
                guard let x = axRead(el) else { return }
                var inPage = inPage, under = under, clip = clip
                if x.role == "AXWebArea" { if !inPage, pageTop == nil, !x.r.isNull { pageTop = x.r.minY }; inPage = true; if !x.r.isNull, x.r.width > 0 { clip = clip.intersection(x.r) } }
                if !inPage, !all, ["AXToolbar", "AXTabGroup", "AXMenuBar"].contains(x.role) { return }
                if let kind = partKind(x) {
                    let name = oneLine(kind == "text" ? x.value : !x.title.isEmpty ? x.title : !x.desc.isEmpty ? x.desc : x.place, 100)
                    let seenRect = x.r.isNull ? CGRect.null : clip.intersection(x.r)
                    // (a sliver at the window's edge is not in view: a press on it lands beside it)
                    let isShown = !seenRect.isNull && seenRect.width >= min(8, x.r.width) && seenRect.height >= min(8, x.r.height)
                    let r = isShown ? seenRect : x.r
                    // words already said as the name of the button or link they are in are not said twice
                    let isSaid = ["text", "picture"].contains(kind) && (name.isEmpty || under.contains(name.lowercased()))
                    if !isSaid, !(name.isEmpty && kind == "heading"), !x.r.isNull {
                        if !inPage { bars.append((out.count, x.r.midY)) }
                        out.append(Part(el, x, kind: kind, name: name, r: r.offsetBy(dx: -b.minX, dy: -b.minY), isShown: isShown))
                    }
                    if kind != "text", !name.isEmpty { under = name.lowercased() }
                }
                for k in x.kids { walk(k, inPage: inPage, under: under, clip: clip, depth: depth + 1) }
            }
            for w in wins {
                guard var x = axRead(w), let at = axPoint(w, kAXPositionAttribute), let size = axSize(w, kAXSizeAttribute) else { continue }
                let r = CGRect(origin: at, size: size)
                guard r.intersects(b) else { continue }
                // a browser names a page's parts only once it is asked what is at a spot of it: a page that names none yet is
                // asked so, and read again (8 Dec: a page opened seconds before read as nothing until the first press on it)
                if isBrowser {
                    func named(_ el: AXUIElement, _ depth: Int) -> Bool {
                        guard depth < 12, let y = axRead(el) else { return false }
                        if y.role == "AXWebArea" { return !y.kids.isEmpty }
                        return y.kids.contains { named($0, depth + 1) }
                    }
                    for n in 0..<5 where !x.kids.contains(where: { named($0, 0) }) {
                        var hit: AXUIElement?
                        nameParts(pid)
                        AXUIElementCopyElementAtPosition(AXUIElementCreateApplication(pid), Float(r.midX), Float(r.midY), &hit)
                        usleep(n == 0 ? 120_000 : 250_000)
                        if let again = axRead(w) { x = again }
                    }
                }
                // (the browser adds how much memory a page uses to its window's name, which is no change of the page)
                out.append(Part(w, x, kind: "window", name: oneLine(x.title.replacingOccurrences(of: " - High memory usage - [0-9.,]+ [KMG]B", with: "", options: .regularExpression), 100), r: r.offsetBy(dx: -b.minX, dy: -b.minY), isShown: true))
                pageTop = nil; bars = []
                for k in x.kids { walk(k, inPage: !isBrowser, under: "", clip: r.intersection(b), depth: 0) }
                if !all, let top = pageTop { for (i, y) in bars.reversed() where y < top { out.remove(at: i) } }
                if let top = pageTop { ownBars.append(CGRect(x: r.minX - b.minX, y: r.minY - b.minY, width: r.width, height: top - r.minY)) }
            }
        }
        return (out, isWhole)
    }

    /// What `look` says: each window and the parts that show in it, one to a line, or only the lines that hold `words`, those
    /// out of view too. Nil when there is no such line.
    private func look(_ words: String, all: Bool) async -> String? {
        let (ps, isWhole) = parts(all: all), want = words.lowercased()
        var out: [String] = [], head: String?, lines = 0, hidden = 0
        for p in ps {
            if p.kind == "window" { head = "window \"\(p.name)\"" + (p.el == ps.first?.el && browser != nil ? ((try? appleEvent("core", "getd", direct: prop("URL ", of: activeTab())).stringValue).flatMap { $0 }.map { ", its page \(oneLine($0, 160))" } ?? "") : ""); continue }
            if want.isEmpty ? !(p.isShown || p.isSaidOnly || all) : !(p.words.lowercased().contains(want) || "\(p.kind) \(p.name)".lowercased().contains(want)) { if want.isEmpty { hidden += 1 }; continue }
            lines += 1
            guard lines <= 400 else { continue }
            if let h = head { out.append(h); head = nil }
            out.append("  " + p.line + (p.isShown || p.isSaidOnly ? "" : " (out of view: `click` it by its name and it is brought into view)") + (all ? " [\(p.role) \(Int(p.r.width))x\(Int(p.r.height))]" : ""))
        }
        if !want.isEmpty {
            let hits = await drawn(want)
            if !hits.isEmpty { out.append("drawn on the screen:"); out += hits.prefix(20).map { "  \"\(oneLine($0.text, 100))\" at \(Int($0.r.midX)),\(Int($0.r.midY))" }; lines += hits.count }
        }
        if lines == 0 { return want.isEmpty && !ps.isEmpty ? "nothing on the screen names a part yet: look again in a moment, or take a picture" : nil }
        if lines > 400 { out.append("and \(lines - 400) more: `screen \(name) look WORDS` keeps the lines that hold WORDS") }
        if hidden > 0 { out.append("\(hidden) more parts are out of view, above or below: scroll, or `screen \(name) look WORDS` finds one") }
        if !isWhole { out.append("there is more than could be read in time: `screen \(name) look WORDS` finds a part by its name") }
        return out.joined(separator: "\n")
    }

    /// Where words are drawn on the screen now, read off its picture as eyes read them: what a page draws is not always where
    /// it tells a screen reader it is, and a part can lie under another.
    private func drawn(_ want: String) async -> [(text: String, r: CGRect)] {
        guard let img = try? await picture() else { return [] }
        let req = VNRecognizeTextRequest()
        req.recognitionLevel = .accurate; req.usesLanguageCorrection = false
        guard (try? VNImageRequestHandler(cgImage: img, options: [:]).perform([req])) != nil else { return [] }
        var out: [(text: String, r: CGRect)] = []
        let wins = windowsHere().filter { $0.layer == 0 }
        if ownBars.isEmpty { _ = parts(within: 2) }
        for o in req.results ?? [] {
            guard let c = o.topCandidates(1).first, let range = c.string.range(of: want, options: [.caseInsensitive, .diacriticInsensitive]) else { continue }
            let bb = (try? c.boundingBox(for: range))?.boundingBox ?? o.boundingBox
            let r = CGRect(x: bb.minX * size.width, y: (1 - bb.maxY) * size.height, width: bb.width * size.width, height: bb.height * size.height)
            // in a window of the task's, and not in the browser's own bars: an address is not the page
            let mid = CGPoint(x: bounds.minX + r.midX, y: bounds.minY + r.midY)
            guard wins.contains(where: { $0.r.contains(mid) }), !ownBars.contains(where: { $0.contains(CGPoint(x: r.midX, y: r.midY)) }) else { continue }
            out.append((c.string, r))
        }
        return out.sorted { $0.r.minY < $1.r.minY }
    }

    /// Where to press for the part a task means by its words: its name, with what it is before it when that tells two apart
    /// ("button Close"). What a screen reader reads by that name is checked against where the words are drawn: a part read at
    /// one spot and drawn at another, or lying under a list, is pressed where it is drawn. A part out of view is brought into
    /// view first.
    private func find(_ words: String, in read: [Part]?) async throws -> (at: CGPoint, said: String) {
        let ps = (read ?? parts().parts).filter { $0.kind != "window" && !$0.name.isEmpty }
        func named(_ want: String, _ kind: String?) -> [Part] {
            let of = ps.filter { kind == nil || $0.kind == kind }
            for test in [{ (n: String) in n == want }, { $0.hasPrefix(want) }, { $0.contains(want) }] as [(String) -> Bool] {
                var got = of.filter { test($0.name.lowercased()) }
                if got.isEmpty { continue }
                // of several, those that show; of those, the one that is more than words
                if got.contains(where: { $0.isShown }) { got = got.filter { $0.isShown } }
                if got.count > 1, got.filter({ $0.kind != "text" }).count == 1 { got = got.filter { $0.kind != "text" } }
                return got
            }
            return []
        }
        var want = oneLine(words, 200).lowercased()
        var got: [Part] = []
        if let kind = partKinds.first(where: { want.hasPrefix($0 + " ") }) {
            got = named(String(want.dropFirst(kind.count + 1)), kind)
            if !got.isEmpty { want = String(want.dropFirst(kind.count + 1)) }
        }
        if got.isEmpty { got = named(want, nil) }
        let hits = await drawn(want), whole = hits.filter { oneLine($0.text, 200).lowercased() == want }
        let one = whole.count == 1 ? whole.first : hits.count == 1 ? hits.first : nil
        func asDrawn(_ h: (text: String, r: CGRect), _ p: Part?) -> (at: CGPoint, said: String) {
            (CGPoint(x: h.r.midX, y: h.r.midY), (p.map { $0.words + ", pressed where it is drawn" } ?? "the words \"\(oneLine(h.text, 80))\" as drawn"))
        }
        let shown = got.filter { $0.isShown }, wordy = ["button", "link", "menu item", "tab", "text", "heading"]
        if shown.count == 1, let p = shown.first {
            // a part whose name is not drawn in it (a box to tick, a field), or not drawn as words at all (a button that is a
            // picture): its middle. One whose name is drawn in it: on those words, as what lies over a part hides its words too
            if hits.isEmpty || !wordy.contains(p.kind) { return (p.at, p.words) }
            if let h = hits.first(where: { p.r.contains(CGPoint(x: $0.r.midX, y: $0.r.midY)) }) { return (CGPoint(x: h.r.midX, y: h.r.midY), p.words) }
            if let one { return asDrawn(one, p) }
            return (p.at, p.words)
        }
        if shown.count > 1 {
            let inPlace = shown.filter { p in hits.contains { p.r.contains(CGPoint(x: $0.r.midX, y: $0.r.midY)) } }
            if inPlace.count == 1, let h = hits.first(where: { inPlace[0].r.contains(CGPoint(x: $0.r.midX, y: $0.r.midY)) }) {
                return (wordy.contains(inPlace[0].kind) ? CGPoint(x: h.r.midX, y: h.r.midY) : inPlace[0].at, inPlace[0].words)
            }
            if inPlace.isEmpty, let one { return asDrawn(one, nil) }
            throw Trouble("\(shown.count) parts read \"\(words)\": click the one you mean at its X Y\n" + shown.prefix(12).map { "  " + $0.line }.joined(separator: "\n"))
        }
        // read out only, or not read at all: where the words are drawn
        if let one { return asDrawn(one, got.first(where: { $0.isSaidOnly })) }
        if hits.count > 1 {
            throw Trouble("\"\(words)\" is drawn \(hits.count) times: click the one you mean at its X Y\n" + hits.prefix(12).map { "  \"\(oneLine($0.text, 80))\" at \(Int($0.r.midX)),\(Int($0.r.midY))" }.joined(separator: "\n"))
        }
        if let p = got.first(where: { !$0.isSaidOnly }) {
            AXUIElementPerformAction(p.el, "AXScrollToVisible" as CFString)
            try? await Task.sleep(nanoseconds: 400_000_000)
            guard let again = parts().parts.first(where: { $0.el == p.el }), again.isShown else { throw Trouble("\(p.words) is out of view and did not come into it: scroll to it, then click it") }
            return (again.at, again.words)
        }
        if let p = got.first { throw Trouble("\(p.words) is read out but drawn nowhere on the screen: choose it with the keys (down, up, enter; `look` says which is chosen), or click where a picture shows it") }
        throw Trouble("nothing on the screen reads \"\(words)\" or shows those words: `screen \(name) look` reads all there is, or click at an X Y of a picture")
    }

    /// What a press, a key or typing did, as a screen reader would notice it: the parts that show now and did not before, and
    /// those that went. A page still loading is read once more. `butCursor` leaves out the field typed into.
    private func changes(since before: (parts: [Part], isWhole: Bool), butCursor: Bool = false) async -> String {
        guard before.isWhole else { return "\n(the page has more parts than can be compared in time: `screen \(name) look WORDS` or a picture shows what it did)" }
        func counted(_ ps: [Part]) -> [String: [Part]] { Dictionary(grouping: ps.filter { ($0.isShown || $0.isSaidOnly) && !(butCursor && $0.hasCursor && $0.kind.hasSuffix("field")) }, by: { $0.words }) }
        let was = counted(before.parts)
        var came: [Part] = [], went: [String] = [], isSettling = false
        for n in 0..<2 {
            try? await Task.sleep(nanoseconds: n == 0 ? 350_000_000 : isSettling ? 450_000_000 : 700_000_000)
            let now = parts(within: 2.5)
            guard now.isWhole else { break }
            let has = counted(now.parts)
            came = now.parts.filter { p in has[p.words] != nil && (was[p.words]?.count ?? 0) < has[p.words]!.count && (p.isShown || p.isSaidOnly) && !(butCursor && p.hasCursor && p.kind.hasSuffix("field")) }
            // of several alike only as many as are new, the last ones
            var over: [String: Int] = [:]
            came = came.reversed().filter { p in over[p.words, default: 0] += 1; return over[p.words]! <= has[p.words]!.count - (was[p.words]?.count ?? 0) }.reversed()
            // a part that shows again standing otherwise (a field filled, a box ticked) is said once, as it is now
            let again = Set(came.map { $0.kind + $0.name })
            went = was.filter { $0.value.count > (has[$0.key]?.count ?? 0) && !again.contains($0.value[0].kind + $0.value[0].name) }.map { $0.key }.sorted()
            // what changed is read once more as it settles (a window that closed shows the page behind it a moment later)
            if !came.isEmpty || !went.isEmpty { if n == 0, !isSettling { isSettling = true; continue }; break }
            if isSettling { break }
        }
        if came.isEmpty, went.isEmpty { return "\nnothing a screen reader reads changed: if something should have, take a picture" }
        var s = ""
        if !came.isEmpty { s += "\nshows now:\n" + came.prefix(15).map { "  " + $0.line }.joined(separator: "\n") + (came.count > 15 ? "\n  and \(came.count - 15) more: `screen \(name) look` reads them all" : "") }
        if !went.isEmpty { s += "\ngone: " + went.prefix(10).joined(separator: "; ") + (went.count > 10 ? "; and \(went.count - 10) more" : "") }
        return s
    }

    /// Where typing went: the field that has the typing cursor and what it holds now, or that no field has it.
    private func typedInto() async -> String {
        try? await Task.sleep(nanoseconds: 150_000_000)
        guard let pid = try? keysGo(), let el = axElement(AXUIElementCreateApplication(pid), kAXFocusedUIElementAttribute), let x = axRead(el) else { return ", and nothing here has the typing cursor: click the field first" }
        let kind = partKind(x) ?? "", name = oneLine(!x.title.isEmpty ? x.title : !x.desc.isEmpty ? x.desc : x.place, 100), called = name.isEmpty ? "" : " \"\(name)\""
        if kind == "password field" { return " into password field\(called)" }
        if kind == "field" { return " into field\(called), which now holds \"\(oneLine(x.value, 80))\"" }
        return ", with the typing cursor in no field\(kind.isEmpty ? "" : " (it is on \(kind)\(called))"): if the page did not take them, click the field first"
    }

    // MARK: the browser

    static func browserApp() -> URL? {
        let fm = FileManager.default
        if let p = env["CODOPUS_SCREEN_BROWSER"], fm.fileExists(atPath: p) { return URL(fileURLWithPath: p) }
        // The person's own Google Chrome, as a second Chrome of its own with the screen's kept profile, so theirs keeps its
        // windows: started as a person starts it, with no remote debugging and no automation switch, so Google's sign-in and
        // captchas take it for the Chrome it is (7 Dec: Google refused to sign the person in on the Chrome that was driven through
        // its debugging port, and an hCaptcha would not pass). Then another Chromium browser of theirs; never Chrome for Testing
        for app in ["Google Chrome", "Brave Browser", "Microsoft Edge", "Chromium"] {
            for root in ["/Applications", NSHomeDirectory() + "/Applications"] where fm.fileExists(atPath: "\(root)/\(app).app") { return URL(fileURLWithPath: "\(root)/\(app).app") }
        }
        return nil
    }

    /// Start an app without it coming to the front; if it comes anyway, the app that was in front is put back.
    private func launch(_ url: URL, args: [String], isNew: Bool, hides: Bool) async throws -> NSRunningApplication {
        let front = NSWorkspace.shared.frontmostApplication
        let cfg = NSWorkspace.OpenConfiguration()
        cfg.activates = false; cfg.addsToRecentItems = false; cfg.arguments = args; cfg.createsNewApplicationInstance = isNew; cfg.hides = hides
        let app = try await NSWorkspace.shared.openApplication(at: url, configuration: cfg)
        Task { @MainActor in
            for _ in 0..<40 {
                try? await Task.sleep(nanoseconds: 100_000_000)
                if let f = front, !f.isTerminated, NSWorkspace.shared.frontmostApplication?.processIdentifier == app.processIdentifier { f.activate() }
            }
        }
        return app
    }

    private func openBrowser(_ url: String?, isNew: Bool) async throws -> String {
        guard AXIsProcessTrusted() else { throw Trouble("this app may not control other apps: allow it in System Settings, Privacy & Security, Accessibility") }
        let fm = FileManager.default
        if browser == nil || browser!.isTerminated {
            guard let app = Screen.browserApp() else { throw Trouble("no browser to open here: install Google Chrome") }
            browserApp = app
            // one kept profile holds the sign-ins from task to task; a second screen at the same time gets a copy of it, as a
            // browser shares its profile with no second one: the same sign-ins, and what is signed in there goes with the copy
            // (never a copy of the person's own Chrome folder: Chrome keeps the cookies and passwords of a data folder of its
            // own under another key than its usual folder's, "v11" for "v10", so that nothing can lift a person's sign-ins out
            // of their Chrome, and it drops every one it cannot read as it starts. Tried 8 Dec: 3,866 cookies copied, 4 left.
            // What the person's Chrome has saved comes here through their Google account's sync instead, passwords and all)
            let kept = "\(screensDir)/chrome"
            usesKept = !isAlive(profileHolder(kept))
            profile = usesKept ? kept : "\(screensDir)/\(name).browser"
            if usesKept {
                for f in ["SingletonLock", "SingletonCookie", "SingletonSocket"] { try? fm.removeItem(atPath: "\(kept)/\(f)") }
                // the profile the screens used before, driven through a debugging port, goes once nothing uses it: Google would
                // not sign anyone in there
                let old = "\(screensDir)/browser"
                if fm.fileExists(atPath: old), !isAlive(profileHolder(old)) { try? fm.removeItem(atPath: old) }
            }
            if !usesKept, fm.fileExists(atPath: kept + "/Default") {
                // (8 Dec, the person: "can't you just open more browsers? ... it's still my Chrome, it's still the same accounts".
                // The disk copies nothing until a file changes, and the tabs the kept one had open stay its own)
                try? fm.removeItem(atPath: profile)
                try? fm.copyItem(atPath: kept, toPath: profile)
                for f in ["SingletonLock", "SingletonCookie", "SingletonSocket", "Default/Sessions"] { try? fm.removeItem(atPath: "\(profile)/\(f)") }
            }
            try? fm.createDirectory(atPath: profile + "/Default", withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700])
            allowScripts(profile)
            let b = bounds
            let w = Int(min(size.width - 40, 1400)), h = Int(min(size.height - 70, 1000))
            var args = ["--user-data-dir=\(profile)", "--no-first-run", "--no-default-browser-check", "--window-position=\(Int(b.minX) + 20),\(Int(b.minY) + 45)", "--window-size=\(w),\(h)"]
            if let url { args.append(url) }
            let a = try await launch(app, args: args, isNew: true, hides: false)
            browser = a
            // it names the parts of its pages to accessibility from the start, so the task's presses find them
            Task { @MainActor in for _ in 0..<20 { try? await Task.sleep(nanoseconds: 250_000_000); if a.isTerminated { return }; nameParts(a.processIdentifier) } }
            savePids(); save()
            // its window comes up on this screen; one that comes up elsewhere is brought here, and so is each window it opens later
            var shown = false
            for _ in 0..<150 {
                try? await Task.sleep(nanoseconds: 100_000_000)
                if a.isTerminated { break }
                if pull(a) > 0 { shown = true; break }
            }
            guard shown else { throw Trouble("its browser started with no window") }
            for _ in 0..<30 where !windowsHere().contains(where: { $0.pid == a.processIdentifier }) { try? await Task.sleep(nanoseconds: 100_000_000) }
            pulls = 20
            focus = .app(a.processIdentifier)
            warm()
            // and its first page is there to be read before the task is told it is open
            await wake()
            for _ in 0..<16 { _ = parts(within: 1); if !ownBars.isEmpty { break }; try? await Task.sleep(nanoseconds: 400_000_000) }
            say("Opened its browser on the screen")
            return "its browser, \(a.localizedName ?? "Chrome"), is open on the screen\(url.map { ", at \($0)" } ?? "")"
        }
        guard let url else { return "its browser is open on the screen" }
        if isNew || pull(browser!) == 0 { try handOver(url) } else { try appleEvent("core", "setd", direct: prop("URL ", of: activeTab()), params: ["data": NSAppleEventDescriptor(string: url)]) }
        focus = .app(browser!.processIdentifier)
        warm()
        say("Went to a page in its browser")
        return "its browser is at \(url)"
    }

    /// Asks the browser what is in its page now and then for a few seconds: it names a page's parts to accessibility only once
    /// asked, so the task's first press finds them.
    private func warm() {
        guard let b = browser else { return }
        let app = AXUIElementCreateApplication(b.processIdentifier), at = CGPoint(x: bounds.midX, y: bounds.midY)
        Task { @MainActor in
            for _ in 0..<8 {
                try? await Task.sleep(nanoseconds: 400_000_000)
                var hit: AXUIElement?
                nameParts(b.processIdentifier)
                AXUIElementCopyElementAtPosition(app, Float(at.x), Float(at.y), &hit)
            }
        }
    }

    /// A new tab at URL, through the browser itself as a second start of it would: it hands the address to the one running.
    private func handOver(_ url: String) throws {
        guard let app = browserApp, let exe = Bundle(url: app)?.executableURL else { throw Trouble("its browser is not open") }
        let p = Process()
        p.executableURL = exe; p.arguments = ["--user-data-dir=\(profile)", url]
        p.standardInput = FileHandle.nullDevice; p.standardOutput = FileHandle.nullDevice; p.standardError = FileHandle.nullDevice
        try p.run(); p.waitUntilExit()
        pulls = 20
    }

    // the browser's own scripting, as an AppleScript would use it, sent to the screen's browser alone by its process
    private func activeTab() -> NSAppleEventDescriptor {
        prop("acTa", of: objectSpecifier("cwin", form: "indx", NSAppleEventDescriptor(int32: 1), in: nil))
    }
    private func prop(_ code: String, of container: NSAppleEventDescriptor) -> NSAppleEventDescriptor {
        objectSpecifier("prop", form: "prop", NSAppleEventDescriptor(typeCode: fourCC(code)), in: container)
    }
    private func objectSpecifier(_ cls: String, form: String, _ data: NSAppleEventDescriptor, in container: NSAppleEventDescriptor?) -> NSAppleEventDescriptor {
        let r = NSAppleEventDescriptor.record()
        r.setDescriptor(NSAppleEventDescriptor(typeCode: fourCC(cls)), forKeyword: fourCC("want"))
        r.setDescriptor(NSAppleEventDescriptor(enumCode: fourCC(form)), forKeyword: fourCC("form"))
        r.setDescriptor(data, forKeyword: fourCC("seld"))
        r.setDescriptor(container ?? NSAppleEventDescriptor.null(), forKeyword: fourCC("from"))
        return r.coerce(toDescriptorType: fourCC("obj ")) ?? r
    }
    @discardableResult private func appleEvent(_ cls: String, _ id: String, direct: NSAppleEventDescriptor, params: [String: NSAppleEventDescriptor] = [:]) throws -> NSAppleEventDescriptor {
        guard let b = browser, !b.isTerminated else { throw Trouble("its browser is not open: `screen \(name) browser URL` opens it") }
        let e = NSAppleEventDescriptor(eventClass: fourCC(cls), eventID: fourCC(id), targetDescriptor: NSAppleEventDescriptor(processIdentifier: b.processIdentifier),
                                       returnID: AEReturnID(kAutoGenerateReturnID), transactionID: AETransactionID(kAnyTransactionID))
        e.setParam(direct, forKeyword: fourCC("----"))
        for (k, v) in params { e.setParam(v, forKeyword: fourCC(k)) }
        let reply: NSAppleEventDescriptor
        do { reply = try e.sendEvent(options: [.waitForReply], timeout: 20) } catch {
            let n = (error as NSError).code
            if n == -1743 { throw Trouble("this Mac does not let it script its browser: allow it in System Settings, Privacy & Security, Automation") }
            throw Trouble("its browser did not answer (\(n))")
        }
        if let n = reply.paramDescriptor(forKeyword: fourCC("errn")), n.int32Value != 0 {
            throw Trouble(reply.paramDescriptor(forKeyword: fourCC("errs"))?.stringValue ?? "its browser refused (\(n.int32Value))")
        }
        return reply.paramDescriptor(forKeyword: fourCC("----")) ?? NSAppleEventDescriptor.null()
    }

    /// JavaScript in the page that shows, as the browser's own scripting runs it: what it gives back, as words or JSON. An
    /// expression's promise is waited for; statements give their last value.
    private func script(_ code: String) async throws -> String {
        func run(_ js: String) throws -> NSAppleEventDescriptor { try appleEvent("CrSu", "ExJa", direct: activeTab(), params: ["JvSc": NSAppleEventDescriptor(string: js)]) }
        let wrapped = """
        (()=>{const s=v=>typeof v==='string'?v:(JSON.stringify(v)??'');const v=(
        \(code)
        );if(v&&typeof v.then==='function'){window.__codopusScreen=undefined;v.then(r=>window.__codopusScreen=['\u{1}'+s(r)],e=>window.__codopusScreen=['\u{2}'+String(e)]);return '\u{3}'}return '\u{1}'+s(v)})()
        """
        var got = try run(wrapped).stringValue ?? ""
        if got == "\u{3}" {
            for _ in 0..<150 {
                try? await Task.sleep(nanoseconds: 100_000_000)
                if let r = try run("window.__codopusScreen?window.__codopusScreen[0]:''").stringValue, !r.isEmpty { got = r; break }
            }
            if got == "\u{3}" { throw Trouble("the script's promise did not settle in 15 seconds") }
        }
        if got.hasPrefix("\u{1}") { return String(got.dropFirst()) }
        if got.hasPrefix("\u{2}") { throw Trouble(String(got.dropFirst())) }
        // not an expression: run as statements, their last value given back
        return words(of: try run(code))
    }
    private func words(of d: NSAppleEventDescriptor) -> String {
        if d.descriptorType == fourCC("list") {
            return "[" + (0..<d.numberOfItems).compactMap { d.atIndex($0 + 1) }.map { words(of: $0) }.joined(separator: ",") + "]"
        }
        if d.descriptorType == fourCC("msng") || d.descriptorType == fourCC("null") { return "" }
        return d.stringValue ?? ""
    }

    // MARK: apps

    private func openApp(_ app: String, args: [String]) async throws -> String {
        guard AXIsProcessTrusted() else { throw Trouble("this app may not control other apps: allow it in System Settings, Privacy & Security, Accessibility") }
        let fm = FileManager.default
        var url: URL?
        if app.hasPrefix("/") || app.hasPrefix("~") { url = URL(fileURLWithPath: (app as NSString).expandingTildeInPath) }
        else if app.contains("."), let u = NSWorkspace.shared.urlForApplication(withBundleIdentifier: app) { url = u }
        else {
            let file = app.hasSuffix(".app") ? app : app + ".app"
            for root in ["/Applications", "/System/Applications", "/System/Applications/Utilities", "/Applications/Utilities", NSHomeDirectory() + "/Applications"] where fm.fileExists(atPath: "\(root)/\(file)") { url = URL(fileURLWithPath: "\(root)/\(file)"); break }
        }
        guard let url, fm.fileExists(atPath: url.path) else { throw Trouble("no app \"\(app)\" on this Mac") }
        let bundle = Bundle(url: url)?.bundleIdentifier
        // an app the person already has open keeps its windows where they are: the task gets a copy of its own
        let isOpen = bundle != nil && NSWorkspace.shared.runningApplications.contains { $0.bundleIdentifier == bundle }
        let a = try await launch(url, args: args, isNew: isOpen, hides: true)
        apps.append(a)
        savePids()
        // it starts hidden, its windows are moved here, and only then shown: nothing shows on the person's screen
        var moved = 0
        for _ in 0..<50 {
            try? await Task.sleep(nanoseconds: 100_000_000)
            moved = pull(a)
            if moved > 0 { break }
        }
        a.unhide()
        pulls = 20
        focus = .app(a.processIdentifier)
        let nameShown = a.localizedName ?? app
        say("Opened \(nameShown) on the screen")
        return moved > 0 ? "\(nameShown) is open on the screen" : "\(nameShown) started, with no window yet"
    }

    /// Move an app's windows that are not on this screen onto it. Returns how many windows it has here.
    @discardableResult private func pull(_ app: NSRunningApplication) -> Int {
        guard !app.isTerminated else { return 0 }
        let el = AXUIElementCreateApplication(app.processIdentifier)
        guard let wins: [AXUIElement] = axValue(el, kAXWindowsAttribute) else { return 0 }
        let b = bounds
        var n = 0
        for (i, w) in wins.enumerated() {
            guard let p = axPoint(w, kAXPositionAttribute), var s = axSize(w, kAXSizeAttribute) else { continue }
            n += 1
            if b.contains(CGRect(origin: p, size: s)) { continue }
            s.width = min(s.width, b.width - 40); s.height = min(s.height, b.height - 70)
            var to = CGPoint(x: b.minX + 20 + CGFloat(i % 5) * 24, y: b.minY + 45 + CGFloat(i % 5) * 24)
            if let v = AXValueCreate(.cgSize, &s) { AXUIElementSetAttributeValue(w, kAXSizeAttribute as CFString, v) }
            if let v = AXValueCreate(.cgPoint, &to) { AXUIElementSetAttributeValue(w, kAXPositionAttribute as CFString, v) }
        }
        return n
    }
    private func pullAll() {
        apps.removeAll { $0.isTerminated }
        for a in apps { pull(a) }
        if let b = browser, !b.isTerminated { pull(b) }
    }

    // MARK: hands

    /// An event to one app alone, as the Mac gives it a hand's: the window it is for is named, so it lands there though the app
    /// is not the one in front, and nothing moves the person's own pointer or changes their app in front.
    private func post(_ e: CGEvent, to pid: pid_t, window: Int? = nil, frame: CGRect? = nil) {
        if let window {
            e.setIntegerValueField(CGEventField(rawValue: 91)!, value: Int64(window))
            e.setIntegerValueField(CGEventField(rawValue: 92)!, value: Int64(window))
        }
        // where in its window, which the Mac fills in for a hand's event: without it an app takes the press as at its corner
        if let frame { CGEventSetWindowLocation(e, CGPoint(x: e.location.x - frame.minX, y: e.location.y - frame.minY)) }
        e.postToPid(pid)
    }

    /// Whether a part is of a page, not of the browser's own bars.
    private func inPage(_ part: AXUIElement) -> Bool {
        var el = part
        for _ in 0..<40 {
            guard let up = axElement(el, kAXParentAttribute) else { return false }
            if (axValue(up, kAXRoleAttribute) as String?) == "AXWebArea" { return true }
            el = up
        }
        return false
    }
    /// Whether an app's window takes a hand's mouse while it is not in front: the browser's do.
    private func takesHand(_ pid: pid_t) -> Bool { hasHand && pid == browser?.processIdentifier }
    /// Before a gesture of a hand's: its window is told it has the keys, so the press counts and the typing after it goes there.
    private func reach(_ pid: pid_t, _ id: Int) async {
        handGesture = Int64(DispatchTime.now().uptimeNanoseconds % 1_000_000_000)
        keysAt = id; keysSince = Date()
        giveKeys(pid, window: id)
        try? await Task.sleep(nanoseconds: 50_000_000)
    }

    /// The task's hands as the Mac's own mouse, for the few things that read the mouse itself and take nothing sent to one
    /// app (a slider that asks which button is down, a drag between two parts of a page): the person's pointer is borrowed for
    /// the moment it takes and put back, and so is their app in front.
    private func borrowed(at p: CGPoint, _ play: () -> Bool) async throws {
        guard case .window(let pid, _, _, _, _) = spot(p) else { throw Trouble("nothing is open at \(Int(p.x)),\(Int(p.y))") }
        let front = NSWorkspace.shared.frontmostApplication
        func isFront(_ q: pid_t) -> Bool { NSWorkspace.shared.frontmostApplication?.processIdentifier == q }
        // the Mac's own mouse goes to the app in front: the screen's app is put there first, and the person's back after
        isBorrowing = true
        defer { isBorrowing = false }
        bringFront(pid)
        for _ in 0..<30 where !isFront(pid) { try? await Task.sleep(nanoseconds: 20_000_000) }
        let done = play()
        try? await Task.sleep(nanoseconds: 80_000_000)
        if let f = front, !f.isTerminated, f.processIdentifier != pid {
            for n in 0..<40 where !isFront(f.processIdentifier) || n < 3 {
                if n % 5 == 0 { bringFront(f.processIdentifier, app: f) }
                try? await Task.sleep(nanoseconds: 25_000_000)
            }
        }
        guard done else { throw Trouble("nothing is open there") }
    }

    /// A press off the window's edge, which lands on nothing: a window that has just got the keys (a new tab, a popup closed)
    /// takes its first press only as that, and this is the one it takes so, so the press that follows counts.
    private func primer(_ pid: pid_t, _ id: Int, _ r: CGRect) async {
        let off = CGPoint(x: -1, y: -1)
        hand(.leftMouseDown, at: off, pid: pid, window: id, frame: r, isPrimer: true)
        try? await Task.sleep(nanoseconds: 2_000_000)
        hand(.leftMouseUp, at: off, pid: pid, window: id, frame: r, isPrimer: true)
        try? await Task.sleep(nanoseconds: 100_000_000)
    }

    private func click(_ p: CGPoint, right: Bool, count: Int, reader: Bool = false, pointer: Bool = false) async throws -> String {
        glass?.show(p)
        if pointer {
            var said = ""
            try await borrowed(at: p) { said = personClick(p, right: right, count: count, asTask: true); return said.hasPrefix("clicked") }
            return said
        }
        guard case .window(let pid, let id, let g, let owner, let r) = spot(p) else {
            throw Trouble("nothing is open at \(Int(p.x)),\(Int(p.y)): the bar along the top and the bare screen take no clicks")
        }
        focus = .app(pid)
        // the browser gets a hand's press at that very spot, whatever is there. A right click it takes only as a left one, so
        // that stays a screen reader's
        if takesHand(pid), !right, !reader {
            // a list of choices would open its menu as the Mac's own, which brings the browser in front and takes the person's
            // keys: it gets the typing cursor instead, and the choice is typed
            var hit: AXUIElement?
            // a page new to the browser names its parts a moment after it is asked: all there is at the point till then is the page
            for n in 0..<3 {
                if n > 0 { nameParts(pid); try? await Task.sleep(nanoseconds: 150_000_000) }
                guard AXUIElementCopyElementAtPosition(AXUIElementCreateApplication(pid), Float(g.x), Float(g.y), &hit) == .success, let el = hit, (axValue(el, kAXRoleAttribute) as String?) == "AXWebArea",
                      ((axValue(el, kAXChildrenAttribute) as [AXUIElement]?) ?? []).isEmpty else { break }
            }
            if let el = hit, (axValue(el, kAXRoleAttribute) as String?) == "AXPopUpButton", inPage(el) {
                AXUIElementSetAttributeValue(el, kAXFocusedAttribute as CFString, kCFBooleanTrue)
                say("Put the typing cursor on a list of choices in \(owner)")
                return "put the typing cursor on a list of choices, which opens no menu here: `screen \(name) type` the first letters of the choice you want, then look"
            }
            await reach(pid, id)
            hand(.mouseMoved, at: g, pid: pid, window: id, frame: r)
            try? await Task.sleep(nanoseconds: 20_000_000)
            await primer(pid, id, r)
            for n in 1...max(count, 1) {
                if n > 1 { try? await Task.sleep(nanoseconds: 80_000_000) }
                hand(.leftMouseDown, at: g, pid: pid, window: id, frame: r, clicks: n)
                try? await Task.sleep(nanoseconds: 30_000_000)
                hand(.leftMouseUp, at: g, pid: pid, window: id, frame: r, clicks: n)
            }
            try? await Task.sleep(nanoseconds: 60_000_000)
            say("Clicked at \(Int(p.x)), \(Int(p.y)) in \(owner)")
            return "\(count > 1 ? "double-clicked" : "clicked") at \(Int(p.x)),\(Int(p.y)) in \(owner)"
        }
        // elsewhere what is there is pressed through accessibility, as a screen reader presses it: every app takes that while it
        // is not the one in front, and the person's own pointer and app in front stay theirs
        if let done = press(at: g, in: pid, right: right, count: count) {
            say("\(done.capitalizedFirst) in \(owner)")
            return "\(done) in \(owner)"
        }
        if pid == browser?.processIdentifier {
            throw Trouble("nothing at \(Int(p.x)),\(Int(p.y)) in its browser takes \(right ? "a right click" : "a screen reader's press"): \(right ? "it opens a menu only on a link, button, box or field" : "click there without --reader")")
        }
        // a Mac app's own spot that names no part: the click as a hand's, for the apps that take it in the background
        if let e = CGEvent(mouseEventSource: nil, mouseType: .mouseMoved, mouseCursorPosition: g, mouseButton: .left) { post(e, to: pid, window: id, frame: r) }
        let (down, up, btn): (CGEventType, CGEventType, CGMouseButton) = right ? (.rightMouseDown, .rightMouseUp, .right) : (.leftMouseDown, .leftMouseUp, .left)
        for n in 1...count {
            for t in [down, up] {
                guard let e = CGEvent(mouseEventSource: nil, mouseType: t, mouseCursorPosition: g, mouseButton: btn) else { continue }
                e.setIntegerValueField(.mouseEventClickState, value: Int64(n))
                post(e, to: pid, window: id, frame: r)
                try? await Task.sleep(nanoseconds: 40_000_000)
            }
        }
        say("Clicked at \(Int(p.x)), \(Int(p.y)) in \(owner)")
        return "clicked at \(Int(p.x)),\(Int(p.y)) in \(owner)"
    }

    /// Presses the part of an app at a point through accessibility: the part there, or the nearest part holding it that takes a
    /// press; a field there gets the typing cursor. Nil when nothing there takes one.
    private func press(at g: CGPoint, in pid: pid_t, right: Bool, count: Int) -> String? {
        let app = AXUIElementCreateApplication(pid)
        // a browser draws its own parts and names them only once it is asked to, and a page a moment after that: until then all
        // there is at the point is the page itself, so it is asked again for up to three seconds
        if pid == browser?.processIdentifier { nameParts(pid) }
        let action = right ? "AXShowMenu" : kAXPressAction as String
        for n in 0..<12 {
            if n > 0 { usleep(250_000) }
            var hit: AXUIElement?
            guard AXUIElementCopyElementAtPosition(app, Float(g.x), Float(g.y), &hit) == .success, var el = hit else { continue }
            for _ in 0..<12 {
                let role: String = axValue(el, kAXRoleAttribute) ?? ""
                if role == "AXWindow" { if let done = pressWithin(el, at: g, action: action) { return done }; break }
                if ["AXWebArea", "AXApplication", "AXScrollArea", "AXSplitGroup"].contains(role) { break }
                if !right, ["AXTextField", "AXTextArea", "AXComboBox", "AXSearchField", "AXSecureTextField"].contains(role) {
                    AXUIElementSetAttributeValue(el, kAXFocusedAttribute as CFString, kCFBooleanTrue)
                    return "put the typing cursor in a field"
                }
                var names: CFArray?
                AXUIElementCopyActionNames(el, &names)
                if (names as? [String] ?? []).contains(action), AXUIElementPerformAction(el, action as CFString) == .success {
                    for _ in 1..<max(count, 1) { usleep(60_000); AXUIElementPerformAction(el, action as CFString) }
                    let label: String = [kAXTitleAttribute, kAXDescriptionAttribute, kAXValueAttribute].lazy.compactMap { (k: String) -> String? in axValue(el, k) }.first { !$0.isEmpty } ?? ""
                    let what = role.hasPrefix("AX") ? String(role.dropFirst(2)).lowercased() : "part"
                    return "\(right ? "opened the menu of" : "pressed") \(what == "group" || what == "unknown" ? "the part" : what == "statictext" ? "the words" : what)\(label.isEmpty ? "" : " \"\(label.prefix(60))\"")"
                }
                guard let parent = axElement(el, kAXParentAttribute) else { break }
                el = parent
            }
            // a Mac app's own window answers at once: only a browser's page is asked again
            if pid != browser?.processIdentifier { return nil }
        }
        return nil
    }

    /// The smallest part of a window at a point that takes the press, looked for among all its parts but a page's: what a window
    /// draws itself (a browser's tabs, its bubbles) is not always found by asking what is at the point.
    private func pressWithin(_ window: AXUIElement, at g: CGPoint, action: String) -> String? {
        var queue = [window], best: (AXUIElement, CGFloat)?, seen = 0
        while !queue.isEmpty, seen < 3000 {
            let el = queue.removeFirst(); seen += 1
            let role: String = axValue(el, kAXRoleAttribute) ?? ""
            if role == "AXWebArea" { continue }
            if role != "AXWindow", let p = axPoint(el, kAXPositionAttribute), let z = axSize(el, kAXSizeAttribute), z.width > 0 {
                guard CGRect(origin: p, size: z).contains(g) else { continue }
                var names: CFArray?
                AXUIElementCopyActionNames(el, &names)
                if (names as? [String] ?? []).contains(action), best == nil || z.width * z.height < best!.1 { best = (el, z.width * z.height) }
            }
            queue += (axValue(el, kAXChildrenAttribute) as [AXUIElement]?) ?? []
        }
        guard let (el, _) = best, AXUIElementPerformAction(el, action as CFString) == .success else { return nil }
        let label: String = [kAXTitleAttribute, kAXDescriptionAttribute].lazy.compactMap { (k: String) -> String? in axValue(el, k) }.first { !$0.isEmpty } ?? ""
        let role: String = axValue(el, kAXRoleAttribute) ?? ""
        return "\(action == "AXShowMenu" ? "opened the menu of" : "pressed") \(role == "AXRadioButton" || role == "AXTab" ? "tab" : role.hasPrefix("AX") ? String(role.dropFirst(2)).lowercased() : "part")\(label.isEmpty ? "" : " \"\(label.prefix(60))\"")"
    }

    /// One mouse step (mouseMoved, mousePressed, mouseReleased) at a point of the screen. While a button is down, the steps go to
    /// the window it went down in, as a hand's drag does.
    private func pointer(_ kind: String, at p: CGPoint, buttons: Int, right: Bool = false, count: Int = 1) async throws {
        let g = CGPoint(x: bounds.minX + p.x, y: bounds.minY + p.y)
        var target: (pid: pid_t, id: Int, frame: CGRect)?
        if kind != "mousePressed", buttons != 0 || kind == "mouseReleased", let held = pressedAt { target = held }
        else if case .window(let pid, let id, _, _, let r) = spot(p) { target = (pid, id, r) }
        if kind == "mouseReleased" { pressedAt = nil }
        guard let target else { return }
        if kind == "mousePressed" { focus = .app(target.pid); pressedAt = target }
        let t: CGEventType = kind == "mousePressed" ? (right ? .rightMouseDown : .leftMouseDown) : kind == "mouseReleased" ? (right ? .rightMouseUp : .leftMouseUp)
            : buttons != 0 ? (right ? .rightMouseDragged : .leftMouseDragged) : .mouseMoved
        if takesHand(target.pid) {
            if kind != "mouseReleased", buttons == 0 || kind == "mousePressed" { await reach(target.pid, target.id) }
            if kind == "mousePressed" { await primer(target.pid, target.id, target.frame) }
            hand(t, at: g, pid: target.pid, window: target.id, frame: target.frame, clicks: count, button: right ? .right : .left)
            return
        }
        guard let e = CGEvent(mouseEventSource: nil, mouseType: t, mouseCursorPosition: g, mouseButton: right ? .right : .left) else { return }
        e.setIntegerValueField(.mouseEventClickState, value: Int64(count))
        post(e, to: target.pid, window: target.id, frame: target.frame)
    }

    private func scroll(at p: CGPoint, dx: CGFloat, dy: CGFloat) async throws {
        guard case .window(let pid, let id, let g, _, let r) = spot(p) else { return }
        if takesHand(pid) {
            // the wheel turns over the point, in steps as a hand's does, so what is under it scrolls: a frame, a list, a popup
            await reach(pid, id)
            hand(.mouseMoved, at: g, pid: pid, window: id, frame: r)
            try? await Task.sleep(nanoseconds: 15_000_000)
            var left = CGPoint(x: dx, y: dy)
            while left.x != 0 || left.y != 0 {
                let step = CGPoint(x: max(-120, min(120, left.x)), y: max(-120, min(120, left.y)))
                hand(.scrollWheel, at: g, pid: pid, window: id, frame: r, wheel: step)
                left.x -= step.x; left.y -= step.y
                try? await Task.sleep(nanoseconds: 25_000_000)
            }
            try? await Task.sleep(nanoseconds: 200_000_000)
            return
        }
        if pid == browser?.processIdentifier {
            // the page scrolls the part under the point that scrolls, as a wheel there would
            _ = try await script("""
            (()=>{const x=\(g.x)-screenX-(outerWidth-innerWidth)/2,y=\(g.y)-screenY-(outerHeight-innerHeight);let e=document.elementFromPoint(x,y);
            while(e&&e!==document.body&&!(e.scrollHeight>e.clientHeight&&/(auto|scroll)/.test(getComputedStyle(e).overflowY)||e.scrollWidth>e.clientWidth&&/(auto|scroll)/.test(getComputedStyle(e).overflowX)))e=e.parentElement;
            (e&&e!==document.body?e:document.scrollingElement||document.body).scrollBy(\(dx),\(dy));return ''})()
            """)
            return
        }
        guard let e = CGEvent(scrollWheelEvent2Source: nil, units: .pixel, wheelCount: 2, wheel1: Int32(-dy), wheel2: Int32(-dx), wheel3: 0) else { return }
        e.location = g
        post(e, to: pid, window: id, frame: r)
    }

    /// The app that keys go to: the one last clicked or opened here.
    private func keysGo() throws -> pid_t {
        if case .app(let pid) = focus, isAlive(pid) { return pid }
        if let b = browser, !b.isTerminated { return b.processIdentifier }
        throw Trouble("nothing here takes typing yet: open the browser or an app and click where the words go")
    }

    /// Before keys go to the browser its window is told it has them, as before a press: a page takes typing only in a window
    /// that has, and once the person's app has been in front again (they handed the screen back, the task borrowed their
    /// pointer) the browser's has not. (8 Dec: after Hand back typing went nowhere until the next click.)
    private func holdKeys(_ pid: pid_t) async {
        guard takesHand(pid) else { return }
        let here = windowsHere().filter { $0.pid == pid && $0.layer == 0 }
        guard let w = here.first(where: { $0.id == keysAt }) ?? here.first else { return }
        if keysAt == w.id, keysSince > yielded { return }
        await reach(pid, w.id)
        // and it takes them with its first press, which lands on nothing
        await primer(pid, w.id, w.r)
    }

    /// A browser whose window has never had the keys draws its page late and names none of its parts, so there is no picture
    /// of it and nothing to read until the first press: it is given the keys as it opens, and again when a page reads as nothing.
    /// (8 Dec: a page opened in a browser just started read as nothing for fifteen seconds, until the task typed.)
    private func wake() async {
        guard let b = browser, !b.isTerminated else { return }
        keysSince = .distantPast
        await holdKeys(b.processIdentifier)
    }

    private func type(_ text: String) async throws {
        let pid = try keysGo()
        await holdKeys(pid)
        for unit in text.utf16 {
            for down in [true, false] {
                guard let e = CGEvent(keyboardEventSource: nil, virtualKey: 0, keyDown: down) else { continue }
                var c = unit
                if unit == 10 { e.setIntegerValueField(.keyboardEventKeycode, value: 36); c = 13 }
                e.keyboardSetUnicodeString(stringLength: 1, unicodeString: &c)
                e.postToPid(pid)
            }
            try? await Task.sleep(nanoseconds: 8_000_000)
        }
    }

    /// A shortcut with ⌘ is its app's menu item: an app that is not the one in front takes it only as a press of that item.
    private func menuItem(_ st: Stroke, in pid: pid_t) -> AXUIElement? {
        guard st.cmd || st.ctrl, let bar: AXUIElement = axElement(AXUIElementCreateApplication(pid), kAXMenuBarAttribute) else { return nil }
        let want = (st.key.text ?? st.key.key).uppercased()
        let mods = (st.shift ? 1 : 0) | (st.alt ? 2 : 0) | (st.ctrl ? 4 : 0) | (st.cmd ? 0 : 8)
        func look(_ el: AXUIElement, _ depth: Int) -> AXUIElement? {
            guard depth < 4, let kids: [AXUIElement] = axValue(el, kAXChildrenAttribute) else { return nil }
            for k in kids {
                if let c: String = axValue(k, kAXMenuItemCmdCharAttribute), c.uppercased() == want, (axValue(k, kAXMenuItemCmdModifiersAttribute) as NSNumber?)?.intValue == mods,
                   (axValue(k, kAXEnabledAttribute) as Bool?) != false { return k }
                if let f = look(k, depth + 1) { return f }
            }
            return nil
        }
        return look(bar, 0)
    }

    private func press(_ st: Stroke) async throws {
        let pid = try keysGo()
        await holdKeys(pid)
        if st.cmd, !st.alt, !st.ctrl, !st.shift {
            let k = st.key.key.lowercased()
            // select all and paste act on what has the typing cursor, which an app not in front keeps to itself: done through
            // accessibility, and the clipboard's words typed in
            if k == "a", let el = axElement(AXUIElementCreateApplication(pid), kAXFocusedUIElementAttribute), let v: String = axValue(el, kAXValueAttribute) {
                var r = CFRange(location: 0, length: (v as NSString).length)
                if let range = AXValueCreate(.cfRange, &r), AXUIElementSetAttributeValue(el, kAXSelectedTextRangeAttribute as CFString, range) == .success { return }
            }
            if k == "v", let words = NSPasteboard.general.string(forType: .string) { try await type(words); return }
        }
        if let item = menuItem(st, in: pid), AXUIElementPerformAction(item, kAXPressAction as CFString) == .success { return }
        for down in [true, false] {
            guard let e = CGEvent(keyboardEventSource: nil, virtualKey: st.key.mac == 0xFFFF ? 0 : st.key.mac, keyDown: down) else { continue }
            e.flags = st.flags
            if st.key.mac == 0xFFFF, let t = st.key.text { var u = Array(t.utf16); e.keyboardSetUnicodeString(stringLength: u.count, unicodeString: &u) }
            e.postToPid(pid)
            try? await Task.sleep(nanoseconds: 12_000_000)
        }
    }

    // MARK: the person's window

    /// Taking control leaves every window on the screen: the person works it through their window onto it, which shows over
    /// everything on their display. Their clicks, scrolls and drags there are played at the matching point of the screen as
    /// the Mac's own (an app takes those as a hand's, where one sent to it in the background was never delivered, 7 Dec), and
    /// their keys go to the screen's app, which is put in front. Handing back puts their own app in front again.
    /// (7 Dec: moving the windows to the person put them on another desktop when their Claude was full screen.)
    func give(toPerson: Bool, isClosed: Bool = false) {
        guard isPersons != toPerson else { return }
        isPersons = toPerson
        if toPerson {
            let front = NSWorkspace.shared.frontmostApplication
            if let front, front.processIdentifier != getpid(), !taskApps().contains(where: { $0.processIdentifier == front.processIdentifier }) { frontBefore = front }
            // their keys go to the task's app at once: the one it last worked in
            var to = browser
            if case .app(let pid) = focus, let a = taskApps().first(where: { $0.processIdentifier == pid }) { to = a }
            if env["CODOPUS_SCREEN_QUIET"] == nil, let to, !to.isTerminated { bringFront(to.processIdentifier) }
        } else {
            // the app they had in front before is in front again, where the screen's app still is
            let mine = taskApps().map { $0.processIdentifier } + [getpid()]
            if let f = frontBefore, !f.isTerminated, let now = NSWorkspace.shared.frontmostApplication, mine.contains(now.processIdentifier) { bringFront(f.processIdentifier, app: f) }
        }
        yielded = Date()
        say(toPerson ? "The person took the screen" : "The task has the screen back")
        // (their window closed is no hand back: what waits for one is told so, exit 6, and the question it was opened for stays)
        if !toPerson { for w in waiters { w(isClosed ? ["ok": false, "code": 6, "text": "the person closed their window before handing the screen back"] : ["ok": true, "text": "the person handed the screen back"]) }; waiters = [] }
        dress(); save()
        // a window opened for their hands closes as they hand back; one opened to watch goes on watching
        if !toPerson, forHands { window?.close() }
    }

    /// An app came in front. The person's own is remembered; the screen's, come there by itself just after the task did
    /// something in it (a menu it opened, a page it was sent to), gives way to the person's again, so their keys stay theirs.
    private func cameFront(_ app: NSRunningApplication?) {
        guard let app, app.processIdentifier != getpid() else { return }
        let isMine = taskApps().contains(where: { $0.processIdentifier == app.processIdentifier })
        // the person's window onto the screen is over the app they opened it from, and no other: it steps aside as they turn
        // to another app, and is back as they return (8 Dec, the person: "It should only open on top of Claude and no other app")
        if let win = window, let host = frontBefore {
            // (while their hands are on the screen it never steps aside: a sheet of the Mac's own, as Touch ID's, or the screen's
            // app coming in front as they type, hid it and showed it again. 8 Dec, the person: "the screen was flashing on and
            // off, in front of or behind Claude. If I'm on the screen, I should obviously always see the screen")
            if isPersons || isMine || app.processIdentifier == host.processIdentifier { win.orderFrontRegardless() } else { win.orderOut(nil) }
        }
        guard isMine else { personsFront = app; yielded = Date(); return }
        guard !isPersons, !isBorrowing, env["CODOPUS_SCREEN_FRONT"] == nil, Date().timeIntervalSince(actedAt) < 5, let f = personsFront, !f.isTerminated else { return }
        bringFront(f.processIdentifier, app: f)
    }

    private func taskApps() -> [NSRunningApplication] { (apps + [browser].compactMap { $0 }).filter { !$0.isTerminated } }

    /// An app put in front as a person's click would, so keys go to it: through accessibility, as the Mac refuses a program in
    /// the background that asks to bring another forward (macOS 14).
    private func bringFront(_ pid: pid_t, app: NSRunningApplication? = nil) {
        if AXUIElementSetAttributeValue(AXUIElementCreateApplication(pid), kAXFrontmostAttribute as CFString, kCFBooleanTrue) != .success {
            (app ?? NSRunningApplication(processIdentifier: pid))?.activate()
        }
    }

    /// The person's hands, as the Mac's own: events from the hardware's side, which let the person's own mouse and keyboard
    /// go on at once after each.
    private lazy var hands: CGEventSource? = {
        let s = CGEventSource(stateID: .hidSystemState)
        s?.localEventsSuppressionInterval = 0
        for st in [CGEventSuppressionState.eventSuppressionStateSuppressionInterval, .eventSuppressionStateRemoteMouseDrag] {
            s?.setLocalEventsFilterDuringSuppressionState([.permitLocalMouseEvents, .permitLocalKeyboardEvents, .permitSystemDefinedEvents], state: st)
        }
        return s
    }()
    private func hid(_ t: CGEventType, _ g: CGPoint, _ btn: CGMouseButton = .left, count: Int = 1) {
        guard let e = CGEvent(mouseEventSource: hands, mouseType: t, mouseCursorPosition: g, mouseButton: btn) else { return }
        e.setIntegerValueField(.mouseEventClickState, value: Int64(count))
        e.post(tap: .cghidEventTap)
    }
    /// Plays the person's hands on the screen and puts their pointer back where it was, over their window.
    private func asPerson(at p: CGPoint, _ play: (CGPoint) -> Void) -> String? {
        guard case .window(let pid, _, let g, let owner, _) = spot(p) else { return nil }
        let back = CGEvent(source: nil)?.location ?? .zero
        // the app under the press comes in front first, so the keys that follow reach it
        if NSWorkspace.shared.frontmostApplication?.processIdentifier != pid { bringFront(pid) }
        focus = .app(pid)
        play(g)
        usleep(25_000)
        CGWarpMouseCursorPosition(back); CGAssociateMouseAndMouseCursorPosition(1)
        return owner
    }
    @discardableResult func personClick(_ p: CGPoint, right: Bool, count: Int, asTask: Bool = false) -> String {
        let owner = asPerson(at: p) { g in
            let (down, up, btn): (CGEventType, CGEventType, CGMouseButton) = right ? (.rightMouseDown, .rightMouseUp, .right) : (.leftMouseDown, .leftMouseUp, .left)
            hid(.mouseMoved, g)
            usleep(15_000)
            hid(down, g, btn, count: count); usleep(30_000); hid(up, g, btn, count: count)
        }
        guard let owner else { return "nothing is open there" }
        say("\(asTask ? "Clicked" : "The person clicked") at \(Int(p.x)), \(Int(p.y)) in \(owner)")
        return "clicked at \(Int(p.x)),\(Int(p.y)) in \(owner)"
    }
    @discardableResult func personDrag(_ points: [CGPoint]) -> Bool {
        guard let a = points.first, let b = points.last else { return false }
        let g0 = CGPoint(x: bounds.minX, y: bounds.minY)
        return nil != asPerson(at: a) { g in
            hid(.mouseMoved, g); usleep(15_000)
            hid(.leftMouseDown, g); usleep(30_000)
            let step = max(1, points.count / 30)
            for q in stride(from: 1, to: points.count, by: step).map({ points[$0] }) + [b] {
                hid(.leftMouseDragged, CGPoint(x: g0.x + q.x, y: g0.y + q.y)); usleep(12_000)
            }
            hid(.leftMouseUp, CGPoint(x: g0.x + b.x, y: g0.y + b.y))
        }
    }
    func personScroll(_ p: CGPoint, dx: CGFloat, dy: CGFloat, precise: Bool) {
        // a trackpad's small steps add up until they make a whole one
        wheel.x += dx; wheel.y += dy
        let wx = Int32(wheel.x.rounded(.towardZero)), wy = Int32(wheel.y.rounded(.towardZero))
        guard wx != 0 || wy != 0 else { return }
        wheel.x -= CGFloat(wx); wheel.y -= CGFloat(wy)
        _ = asPerson(at: p) { g in
            CGWarpMouseCursorPosition(g)
            guard let e = CGEvent(scrollWheelEvent2Source: hands, units: precise ? .pixel : .line, wheelCount: 2, wheel1: wy, wheel2: wx, wheel3: 0) else { return }
            e.location = g
            e.post(tap: .cghidEventTap)
        }
    }

    /// The display the person's pointer is on, not this screen.
    private func personsScreen() -> NSScreen? {
        let mouse = NSEvent.mouseLocation
        let theirs = NSScreen.screens.filter { ($0.deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? NSNumber)?.uint32Value != id }
        return theirs.first(where: { NSMouseInRect(mouse, $0.frame, false) }) ?? theirs.first
    }
    /// The window, about 80% of that display's room, in its middle, the screen's shape kept.
    private func place(_ win: NSWindow, barHeight: CGFloat) {
        guard let scr = personsScreen() else { return }
        let f = scr.visibleFrame
        let title = win.frame.height - win.contentLayoutRect.height
        var w = f.width * 0.8, h = w * size.height / size.width + barHeight
        if h + title > f.height * 0.8 { h = f.height * 0.8 - title; w = (h - barHeight) * size.width / size.height }
        let frame = win.frameRect(forContentRect: NSRect(x: 0, y: 0, width: w.rounded(), height: h.rounded()))
        win.setFrame(NSRect(x: (f.midX - frame.width / 2).rounded(), y: (f.midY - frame.height / 2).rounded(), width: frame.width, height: frame.height), display: true)
    }

    private func dress() {
        word?.stringValue = isPersons ? "You have control. The task waits." : "Watching. The task is working here."
        button?.title = isPersons ? "Hand back" : "Take control"
        button?.bezelColor = isPersons ? .systemPurple : nil
        window?.title = (title.isEmpty ? "Task" : title) + " · its screen"
    }
    @objc private func pressed() { give(toPerson: !isPersons) }

    private func view(control: Bool, isAgain: Bool = false) async throws {
        let front = NSWorkspace.shared.frontmostApplication
        if front?.processIdentifier != getpid(), !taskApps().contains(where: { $0.processIdentifier == front?.processIdentifier }) { frontBefore = front }
        let barHeight: CGFloat = 44
        if window == nil {
            forHands = forHands || control
            let w: CGFloat = 960, h = (960 * size.height / size.width).rounded()
            let win = PersonsPanel(contentRect: NSRect(x: 0, y: 0, width: w, height: h + barHeight), styleMask: [.titled, .closable, .resizable, .nonactivatingPanel], backing: .buffered, defer: false)
            // over every Space of the person's display, a full-screen app's too, and over its windows
            win.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
            win.level = .floating; win.isFloatingPanel = true; win.hidesOnDeactivate = false; win.isReleasedWhenClosed = false; win.delegate = self
            win.becomesKeyOnlyIfNeeded = true
            win.contentAspectRatio = NSSize(width: w, height: h + barHeight)
            let content = NSView(frame: NSRect(x: 0, y: 0, width: w, height: h + barHeight))
            let g = Glass(frame: NSRect(x: 0, y: 0, width: w, height: h)); g.screen = self; g.autoresizingMask = [.width, .height]
            let label = NSTextField(labelWithString: ""); label.frame = NSRect(x: 14, y: h + 13, width: w - 170, height: 18); label.autoresizingMask = [.width, .minYMargin]
            label.font = .systemFont(ofSize: 13, weight: .medium); label.lineBreakMode = .byTruncatingTail
            let b = FirstButton(title: "Take control", target: self, action: #selector(pressed)); b.bezelStyle = .rounded; b.keyEquivalent = ""
            b.frame = NSRect(x: w - 146, y: h + 7, width: 134, height: 30); b.autoresizingMask = [.minXMargin, .minYMargin]
            content.addSubview(g); content.addSubview(label); content.addSubview(b)
            win.contentView = content
            window = win; glass = g; word = label; button = b
            place(win, barHeight: barHeight)
            // with no picture there is no window: one half made would stand in the way of the next try
            do { try await startStream() } catch { window = nil; glass = nil; word = nil; button = nil; forHands = false; win.delegate = nil; win.close(); throw error }
            say("The person is looking at the screen")
        } else if let win = window, let scr = personsScreen(), win.screen != scr {
            // opened again with the person on another display: it comes to them there
            place(win, barHeight: barHeight)
        }
        if control { give(toPerson: true) }
        dress(); save()
        // in front of everything on their display, without this program or its window taking their keys
        NSApp.unhide(nil)
        // (asked for while the person is in another app than the one it was opened from, it waits there for their return)
        if !isPersons, let f = NSWorkspace.shared.frontmostApplication?.processIdentifier, let host = frontBefore, f != host.processIdentifier, f != getpid(), !taskApps().contains(where: { $0.processIdentifier == f }) { return }
        window?.orderFrontRegardless()
        // a window that is there and still does not show (8 Dec, the person: "when I pressed "View Screen," the screen didn't
        // show up in front of Claude", of one opened earlier that the Mac no longer drew on any desktop) is made anew, once
        try? await Task.sleep(nanoseconds: 150_000_000)
        guard let win = window, !isAgain, !isDrawn(win) else { return }
        stopStream()
        win.delegate = nil; win.close()
        window = nil; glass = nil; word = nil; button = nil
        try await view(control: control, isAgain: true)
    }
    /// Whether the Mac draws a window on a display now.
    private func isDrawn(_ win: NSWindow) -> Bool {
        let list = CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as? [[String: Any]] ?? []
        return list.contains { ($0[kCGWindowNumber as String] as? Int) == win.windowNumber }
    }
    func windowWillClose(_ note: Notification) {
        stopStream()
        window = nil; glass = nil; word = nil; button = nil
        say("The person closed their window onto the screen")
        // closing their window while they have control gives the task its screen, so it can look, but is not their Hand back
        // (8 Dec, the person: "when I closed it, it assumed that I'm giving the control back to it ... Until it got what it
        // needed, I still didn't give it back")
        if isPersons { forHands = false; give(toPerson: false, isClosed: true) }
        forHands = false
        save()
    }

    private func startStream() async throws {
        guard CGPreflightScreenCaptureAccess() else { throw Trouble("this app may not record the screen: allow it in System Settings, Privacy & Security, Screen & System Audio Recording") }
        let s = SCStream(filter: SCContentFilter(display: try await shown(), excludingWindows: []), configuration: setup(fps: 15), delegate: self)
        try s.addStreamOutput(self, type: .screen, sampleHandlerQueue: .main)
        try await s.startCapture()
        stream = s
    }
    private func stopStream() { stream?.stopCapture(completionHandler: { _ in }); stream = nil }
    nonisolated func stream(_ stream: SCStream, didOutputSampleBuffer sb: CMSampleBuffer, of type: SCStreamOutputType) {
        guard type == .screen, let pb = CMSampleBufferGetImageBuffer(sb), let surface = CVPixelBufferGetIOSurface(pb)?.takeUnretainedValue() else { return }
        MainActor.assumeIsolated { glass?.layer?.contents = surface }
    }
    nonisolated func stream(_ stream: SCStream, didStopWithError error: Error) {}

}

// MARK: - A press that can't be undone waits for the person's own
//
// A task's press that would pay, send or delete something on a money, email or account page goes through only once the person
// confirmed exactly that press on a card. Codopus's hooks ask what the press would hit (`aim`, which presses nothing), show the
// card, and on the person's press write a sealed grant for it in admin-grants, which the press takes as it goes; without one the
// press is held, exit 7. One decision serves both, so the card shows the very press that is held.

enum Press { case click(CGPoint), key([String]), type(String), js(String) }

/// What a press would hit, as `aim` says it.
struct Aim {
    var need = false, site = "", url = "", title = "", button = "", how = "", why = ""
    var amounts: [String] = [], lines: [String] = []
    /// What a grant names: the site, the button and the sums, so a grant for one press counts for no other.
    var fingerprint: String { site + "\n" + (button.isEmpty ? "script" : button.lowercased()) + "\n" + amounts.joined(separator: ",") }
    var json: String {
        guard need else { return "{\"need\":false}" }
        func j(_ v: Any) -> String { (try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed, .withoutEscapingSlashes])).flatMap { String(data: $0, encoding: .utf8) } ?? "\"\"" }
        let pairs: [(String, Any)] = [("need", true), ("site", site), ("url", url), ("title", title), ("button", button), ("how", how), ("why", why), ("amounts", amounts), ("lines", lines), ("print", fingerprint)]
        return "{" + pairs.map { "\"\($0.0)\":\(j($0.1))" }.joined(separator: ",") + "}"
    }
}

let moneySites = ["slash.com", "stripe.com", "mercury.com", "wise.com", "paypal.com", "venmo.com", "cash.app", "brex.com", "ramp.com", "revolut.com", "chase.com", "bankofamerica.com", "wellsfargo.com", "citi.com", "capitalone.com", "americanexpress.com", "schwab.com", "fidelity.com", "robinhood.com", "coinbase.com", "kraken.com", "binance.com", "plaid.com", "squareup.com", "payoneer.com", "relayfi.com", "novo.co", "bluevine.com", "usbank.com", "ally.com", "sofi.com", "monzo.com", "n26.com", "gusto.com", "deel.com", "rippling.com", "bill.com", "expensify.com", "intuit.com", "xero.com"]
let mailSites = ["mail.google.com", "outlook.live.com", "outlook.office.com", "outlook.office365.com", "mail.yahoo.com", "app.fastmail.com", "mail.proton.me", "superhuman.com"]
let consoleSites = ["console.cloud.google.com", "console.aws.amazon.com", "portal.azure.com", "dash.cloudflare.com", "vercel.com", "supabase.com", "github.com", "gitlab.com", "app.netlify.com", "fly.io", "heroku.com", "digitalocean.com"]
let riskySegment = "^(checkout|payments?|pay|billing|transfers?|payouts?|withdraw|invoices?|subscriptions?|cart|orders?|send|settings|account|accounts|security|admin|members|team|api-?keys|tokens|domains|danger)$"
let moneyWords = "\\b(payment|transfer|recipient|payee|balance|checkout|order total|total due|wire|ach|send money|beneficiary)\\b"
let signInWords = "\\b(verification code|one-time code|sign in|log in|two-factor|2fa|enter the code)\\b"
let notCommitStart = "^(cancel|close|back|next|continue|review|edit|done|ok|sign ?in|log ?in|sign ?up|verify|resend|send (me )?(a |the )?(new )?(code|link)|send again|show|view|see|search|filter|add)\\b"
// (what the commit words name by name is never taken back by the start above: "Close my account", "Cancel subscription")
let namedCommitStart = "^(close (my |the |this )?account|cancel (my |the |this )?(subscription|plan|account|membership))\\b"
let commitWords = "\\b(send|pay|confirm|submit|transfer|withdraw|approve|authori[sz]e|place (my )?order|buy|purchase|check ?out|delete|remove|close (my |the |this )?account|cancel (my |the |this )?(subscription|plan|account|membership)|deactivate|revoke|publish|deploy|subscribe|upgrade|wire|complete (purchase|order|payment|transfer))\\b"
let strongWords = "\\b(delete|close|deactivate|cancel) (my |the |this )?(account|workspace|organi[sz]ation|project|repository|team)\\b|\\bpermanently delete\\b|\\bdelete forever\\b"
let scriptActs = "\\.click\\s*\\(|\\.submit\\s*\\(|requestSubmit|dispatchEvent\\s*\\(\\s*new\\s+(Mouse|Pointer|Keyboard|Submit)Event|new\\s+Event\\s*\\(\\s*['\"](click|submit)|fetch\\s*\\([\\s\\S]*method\\s*:\\s*['\"](POST|PUT|PATCH|DELETE)|XMLHttpRequest|sendBeacon"
let amountPattern = "[$€£]\\s?\\d[\\d,]*(\\.\\d{1,2})?|\\d[\\d,]*(\\.\\d{1,2})?\\s?(USD|EUR|GBP|CAD|AUD)"
let pressRoles = ["AXButton", "AXLink", "AXMenuItem", "AXMenuButton", "AXPopUpButton", "AXRadioButton", "AXCheckBox"]
let fieldRoles = ["AXTextField", "AXTextArea", "AXComboBox", "AXSearchField", "AXSecureTextField"]

func rx(_ s: String, _ pattern: String) -> Bool { s.range(of: pattern, options: [.regularExpression, .caseInsensitive]) != nil }
func labelWords(_ s: String) -> String { oneLine(s, 100).lowercased() }
func isStrong(_ label: String) -> Bool { rx(labelWords(label), strongWords) }
/// Whether a button's words commit something: pay, send, confirm, delete and the like, not a step on the way to it.
func isCommit(_ label: String) -> Bool {
    let l = labelWords(label)
    if l.isEmpty { return false }
    if rx(l, notCommitStart), !isStrong(l), !rx(l, namedCommitStart) { return false }
    return rx(l, commitWords)
}
func hostIs(_ host: String, _ sites: [String]) -> Bool { sites.contains { host == $0 || host.hasSuffix("." + $0) } }
func axRole(_ el: AXUIElement) -> String { axValue(el, kAXRoleAttribute) ?? "" }
/// A part's own words: its title, else its description, else what it holds as words.
func ownText(_ el: AXUIElement) -> String {
    oneLine([kAXTitleAttribute, kAXDescriptionAttribute, kAXValueAttribute].lazy.compactMap { (k: String) -> String? in axValue(el, k) }.first { !oneLine($0, 100).isEmpty } ?? "", 100)
}
/// The words inside a part, three levels down.
func textWithin(_ el: AXUIElement, _ depth: Int = 3) -> String {
    guard depth > 0 else { return "" }
    let kids: [AXUIElement] = axValue(el, kAXChildrenAttribute) ?? []
    return oneLine(kids.map { k in let t = ownText(k); return t.isEmpty ? textWithin(k, depth - 1) : t }.filter { !$0.isEmpty }.joined(separator: " "), 100)
}
/// What a press on a part says it does: the button, link or menu item it is in (up to 8 above it), by its words.
func pressLabel(_ hit: AXUIElement) -> String {
    var el: AXUIElement? = hit
    for _ in 0...8 {
        guard let e = el else { break }
        let role = axRole(e)
        if role == "AXWebArea" { break }
        if pressRoles.contains(role) { let t = ownText(e); return t.isEmpty ? textWithin(e) : t }
        el = axElement(e, kAXParentAttribute)
    }
    return axRole(hit) == "AXWebArea" ? "" : ownText(hit)
}
/// The pages a part is in, the nearest first: a frame's page, then the page holding it.
func pagesHolding(_ part: AXUIElement) -> [AXUIElement] {
    var out: [AXUIElement] = [], el: AXUIElement? = part
    for _ in 0..<80 { guard let e = el else { break }; if axRole(e) == "AXWebArea" { out.append(e) }; el = axElement(e, kAXParentAttribute) }
    return out
}
/// A page's address, its host without www. and its path, lowercased.
func address(_ page: AXUIElement) -> (url: String, host: String, path: String) {
    var v: CFTypeRef?, s = ""
    if AXUIElementCopyAttributeValue(page, "AXURL" as CFString, &v) == .success, let v {
        if CFGetTypeID(v) == CFURLGetTypeID() { s = ((v as! CFURL) as URL).absoluteString } else if let t = v as? String { s = t }
    }
    let u = URL(string: s)
    var host = (u?.host ?? "").lowercased()
    if host.hasPrefix("www.") { host = String(host.dropFirst(4)) }
    return (s, host, (u?.path ?? "").lowercased())
}
/// What makes a page one where a press can't be undone, by its address alone, or "".
func siteKind(host: String, path: String) -> String {
    let risky = path.split(separator: "/").contains { rx(String($0), riskySegment) }
    if hostIs(host, moneySites) { return "a money site" }
    if hostIs(host, mailSites) { return "an email site" }
    if hostIs(host, consoleSites) { return risky ? "an account console" : "" }
    return risky ? "a money or account page" : ""
}
func amounts(in text: String) -> [String] {
    guard let re = try? NSRegularExpression(pattern: amountPattern) else { return [] }
    var out: [String] = []
    for m in re.matches(in: text, range: NSRange(text.startIndex..., in: text)) {
        guard let r = Range(m.range, in: text) else { continue }
        let a = String(text[r])
        if !out.contains(a) { out.append(a) }
        if out.count >= 12 { break }
    }
    return out
}
/// The words a script holds in quotes.
func quoted(_ code: String) -> [String] {
    guard let re = try? NSRegularExpression(pattern: "'((?:[^'\\\\\\n]|\\\\.)*)'|\"((?:[^\"\\\\\\n]|\\\\.)*)\"|`((?:[^`\\\\]|\\\\.)*)`") else { return [] }
    return re.matches(in: code, range: NSRange(code.startIndex..., in: code)).compactMap { m in
        (1...3).lazy.compactMap { Range(m.range(at: $0), in: code).map { String(code[$0]) } }.first
    }.filter { !$0.isEmpty }
}
/// Quoted words that pick a part rather than name a button: a tag, an event's name, a selector ('button', 'click', '#send').
func isSelector(_ s: String) -> Bool {
    s.range(of: "^[a-z0-9_\\-#.\\[\\]=:>~+*\\s\"'(),^$|]+$", options: .regularExpression) != nil || s.hasPrefix("#") || s.hasPrefix(".") || s.hasPrefix("[")
        || (!s.contains(where: { $0.isWhitespace }) && s.contains(where: { "#.[]=:>".contains($0) }))
}
/// The request `screen NAME aim VERB ...` sends: the same fields as that verb's own. Nil for wrong words.
func aimRequest(_ words: [String]) -> [String: Any]? {
    guard let verb = words.first else { return nil }
    var left = Array(words.dropFirst()), req: [String: Any] = ["do": "aim", "verb": verb]
    for f in ["right", "double", "reader", "pointer", "quiet"] where verb == "click" || f == "quiet" {
        if let i = left.firstIndex(of: "--" + f) { left.remove(at: i); req[f] = true }
    }
    guard !left.isEmpty else { return nil }
    switch verb {
    case "click":
        if left.count == 2, left.allSatisfy({ Double($0) != nil }) { req["x"] = Double(left[0])!; req["y"] = Double(left[1])! }
        else if Double(left[0]) == nil { req["words"] = left.joined(separator: " ") } else { return nil }
    case "key": req["keys"] = left
    case "type": req["text"] = left.joined(separator: " ")
    case "js": req["code"] = left.joined(separator: " ")
    default: return nil
    }
    return req
}

@MainActor extension Screen {
    /// `aim`: what the press a request names would hit, as one line of JSON. It presses, focuses and types nothing.
    func aimAnswer(_ req: [String: Any]) async throws -> [String: Any] {
        func num(_ k: String) -> CGFloat { CGFloat((req[k] as? NSNumber)?.doubleValue ?? 0) }
        let press: Press
        switch req["verb"] as? String ?? "" {
        case "click":
            var p = CGPoint(x: num("x"), y: num("y"))
            if let words = req["words"] as? String { p = try await find(words, in: nil).at }
            press = .click(p)
        case "key": press = .key(req["keys"] as? [String] ?? [])
        case "type": press = .type(req["text"] as? String ?? "")
        case "js": press = .js(req["code"] as? String ?? "")
        default: return ["ok": false, "code": 2, "text": "aim takes what click, key, type or js would take, as in: screen \(name) aim click Send"]
        }
        return ["ok": true, "text": await aim(press).json]
    }

    /// Before a press: held, with what to say, when it would pay, send or delete something that can't be undone and the person
    /// has not confirmed it; nil to go on. A grant for it is taken as it goes.
    func held(_ press: Press, read: [Part]? = nil) async -> [String: Any]? {
        let a = await aim(press, read: read)
        guard a.need, !takeGrant(a.fingerprint) else { return nil }
        let does = rx(a.button, "\\b(delete|remove|close|cancel|deactivate|revoke)\\b") ? "deletes something that can't be undone"
            : a.why == "an email site" ? "sends something that can't be undone"
            : ["a money site", "a page about money"].contains(a.why) ? "pays or moves money, which can't be undone"
            : "pays, sends or deletes something that can't be undone"
        let what = a.button.isEmpty ? "a script that presses or submits" : "“\(a.button)”"
        say("Held a press for the person's confirmation: \(a.button.isEmpty ? "a script" : a.button) on \(a.site.isEmpty ? "a page" : a.site)")
        return ["ok": false, "code": 7, "text": "Codopus holds this press: \(what) on \(a.site.isEmpty ? "this page" : a.site) \(does), so it waits for the person's own press on a confirmation card. Run the same command again through your Bash tool, where Codopus asks them; it goes through once they confirm."]
    }

    /// The decision: whether a press lands in a page of the screen's browser on a button that commits something, on a page where
    /// that can't be undone (or deletes an account or the like anywhere), and what the person is shown of it.
    func aim(_ press: Press, read: [Part]? = nil) async -> Aim {
        let none = Aim()
        guard let b = browser, !b.isTerminated else { return none }
        let pid = b.processIdentifier, app = AXUIElementCreateApplication(pid)
        var seen = read
        func all() -> [Part] { if seen == nil { seen = parts(within: 2.5).parts }; return seen! }
        /// The parts of the window a page is in, after that window's own line, and the window's name.
        func inWindow(_ page: AXUIElement) -> (title: String, parts: [Part]) {
            let ps = all(), win = axElement(page, "AXWindow")
            guard let win, let i = ps.firstIndex(where: { $0.kind == "window" && $0.el == win }) else {
                return (win.map { oneLine(ownText($0), 100) } ?? "", ps.filter { $0.kind != "window" })
            }
            let after = ps[(i + 1)...]
            return (ps[i].name, Array(after.prefix { $0.kind != "window" }))
        }
        var pages: [AXUIElement] = [], label = "", isScript = false, how = ""
        switch press {
        case .click(let p):
            guard case .window(let wpid, _, let g, _, _) = spot(p), wpid == pid else { return none }
            var hit: AXUIElement?
            // the browser finds what is at a point after it is asked, giving the page itself till then, and a page new to it
            // names its parts a moment later still
            for n in 0..<5 {
                if n > 0 { nameParts(pid); try? await Task.sleep(nanoseconds: 150_000_000) }
                hit = nil
                guard AXUIElementCopyElementAtPosition(app, Float(g.x), Float(g.y), &hit) == .success, let el = hit, axRole(el) == "AXWebArea" else { break }
            }
            if let el = hit { pages = pagesHolding(el); label = pressLabel(el) }
            // and the part a screen reader reads there, should the browser's answer name no button that commits
            if !isCommit(label), let part = all().filter({ ["button", "link", "menu item", "tab", "choice", "checkbox", "switch", "list of choices"].contains($0.kind) && $0.r.contains(p) }).min(by: { $0.r.width * $0.r.height < $1.r.width * $1.r.height }),
               isCommit(part.name), !pagesHolding(part.el).isEmpty {
                pages = pagesHolding(part.el); label = part.name
            }
            how = "click"
        case .key, .type:
            var isEnter = false
            if case .key(let keys) = press {
                let ks = keys.map { $0.lowercased() }
                isEnter = ks.contains { $0.contains("enter") || $0.contains("return") }
                guard isEnter || ks.contains("space") else { return none }
            } else if case .type(let text) = press {
                guard text.contains("\n") || text.contains("\r") else { return none }
                isEnter = true
            }
            guard (try? keysGo()) == pid else { return none }
            var el = axElement(app, kAXFocusedUIElementAttribute)
            if el.map({ !(pressRoles + fieldRoles).contains(axRole($0)) }) ?? true, let f = all().first(where: { $0.hasCursor && $0.kind != "window" }) { el = f.el }
            guard let el else { return none }
            pages = pagesHolding(el)
            guard let page = pages.last else { return none }
            let role = axRole(el)
            if pressRoles.contains(role) { label = pressLabel(el) }
            else if isEnter, fieldRoles.contains(role) {
                // Enter in a field sends its form: as the form's button that commits would
                guard let button = inWindow(page).parts.first(where: { $0.kind == "button" && isCommit($0.name) }) else { return none }
                label = button.name
            } else { return none }
            how = "enter"
        case .js(let code):
            guard rx(code, scriptActs) else { return none }
            let wins: [AXUIElement] = axValue(app, kAXWindowsAttribute) ?? []
            guard let win = axElement(app, kAXMainWindowAttribute) ?? wins.first else { return none }
            var queue = [win], n = 0
            while !queue.isEmpty, n < 3000, pages.isEmpty {
                let el = queue.removeFirst(); n += 1
                if axRole(el) == "AXWebArea" { pages = [el] } else { queue += (axValue(el, kAXChildrenAttribute) as [AXUIElement]?) ?? [] }
            }
            let words = quoted(code)
            if let l = words.first(where: { isCommit($0) }) { label = oneLine(l, 100) }
            else if words.contains(where: { !isSelector($0) }), !rx(code, "submit") { return none }
            isScript = true; how = "script"
        }
        guard let page = pages.last else { return none }
        label = oneLine(label, 100)
        guard isScript ? (label.isEmpty || isCommit(label)) : isCommit(label) else { return none }
        var a = Aim()
        let at = address(page)
        a.url = at.url; a.site = at.host; a.button = label; a.how = how
        var why = ""
        for p in pages.reversed() { let x = address(p); why = siteKind(host: x.host, path: x.path); if !why.isEmpty { break } }
        let (title, ps) = inWindow(page)
        a.title = title
        a.lines = ps.prefix(200).map { String($0.words.prefix(160)) }
        let text = a.lines.joined(separator: "\n")
        a.amounts = amounts(in: text)
        if why.isEmpty, !a.amounts.isEmpty, rx(text, moneyWords) { why = "a page about money" }
        let isSignIn = (ps.contains { $0.kind == "password field" } || rx(text, signInWords)) && a.amounts.isEmpty
        let strong = isStrong(label)
        guard (!why.isEmpty && !isSignIn) || strong else { return none }
        a.why = why.isEmpty ? "a deletion that can't be undone" : why
        a.need = true
        return a
    }

    /// Takes the person's grant for this press, when there is one: written by Codopus's hooks on their press on the card, under
    /// ten minutes old, naming this screen and this very press, sealed with the key in this Mac's keychain, and removed as it is
    /// taken, so it lets one press through. The same check as bin/admin's; nothing in the environment points it elsewhere.
    func takeGrant(_ fingerprint: String) -> Bool {
        let exe = URL(fileURLWithPath: Bundle.main.executablePath ?? CommandLine.arguments[0]).resolvingSymlinksInPath()
        let keyring = exe.deletingLastPathComponent().appendingPathComponent("../bin/keyring").standardizedFileURL
        guard let pw = getpwuid(getuid()), let home = pw.pointee.pw_dir else { return false }
        let grants = String(cString: home) + "/.claude/codopus/admin-grants"
        let check = """
        my $k = <STDIN>; $k = "" unless defined $k; chomp $k;
        my ($grants, $host, $command) = @ARGV;
        my $read = sub { my $text = do { local $/; open(my $f, "<", $_[0]) or return {}; <$f> }; my $j = eval { decode_json($text) }; ref $j eq "HASH" ? $j : {} };
        my $bytes = sub { my $v = shift; return "" if !defined $v || ref $v; $v = "$v"; utf8::encode($v); $v };
        my $ok = 0;
        if (length $k && opendir(my $d, $grants)) {
          for my $name (sort grep { /\\.json$/ } readdir $d) {
            my $g = $read->("$grants/$name");
            my ($id, $at) = ($bytes->($g->{id}), $bytes->($g->{at}));
            next unless $at =~ /^\\d+$/ && abs(time() * 1000 - $at) <= 600_000;
            next unless $bytes->($g->{host}) eq $host && $bytes->($g->{command}) eq $command;
            next unless $bytes->($g->{seal}) eq hmac_sha256_hex("confirm-grant\\n$id\\n$at\\n$host\\n$command", $k);
            next unless rename("$grants/$name", "$grants/$name.$$");
            unlink "$grants/$name.$$";
            $ok = 1;
            last;
          }
        }
        print($ok ? "granted" : "refused");
        """
        let key = Process(), perl = Process(), between = Pipe(), out = Pipe()
        key.executableURL = keyring; key.arguments = ["get", "claudopus-admin-gate", "seal"]
        key.standardInput = FileHandle.nullDevice; key.standardOutput = between; key.standardError = FileHandle.nullDevice
        perl.executableURL = URL(fileURLWithPath: "/usr/bin/perl")
        perl.arguments = ["-MJSON::PP", "-MDigest::SHA=hmac_sha256_hex", "-e", check, grants, "screen:" + name, fingerprint]
        perl.standardInput = between; perl.standardOutput = out; perl.standardError = FileHandle.nullDevice
        do { try key.run(); try perl.run() } catch { key.terminate(); return false }
        try? between.fileHandleForWriting.close(); try? between.fileHandleForReading.close()
        let said = out.fileHandleForReading.readDataToEndOfFile()
        key.waitUntilExit(); perl.waitUntilExit()
        return perl.terminationStatus == 0 && String(data: said, encoding: .utf8) == "granted"
    }
}

/// True the first time it is asked, from whichever thread.
final class Once: @unchecked Sendable {
    private var isDone = false; private let lock = NSLock()
    func first() -> Bool { lock.lock(); defer { lock.unlock() }; if isDone { return false }; isDone = true; return true }
}

// MARK: - The browser's profile

func fourCC(_ s: String) -> FourCharCode { s.utf8.reduce(0) { ($0 << 8) | FourCharCode($1) } }

/// The process that has a browser profile open, from the lock the browser leaves in it.
func profileHolder(_ dir: String) -> Int32 {
    let lock = (try? FileManager.default.destinationOfSymbolicLink(atPath: "\(dir)/SingletonLock")) ?? ""
    return Int32(lock.split(separator: "-").last ?? "") ?? 0
}

/// Lets the screen's browser run the JavaScript its own scripting sends (`js`), a setting of its profile, and marks its last
/// end as a clean one.
func allowScripts(_ profile: String) {
    let path = profile + "/Default/Preferences"
    var o = (FileManager.default.contents(atPath: path).flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [String: Any]) ?? [:]
    var b = o["browser"] as? [String: Any] ?? [:]
    var p = o["profile"] as? [String: Any] ?? [:]
    if b["allow_javascript_apple_events"] as? Bool == true, p["exit_type"] as? String == "Normal" { return }
    b["allow_javascript_apple_events"] = true; o["browser"] = b
    // and it asks nobody to restore pages after a browser that was closed with its screen, or copied while open
    p["exit_type"] = "Normal"; p["exited_cleanly"] = true; o["profile"] = p
    if let out = try? JSONSerialization.data(withJSONObject: o) { FileManager.default.createFile(atPath: path, contents: out, attributes: [.posixPermissions: 0o600]) }
}

// MARK: - Start

var args = Array(CommandLine.arguments.dropFirst())
if args.isEmpty || ["-h", "--help", "help"].contains(args[0]) { print(usage); exit(args.isEmpty ? 2 : 0) }
if args[0] == "list" {
    let names = ((try? FileManager.default.contentsOfDirectory(atPath: screensDir)) ?? []).filter { $0.hasSuffix(".json") }.map { String($0.dropLast(5)) }.sorted()
    for n in names {
        guard let st = readState(n), let pid = st["pid"] as? Int, isAlive(Int32(pid)) else { continue }
        print("\(n)\t\(st["width"] ?? 0)x\(st["height"] ?? 0)\t\(st["has"] ?? "task")")
    }
    exit(0)
}
// person: where the person's own mouse is and which app they have in front, for a test that neither moved
if args[0] == "person" {
    let p = CGEvent(source: nil)?.location ?? .zero
    let front = NSWorkspace.shared.frontmostApplication
    print("mouse \(Int(p.x)),\(Int(p.y)) front \(front?.localizedName ?? "none")")
    print("front-pid \(front?.processIdentifier ?? 0)")
    exit(0)
}
if args[0] == "check" {
    let records = CGPreflightScreenCaptureAccess(), controls = AXIsProcessTrusted(), browser = MainActor.assumeIsolated { Screen.browserApp() }
    print("takes pictures of the screen: \(records ? "yes" : "no, allow it in System Settings, Privacy & Security, Screen & System Audio Recording")")
    print("clicks and types in apps: \(controls ? "yes" : "no, allow it in System Settings, Privacy & Security, Accessibility")")
    print("browser: \(browser?.path ?? "none, install one with `npx playwright install chromium`")")
    exit(records && browser != nil ? 0 : 1)
}
// reap NAME PID: started by `start`, outside its group. Should that program be killed outright, its screen goes with it and
// whatever was open there would land on the person's screen: this closes those apps instead, and clears the screen's files
if args[0] == "reap", args.count == 3, isName(args[1]), let daemon = Int32(args[2]) {
    setsid()
    let kq = kqueue()
    var ev = kevent(ident: UInt(daemon), filter: Int16(EVFILT_PROC), flags: UInt16(EV_ADD | EV_ONESHOT), fflags: UInt32(truncatingIfNeeded: NOTE_EXIT), data: 0, udata: nil)
    if kevent(kq, &ev, 1, nil, 0, nil) == 0 { var out = kevent(); _ = kevent(kq, nil, 0, &out, 1, nil) }
    let pids = ((try? String(contentsOfFile: pidsPath(args[1]), encoding: .utf8)) ?? "").split(separator: "\n").compactMap { Int32($0) }.filter { isAlive($0) }
    for p in pids { kill(p, SIGTERM) }
    for _ in 0..<30 where pids.contains(where: { isAlive($0) }) { usleep(100_000) }
    for p in pids where isAlive(p) { kill(p, SIGKILL) }
    if let st = readState(args[1]), (st["pid"] as? Int).map({ Int32($0) }) == daemon { unlink(statePath(args[1])); unlink(socketPath(args[1])) }
    unlink(pidsPath(args[1]))
    try? FileManager.default.removeItem(atPath: "\(screensDir)/\(args[1]).browser")
    exit(0)
}
guard args.count >= 2, isName(args[0]) else { fail("screen: say which screen and what to do, as in: screen NAME shot OUT.png\n" + usage, 2) }
let name = args[0], verb = args[1]
var rest = Array(args.dropFirst(2))
func flag(_ f: String) -> Bool { if let i = rest.firstIndex(of: f) { rest.remove(at: i); return true }; return false }
func option(_ f: String) -> String? { if let i = rest.firstIndex(of: f), i + 1 < rest.count { let v = rest[i + 1]; rest.removeSubrange(i...i + 1); return v }; return nil }
func numbers(_ n: Int) -> [Double] {
    guard rest.count >= n, rest.prefix(n).allSatisfy({ Double($0) != nil }) else { fail("screen: \(verb) takes \(n) numbers\n" + usage, 2) }
    return rest.prefix(n).map { Double($0)! }
}
func whole(_ p: String) -> String { p.hasPrefix("/") ? p : FileManager.default.currentDirectoryPath + "/" + p }

switch verb {
case "start":
    var size = CGSize(width: 1280, height: 800)
    if let s = option("--size") {
        let p = s.lowercased().split(separator: "x").compactMap { Double($0) }
        guard p.count == 2, p[0] >= 640, p[0] <= 2560, p[1] >= 480, p[1] <= 1600 else { fail("screen: a size is WIDTHxHEIGHT, from 640x480 to 2560x1600", 2) }
        size = CGSize(width: p[0], height: p[1])
    }
    let app = NSApplication.shared
    app.setActivationPolicy(.accessory)
    MainActor.assumeIsolated {
        let screen = Screen(name: name, size: size)
        screen.begin()
        app.run()
    }
case "shot":
    guard rest.count == 1 else { fail("screen: shot takes the picture's file, OUT.png", 2) }
    ask(name, ["do": "shot", "path": whole(rest[0])])
case "look":
    let all = flag("--all")
    var secs = 0.0
    if let i = rest.firstIndex(of: "--wait") {
        secs = 10; rest.remove(at: i)
        if i < rest.count, let n = Double(rest[i]) { secs = n; rest.remove(at: i) }
    }
    ask(name, ["do": "look", "words": rest.joined(separator: " "), "all": all, "wait": secs])
case "click":
    let right = flag("--right"), double = flag("--double"), reader = flag("--reader"), pointer = flag("--pointer"), quiet = flag("--quiet")
    var req: [String: Any] = ["do": "click", "right": right, "double": double, "reader": reader, "pointer": pointer, "quiet": quiet]
    if rest.count == 2, rest.allSatisfy({ Double($0) != nil }) { req["x"] = Double(rest[0])!; req["y"] = Double(rest[1])! }
    else if !rest.isEmpty, Double(rest[0]) == nil { req["words"] = rest.joined(separator: " ") }
    else { fail("screen: click takes X Y, or the name of a part `look` reads\n" + usage, 2) }
    ask(name, req)
case "move":
    let n = numbers(2); ask(name, ["do": "move", "x": n[0], "y": n[1]])
case "drag":
    let pointer = flag("--pointer"); let n = numbers(4); ask(name, ["do": "drag", "x": n[0], "y": n[1], "x2": n[2], "y2": n[3], "pointer": pointer])
case "scroll":
    let n = numbers(3); ask(name, ["do": "scroll", "x": n[0], "y": n[1], "dy": n[2], "dx": rest.count > 3 ? Double(rest[3]) ?? 0 : 0])
case "type":
    let quiet = flag("--quiet")
    guard !rest.isEmpty else { fail("screen: type takes the words to type", 2) }
    ask(name, ["do": "type", "text": rest.joined(separator: " "), "quiet": quiet])
case "key":
    let quiet = flag("--quiet")
    guard !rest.isEmpty else { fail("screen: key takes keys, such as enter or cmd+a", 2) }
    ask(name, ["do": "key", "keys": rest, "quiet": quiet])
case "browser":
    let isNew = flag("--new")
    ask(name, rest.isEmpty ? ["do": "browser"] : ["do": "browser", "url": rest[0].contains(":") ? rest[0] : "https://" + rest[0], "new": isNew])
case "aim":
    guard let req = aimRequest(rest) else { fail("screen: aim takes click, key, type or js and what that takes, as in: screen \(name) aim click Send\n" + usage, 2) }
    ask(name, req)
case "js":
    guard !rest.isEmpty else { fail("screen: js takes the code to run", 2) }
    ask(name, ["do": "js", "code": rest.joined(separator: " ")])
case "app":
    guard !rest.isEmpty else { fail("screen: app takes the app's name or path", 2) }
    ask(name, ["do": "app", "app": rest[0], "args": Array(rest.dropFirst())])
case "view":
    let control = flag("--control"); let title = option("--title") ?? ""
    ask(name, ["do": "view", "control": control, "title": title])
case "person-click":
    // for tests: a press of the person's on their window's picture, X Y from its top left, played as a real one is
    let right = flag("--right"), double = flag("--double"); let n = numbers(2)
    ask(name, ["do": "person-click", "x": n[0], "y": n[1], "right": right, "double": double])
case "person-type":
    // for tests: the person's own keyboard, typing into the app in front, refused unless that app is the screen's
    guard !rest.isEmpty else { fail("screen: person-type takes the words to type", 2) }
    ask(name, ["do": "person-type", "text": rest.joined(separator: " ")])
case "windows", "info", "wait", "back", "stop", "person-close":
    ask(name, ["do": verb])
default:
    fail("screen: no such thing to do: \(verb)\n" + usage, 2)
}
