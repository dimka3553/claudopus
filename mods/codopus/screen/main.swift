// A task's own screen on a Mac: a virtual display out of the person's sight, where the task opens a browser and apps,
// clicks, types and takes pictures without moving the person's mouse, keyboard focus or windows. bin/screen runs it.
//   screen NAME start [--size WxH]   makes the screen and serves it until stopped; the screen goes when this program ends
//   screen NAME <verb> ...           asks the serving program over its socket (see `usage` below)
// The browser on it is driven through its own debugging port, so no real click or key is ever made; an app's windows
// are pressed through the accessibility interface and events sent to that app alone. The person's window onto the
// screen (view) shows it live, and with control taken sends their clicks and keys the same way.
import AppKit
import CoreGraphics
import Darwin
import ScreenCaptureKit

setvbuf(stdout, nil, _IOLBF, 0)

let usage = """
screen NAME start [--size WxH]      make the screen (1280x800) and serve it; run this in the background, it ends with `stop`
screen NAME shot OUT.png            a picture of the whole screen
screen NAME browser [URL] [--new]   open its browser there, or go to URL (--new: in a new tab)
screen NAME app APP [ARG...]        open an app there, by name or path
screen NAME click X Y [--right] [--double]
screen NAME move X Y
screen NAME drag X1 Y1 X2 Y2
screen NAME scroll X Y DY [DX]      scroll at X Y by DY pixels down (negative: up)
screen NAME type TEXT               type into what was last clicked
screen NAME key KEYS...             keys such as enter, tab, escape, cmd+a, shift+tab
screen NAME js CODE                 run JavaScript in the browser's page and print what it gives
screen NAME windows                 what is open on the screen
screen NAME info                    its size, who has it, the browser's debugging address
screen NAME view [--control] [--title T]   open the person's window onto it (--control: with their hands on it)
screen NAME wait                    ends when the person hands the screen back
screen NAME back                    take the screen back from the person
screen NAME stop                    close what is open on it and remove it
screen list                         the screens there are
screen check                        whether this Mac lets it take pictures and use apps, and which browser it opens
X and Y are pixels from the screen's top left corner, as in its pictures.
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

// MARK: - The browser's debugging line

struct Trouble: Error, CustomStringConvertible { let description: String; init(_ s: String) { description = s } }

@MainActor final class Line {
    private let ws: URLSessionWebSocketTask
    private var next = 0
    private var waiting: [Int: CheckedContinuation<[String: Any], Error>] = [:]
    var onEvent: ((String, [String: Any]) -> Void)?
    private(set) var isOpen = true

    init(url: URL) {
        ws = URLSession.shared.webSocketTask(with: url)
        ws.maximumMessageSize = 64 << 20
        ws.resume(); listen()
    }
    private func listen() {
        ws.receive { [weak self] result in
            Task { @MainActor in
                guard let self else { return }
                switch result {
                case .failure:
                    self.isOpen = false
                    for (_, c) in self.waiting { c.resume(throwing: Trouble("its browser closed")) }
                    self.waiting = [:]
                case .success(let m):
                    var text = ""
                    if case .string(let s) = m { text = s } else if case .data(let d) = m { text = String(data: d, encoding: .utf8) ?? "" }
                    if let o = (try? JSONSerialization.jsonObject(with: Data(text.utf8))) as? [String: Any] {
                        if let id = o["id"] as? Int, let c = self.waiting.removeValue(forKey: id) {
                            if let e = o["error"] as? [String: Any] { c.resume(throwing: Trouble(e["message"] as? String ?? "the browser refused")) }
                            else { c.resume(returning: o["result"] as? [String: Any] ?? [:]) }
                        } else if let method = o["method"] as? String { self.onEvent?(method, o["params"] as? [String: Any] ?? [:]) }
                    }
                    self.listen()
                }
            }
        }
    }
    @discardableResult func call(_ method: String, _ params: [String: Any] = [:], session: String? = nil) async throws -> [String: Any] {
        guard isOpen else { throw Trouble("its browser closed") }
        next += 1; let id = next
        var msg: [String: Any] = ["id": id, "method": method, "params": params]
        if let session { msg["sessionId"] = session }
        let text = String(data: try JSONSerialization.data(withJSONObject: msg), encoding: .utf8)!
        Task { @MainActor in
            try? await Task.sleep(nanoseconds: 15_000_000_000)
            self.waiting.removeValue(forKey: id)?.resume(throwing: Trouble("its browser did not answer"))
        }
        return try await withCheckedThrowingContinuation { c in
            waiting[id] = c
            ws.send(.string(text)) { err in
                if err != nil { Task { @MainActor in self.waiting.removeValue(forKey: id)?.resume(throwing: Trouble("its browser closed")) } }
            }
        }
    }
    func close() { ws.cancel(with: .goingAway, reason: nil); isOpen = false }
}

// MARK: - Accessibility

func axValue<T>(_ el: AXUIElement, _ name: String) -> T? {
    var v: CFTypeRef?
    guard AXUIElementCopyAttributeValue(el, name as CFString, &v) == .success else { return nil }
    return v as? T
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

// MARK: - The person's window

@MainActor final class Glass: NSView {
    weak var screen: Screen?
    let dot = CALayer()
    override var acceptsFirstResponder: Bool { true }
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
    override func mouseDown(with e: NSEvent) { window?.makeFirstResponder(self); screen?.person(e) }
    override func mouseUp(with e: NSEvent) { screen?.person(e) }
    override func mouseDragged(with e: NSEvent) { screen?.person(e) }
    override func mouseMoved(with e: NSEvent) { screen?.person(e) }
    override func rightMouseDown(with e: NSEvent) { screen?.person(e) }
    override func rightMouseUp(with e: NSEvent) { screen?.person(e) }
    override func scrollWheel(with e: NSEvent) { screen?.person(e) }
    override func keyDown(with e: NSEvent) { screen?.person(e) }
    override func keyUp(with e: NSEvent) { screen?.person(e) }
    override func performKeyEquivalent(with e: NSEvent) -> Bool {
        guard let s = screen, s.isPersons, window?.firstResponder === self else { return false }
        s.person(e); return true
    }
}

// MARK: - The screen

enum Spot {
    case page(session: String, target: String, x: CGFloat, y: CGFloat)
    case window(pid: pid_t, id: Int, at: CGPoint, owner: String)
    case nothing
}
enum Focus { case none, page(String), app(pid_t) }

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
    private var line: Line?
    private var address = ""
    private var sessions: [String: String] = [:]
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
    private var lastMove = Date.distantPast
    private var isDown = false

    init(name: String, size: CGSize) { self.name = name; self.size = size }

    func say(_ s: String) { print(s) }

    // MARK: making and ending

    func begin() {
        try? FileManager.default.createDirectory(atPath: screensDir, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700])
        if let st = readState(name), let pid = st["pid"] as? Int, isAlive(Int32(pid)) { fail("screen: \"\(name)\" is already there", 5) }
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
                if !self.apps.isEmpty { self.pullAll() }
            } else if self.pulls > 0 { self.pulls -= 1; self.pullAll() }
        }
        watch.resume(); sources.append(watch)
        NotificationCenter.default.addObserver(forName: NSApplication.didChangeScreenParametersNotification, object: nil, queue: .main) { [weak self] _ in
            Task { @MainActor in self?.tuck() }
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
                                 "started": Int(started.timeIntervalSince1970), "has": isPersons ? "person" : "task", "viewed": window != nil]
        if !address.isEmpty { st["browser"] = address }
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
        if let line, line.isOpen { _ = try? await line.call("Browser.close") }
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
        let hands = ["click", "move", "drag", "scroll", "type", "key", "browser", "app", "js"]
        if isPersons, hands.contains(verb) {
            return ["ok": false, "code": 3, "text": "the person has this screen now. Carry on once they hand it back: `screen \(name) wait` ends then"]
        }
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
                if !address.isEmpty { t += "\nbrowser: \(address)" }
                return ["ok": true, "text": t]
            case "click":
                let p = CGPoint(x: num("x"), y: num("y"))
                return ["ok": true, "text": try await click(p, right: req["right"] as? Bool == true, count: req["double"] as? Bool == true ? 2 : 1)]
            case "move":
                try await pointer("mouseMoved", at: CGPoint(x: num("x"), y: num("y")), buttons: 0)
                return ["ok": true, "text": ""]
            case "drag":
                let a = CGPoint(x: num("x"), y: num("y")), b = CGPoint(x: num("x2"), y: num("y2"))
                try await pointer("mousePressed", at: a, buttons: 1)
                for i in 1...8 {
                    let f = CGFloat(i) / 8
                    try await pointer("mouseMoved", at: CGPoint(x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f), buttons: 1)
                    try? await Task.sleep(nanoseconds: 15_000_000)
                }
                try await pointer("mouseReleased", at: b, buttons: 0)
                say("Dragged across the screen")
                return ["ok": true, "text": "dragged"]
            case "scroll":
                try await scroll(at: CGPoint(x: num("x"), y: num("y")), dx: num("dx"), dy: num("dy"))
                return ["ok": true, "text": "scrolled"]
            case "type":
                let text = req["text"] as? String ?? ""
                try await type(text)
                say("Typed \(text.count) characters")
                return ["ok": true, "text": "typed \(text.count) characters"]
            case "key":
                for w in req["keys"] as? [String] ?? [] {
                    guard let st = stroke(w) else { throw Trouble("no key \"\(w)\"") }
                    try await press(st)
                    say("Pressed \(w)")
                }
                return ["ok": true, "text": "pressed"]
            case "browser":
                return ["ok": true, "text": try await openBrowser(req["url"] as? String, isNew: req["new"] as? Bool == true)]
            case "js":
                guard let (session, _) = try await currentPage() else { throw Trouble("no page is open in its browser") }
                let r = try await line!.call("Runtime.evaluate", ["expression": req["code"] as? String ?? "", "returnByValue": true, "awaitPromise": true], session: session)
                if let e = r["exceptionDetails"] as? [String: Any] { throw Trouble((e["exception"] as? [String: Any])?["description"] as? String ?? e["text"] as? String ?? "the script failed") }
                let v = (r["result"] as? [String: Any])?["value"]
                if let s = v as? String { return ["ok": true, "text": s] }
                if let v, !(v is NSNull), let d = try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed, .sortedKeys]) { return ["ok": true, "text": String(data: d, encoding: .utf8) ?? ""] }
                return ["ok": true, "text": ""]
            case "app":
                return ["ok": true, "text": try await openApp(req["app"] as? String ?? "", args: req["args"] as? [String] ?? [])]
            case "view":
                if let t = req["title"] as? String, !t.isEmpty { title = t }
                try await view(control: req["control"] as? Bool == true)
                return ["ok": true, "text": "the person's window onto the screen is open"]
            case "wait":
                if !isPersons { return ["ok": true, "text": "the task has the screen"] }
                return await withCheckedContinuation { c in waiters.append { c.resume(returning: $0) } }
            case "back":
                give(toPerson: false)
                return ["ok": true, "text": "the task has the screen"]
            case "stop":
                return ["ok": true, "text": "the screen is removed"]
            case "hand":
                // tests: the person's own click or keys, given to their window as the Mac would give them
                guard isPersons, let window, let glass else { throw Trouble("the person does not have the screen") }
                func key(_ chars: String, code: UInt16, flags: NSEvent.ModifierFlags) {
                    guard let e = NSEvent.keyEvent(with: .keyDown, location: .zero, modifierFlags: flags, timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: window.windowNumber, context: nil,
                                                   characters: chars, charactersIgnoringModifiers: chars.lowercased(), isARepeat: false, keyCode: code) else { return }
                    if flags.contains(.command) { _ = glass.performKeyEquivalent(with: e) } else { window.sendEvent(e) }
                }
                if let keys = req["keys"] as? [String] {
                    for w in keys {
                        guard let st = stroke(w) else { throw Trouble("no key \"\(w)\"") }
                        var f = NSEvent.ModifierFlags()
                        if st.cmd { f.insert(.command) }; if st.shift { f.insert(.shift) }; if st.alt { f.insert(.option) }; if st.ctrl { f.insert(.control) }
                        key(st.key.text ?? st.key.key, code: st.key.mac == 0xFFFF ? 0 : st.key.mac, flags: f)
                        try? await Task.sleep(nanoseconds: 60_000_000)
                    }
                } else if let text = req["text"] as? String {
                    for c in text { key(String(c), code: macCodes[Character(c.lowercased())] ?? 0, flags: []); try? await Task.sleep(nanoseconds: 25_000_000) }
                } else {
                    let scale = min(glass.bounds.width / size.width, glass.bounds.height / size.height)
                    let inView = CGPoint(x: (glass.bounds.width - size.width * scale) / 2 + num("x") * scale, y: glass.bounds.height - ((glass.bounds.height - size.height * scale) / 2 + num("y") * scale))
                    let at = glass.convert(inView, to: nil)
                    for t in [NSEvent.EventType.leftMouseDown, .leftMouseUp] {
                        if let e = NSEvent.mouseEvent(with: t, location: at, modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: window.windowNumber, context: nil, eventNumber: 0, clickCount: 1, pressure: 1) { window.sendEvent(e) }
                        try? await Task.sleep(nanoseconds: 60_000_000)
                    }
                }
                try? await Task.sleep(nanoseconds: 150_000_000)
                return ["ok": true, "text": "done as the person"]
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
        return try await SCScreenshotManager.captureImage(contentFilter: SCContentFilter(display: try await shown(), excludingWindows: []), configuration: setup(fps: 30))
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

    /// What is under a point of the screen: a page of the browser, another window, or nothing.
    private func spot(_ p: CGPoint) async -> Spot {
        let g = CGPoint(x: bounds.minX + p.x, y: bounds.minY + p.y)
        guard let w = windowsHere().first(where: { $0.r.contains(g) }) else { return .nothing }
        if let b = browser, w.pid == b.processIdentifier, let line, line.isOpen, let pages = try? await pages() {
            for t in pages {
                guard let s = try? await session(t), let m = try? await metrics(s) else { continue }
                // [screenX, screenY, outerWidth, outerHeight, innerWidth, innerHeight, visible]
                guard m[6] == 1, abs(m[0] - w.r.minX) <= 4, abs(m[1] - w.r.minY) <= 4 else { continue }
                let left = w.r.minX + (m[2] - m[4]) / 2, top = w.r.minY + (m[3] - m[5])
                if g.y >= top, g.x >= left { return .page(session: s, target: t, x: g.x - left, y: g.y - top) }
            }
        }
        return .window(pid: w.pid, id: w.id, at: g, owner: w.owner)
    }

    // MARK: the browser

    private func pages() async throws -> [String] {
        guard let line else { return [] }
        let r = try await line.call("Target.getTargets")
        return (r["targetInfos"] as? [[String: Any]] ?? []).filter { $0["type"] as? String == "page" && !(($0["url"] as? String ?? "").hasPrefix("devtools://")) }.compactMap { $0["targetId"] as? String }
    }
    private func session(_ target: String) async throws -> String {
        if let s = sessions[target] { return s }
        let r = try await line!.call("Target.attachToTarget", ["targetId": target, "flatten": true])
        guard let s = r["sessionId"] as? String else { throw Trouble("its browser's page did not open to it") }
        sessions[target] = s
        // the page takes typing though its window is never the one in front
        _ = try? await line!.call("Emulation.setFocusEmulationEnabled", ["enabled": true], session: s)
        return s
    }
    private func metrics(_ session: String) async throws -> [CGFloat] {
        let r = try await line!.call("Runtime.evaluate", ["expression": "[screenX,screenY,outerWidth,outerHeight,innerWidth,innerHeight,document.visibilityState==='visible'?1:0]", "returnByValue": true], session: session)
        return ((r["result"] as? [String: Any])?["value"] as? [NSNumber] ?? []).map { CGFloat($0.doubleValue) }
    }
    /// The page that typing goes to: the one last clicked or opened, else the one that shows.
    private func currentPage() async throws -> (String, String)? {
        guard let line, line.isOpen else { return nil }
        let all = try await pages()
        if case .page(let t) = focus, all.contains(t) { return (try await session(t), t) }
        for t in all { let s = try await session(t); if (try? await metrics(s))?.last == 1 { return (s, t) } }
        if let t = all.first { return (try await session(t), t) }
        return nil
    }

    static func browserApp() -> URL? {
        let fm = FileManager.default
        if let p = env["CODOPUS_SCREEN_BROWSER"], fm.fileExists(atPath: p) { return URL(fileURLWithPath: p) }
        // The person's own Google Chrome first, as a second Chrome of its own with the screen's kept profile, so theirs keeps its
        // windows and its place: sites take it as the Chrome it is, and the Google account they sign in to there once stays, with
        // Chrome's sync bringing their saved passwords (7 Dec, the person: "it should be using my actual Chrome, not Chrome for
        // testing"). Their own profile can't be used or copied: Chrome refuses a debugging port on it, and a copy's sign-ins can't
        // be read, as Chrome encrypts them for the profile that made them
        for root in ["/Applications", NSHomeDirectory() + "/Applications"] where fm.fileExists(atPath: "\(root)/Google Chrome.app") { return URL(fileURLWithPath: "\(root)/Google Chrome.app") }
        // then Playwright's own browser
        let cache = NSHomeDirectory() + "/Library/Caches/ms-playwright"
        let builds = ((try? fm.contentsOfDirectory(atPath: cache)) ?? []).filter { $0.hasPrefix("chromium-") }.sorted { (Int($0.dropFirst(9)) ?? 0) > (Int($1.dropFirst(9)) ?? 0) }
        for b in builds {
            for sub in (try? fm.contentsOfDirectory(atPath: "\(cache)/\(b)")) ?? [] {
                for app in ["Google Chrome for Testing.app", "Chromium.app"] where fm.fileExists(atPath: "\(cache)/\(b)/\(sub)/\(app)") { return URL(fileURLWithPath: "\(cache)/\(b)/\(sub)/\(app)") }
            }
        }
        for app in ["Chromium", "Google Chrome", "Microsoft Edge", "Brave Browser"] {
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
        let fm = FileManager.default
        if browser == nil || browser!.isTerminated || line == nil || !line!.isOpen {
            guard let app = Screen.browserApp() else { throw Trouble("no browser to open here: install one with `npx playwright install chromium`, or Google Chrome") }
            // one kept profile holds the person's sign-ins from task to task; a second screen at the same time gets an empty one
            let kept = "\(screensDir)/browser"
            let lock = (try? fm.destinationOfSymbolicLink(atPath: "\(kept)/SingletonLock")) ?? ""
            let holder = Int32(lock.split(separator: "-").last ?? "") ?? 0
            usesKept = !isAlive(holder)
            profile = usesKept ? kept : "\(screensDir)/\(name).browser"
            if usesKept { for f in ["SingletonLock", "SingletonCookie", "SingletonSocket"] { try? fm.removeItem(atPath: "\(kept)/\(f)") } }
            try? fm.createDirectory(atPath: profile, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700])
            try? fm.removeItem(atPath: "\(profile)/DevToolsActivePort")
            let args = ["--user-data-dir=\(profile)", "--remote-debugging-port=0", "--no-startup-window", "--no-first-run", "--no-default-browser-check", "--use-mock-keychain",
                        "--disable-session-crashed-bubble", "--hide-crash-restore-bubble", "--disable-features=Translate,MediaRouter,OptimizationHints"]
            browser = try await launch(app, args: args, isNew: true, hides: false)
            var port = ""
            for _ in 0..<100 {
                if let s = try? String(contentsOfFile: "\(profile)/DevToolsActivePort", encoding: .utf8), s.split(separator: "\n").count >= 2 { port = s; break }
                try? await Task.sleep(nanoseconds: 100_000_000)
            }
            let parts = port.split(separator: "\n")
            guard parts.count >= 2 else { throw Trouble("its browser did not start") }
            address = "http://127.0.0.1:\(parts[0])"
            let l = Line(url: URL(string: "ws://127.0.0.1:\(parts[0])\(parts[1])")!)
            l.onEvent = { [weak self] method, params in
                if method == "Target.targetDestroyed" || method == "Target.detachedFromTarget", let t = params["targetId"] as? String { self?.sessions.removeValue(forKey: t) }
            }
            line = l; sessions = [:]
            savePids()
            try await l.call("Target.setDiscoverTargets", ["discover": true])
            save()
            say("Opened its browser on the screen")
            _ = try await newWindow(url ?? "about:blank")
            return "its browser is open on the screen\(url.map { ", at \($0)" } ?? ""). Playwright can join it: chromium.connectOverCDP('\(address)')"
        }
        guard let url else { return "its browser is open. Playwright can join it: chromium.connectOverCDP('\(address)')" }
        if !isNew, let (session, _) = try await currentPage() {
            let r = try await line!.call("Page.navigate", ["url": url], session: session)
            if let e = r["errorText"] as? String, !e.isEmpty { throw Trouble("the page did not open: \(e)") }
        } else if try await pages().isEmpty {
            _ = try await newWindow(url)
        } else {
            let r = try await line!.call("Target.createTarget", ["url": url, "background": false])
            if let t = r["targetId"] as? String { focus = .page(t); _ = try await session(t) }
        }
        say("Went to a page in its browser")
        return "its browser is at \(url)"
    }

    private func newWindow(_ url: String) async throws -> String {
        let b = bounds
        let w = min(size.width - 40, 1400), h = min(size.height - 70, 1000)
        let r = try await line!.call("Target.createTarget", ["url": url, "newWindow": true, "background": true, "left": Int(b.minX) + 20, "top": Int(b.minY) + 45, "width": Int(w), "height": Int(h)])
        guard let t = r["targetId"] as? String else { throw Trouble("its browser opened no window") }
        // an older browser places a new window itself: move it here
        if let win = try? await line!.call("Browser.getWindowForTarget", ["targetId": t]), let wid = win["windowId"] as? Int {
            _ = try? await line!.call("Browser.setWindowBounds", ["windowId": wid, "bounds": ["left": Int(b.minX) + 20, "top": Int(b.minY) + 45, "width": Int(w), "height": Int(h), "windowState": "normal"]])
        }
        focus = .page(t)
        _ = try await session(t)
        return t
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
    private func pullAll() { apps.removeAll { $0.isTerminated }; for a in apps { pull(a) } }

    // MARK: hands

    private func post(_ e: CGEvent, to pid: pid_t, window: Int? = nil) {
        if let window {
            e.setIntegerValueField(CGEventField(rawValue: 91)!, value: Int64(window))
            e.setIntegerValueField(CGEventField(rawValue: 92)!, value: Int64(window))
        }
        e.postToPid(pid)
    }

    private func click(_ p: CGPoint, right: Bool, count: Int) async throws -> String {
        glass?.show(p)
        switch await spot(p) {
        case .page(let s, let t, let x, let y):
            focus = .page(t)
            let button = right ? "right" : "left"
            try await line!.call("Input.dispatchMouseEvent", ["type": "mouseMoved", "x": x, "y": y], session: s)
            for n in 1...count {
                try await line!.call("Input.dispatchMouseEvent", ["type": "mousePressed", "x": x, "y": y, "button": button, "buttons": right ? 2 : 1, "clickCount": n], session: s)
                try await line!.call("Input.dispatchMouseEvent", ["type": "mouseReleased", "x": x, "y": y, "button": button, "buttons": 0, "clickCount": n], session: s)
            }
            say("Clicked at \(Int(p.x)), \(Int(p.y)) in its browser")
            return "clicked at \(Int(p.x)),\(Int(p.y)) in the browser's page"
        case .window(let pid, let id, let g, let owner):
            focus = .app(pid)
            let app = AXUIElementCreateApplication(pid)
            // a browser draws its own bars: it names their parts only once it is asked to
            if pid == browser?.processIdentifier { AXUIElementSetAttributeValue(app, "AXManualAccessibility" as CFString, kCFBooleanTrue) }
            var hit: AXUIElement?
            if !right, count == 1, AXUIElementCopyElementAtPosition(app, Float(g.x), Float(g.y), &hit) == .success, let el = hit {
                let role: String = axValue(el, kAXRoleAttribute) ?? ""
                var names: CFArray?
                AXUIElementCopyActionNames(el, &names)
                let canPress = (names as? [String] ?? []).contains(kAXPressAction as String)
                if canPress, ["AXButton", "AXCheckBox", "AXRadioButton", "AXMenuItem", "AXMenuButton", "AXPopUpButton", "AXLink", "AXDisclosureTriangle", "AXTab", "AXMenuBarItem"].contains(role),
                   AXUIElementPerformAction(el, kAXPressAction as CFString) == .success {
                    let label: String = axValue(el, kAXTitleAttribute) ?? axValue(el, kAXDescriptionAttribute) ?? ""
                    say("Pressed \(label.isEmpty ? "a button" : "\"\(label)\"") in \(owner)")
                    return "pressed \(role.dropFirst(2).lowercased())\(label.isEmpty ? "" : " \"\(label)\"") in \(owner)"
                }
                if ["AXTextField", "AXTextArea", "AXComboBox", "AXSearchField"].contains(role) { AXUIElementSetAttributeValue(el, kAXFocusedAttribute as CFString, kCFBooleanTrue) }
            }
            let (down, up, btn): (CGEventType, CGEventType, CGMouseButton) = right ? (.rightMouseDown, .rightMouseUp, .right) : (.leftMouseDown, .leftMouseUp, .left)
            for n in 1...count {
                for t in [down, up] {
                    guard let e = CGEvent(mouseEventSource: nil, mouseType: t, mouseCursorPosition: g, mouseButton: btn) else { continue }
                    e.setIntegerValueField(.mouseEventClickState, value: Int64(n))
                    post(e, to: pid, window: id)
                    try? await Task.sleep(nanoseconds: 30_000_000)
                }
            }
            say("Clicked at \(Int(p.x)), \(Int(p.y)) in \(owner)")
            return "clicked at \(Int(p.x)),\(Int(p.y)) in \(owner)"
        case .nothing:
            throw Trouble("nothing is open at \(Int(p.x)),\(Int(p.y)): the bar along the top and the bare screen take no clicks")
        }
    }

    /// One mouse step (CDP's names: mouseMoved, mousePressed, mouseReleased) at a point of the screen.
    private func pointer(_ kind: String, at p: CGPoint, buttons: Int, right: Bool = false, count: Int = 1) async throws {
        switch await spot(p) {
        case .page(let s, let t, let x, let y):
            if kind == "mousePressed" { focus = .page(t) }
            var params: [String: Any] = ["type": kind, "x": x, "y": y, "buttons": buttons]
            if kind != "mouseMoved" { params["button"] = right ? "right" : "left"; params["clickCount"] = count } else if buttons != 0 { params["button"] = "left" }
            try await line!.call("Input.dispatchMouseEvent", params, session: s)
        case .window(let pid, let id, let g, _):
            if kind == "mousePressed" { focus = .app(pid) }
            let t: CGEventType = kind == "mousePressed" ? (right ? .rightMouseDown : .leftMouseDown) : kind == "mouseReleased" ? (right ? .rightMouseUp : .leftMouseUp) : buttons != 0 ? .leftMouseDragged : .mouseMoved
            guard let e = CGEvent(mouseEventSource: nil, mouseType: t, mouseCursorPosition: g, mouseButton: right ? .right : .left) else { return }
            e.setIntegerValueField(.mouseEventClickState, value: Int64(count))
            post(e, to: pid, window: id)
        case .nothing: break
        }
    }

    private func scroll(at p: CGPoint, dx: CGFloat, dy: CGFloat) async throws {
        switch await spot(p) {
        case .page(let s, _, let x, let y):
            try await line!.call("Input.dispatchMouseEvent", ["type": "mouseWheel", "x": x, "y": y, "deltaX": dx, "deltaY": dy], session: s)
        case .window(let pid, let id, let g, _):
            guard let e = CGEvent(scrollWheelEvent2Source: nil, units: .pixel, wheelCount: 2, wheel1: Int32(-dy), wheel2: Int32(-dx), wheel3: 0) else { return }
            e.location = g
            post(e, to: pid, window: id)
        case .nothing: break
        }
    }

    private func type(_ text: String) async throws {
        if case .app(let pid) = focus, pid != browser?.processIdentifier {
            for unit in text.utf16 {
                for down in [true, false] {
                    guard let e = CGEvent(keyboardEventSource: nil, virtualKey: 0, keyDown: down) else { continue }
                    var c = unit
                    if unit == 10 { e.setIntegerValueField(.keyboardEventKeycode, value: 36); c = 13 }
                    e.keyboardSetUnicodeString(stringLength: 1, unicodeString: &c)
                    e.postToPid(pid)
                }
                try? await Task.sleep(nanoseconds: 6_000_000)
            }
            return
        }
        guard let (session, _) = try await currentPage() else { throw Trouble("nothing here takes typing yet: open the browser or an app and click where the words go") }
        try await line!.call("Input.insertText", ["text": text], session: session)
    }

    private func press(_ st: Stroke) async throws {
        if case .app(let pid) = focus, pid != browser?.processIdentifier {
            for down in [true, false] {
                guard let e = CGEvent(keyboardEventSource: nil, virtualKey: st.key.mac == 0xFFFF ? 0 : st.key.mac, keyDown: down) else { continue }
                e.flags = st.flags
                if st.key.mac == 0xFFFF, let t = st.key.text { var u = Array(t.utf16); e.keyboardSetUnicodeString(stringLength: u.count, unicodeString: &u) }
                e.postToPid(pid)
                try? await Task.sleep(nanoseconds: 10_000_000)
            }
            return
        }
        guard let (session, _) = try await currentPage() else { throw Trouble("nothing here takes keys yet: open the browser or an app first") }
        let isCommand = st.cmd || st.ctrl
        var params: [String: Any] = ["key": st.key.key, "code": st.key.code, "windowsVirtualKeyCode": st.key.vk, "nativeVirtualKeyCode": st.key.vk, "modifiers": st.cdpModifiers]
        if let t = st.key.text, !isCommand { params["text"] = t; params["unmodifiedText"] = t }
        if st.cmd, !st.alt, !st.ctrl {
            let edits = ["a": "selectAll", "c": "copy", "x": "cut", "v": "paste", "z": st.shift ? "redo" : "undo"]
            if let c = edits[st.key.key.lowercased()] { params["commands"] = [c] }
        }
        params["type"] = params["text"] == nil ? "rawKeyDown" : "keyDown"
        try await line!.call("Input.dispatchKeyEvent", params, session: session)
        params["type"] = "keyUp"; params["text"] = nil; params["unmodifiedText"] = nil; params["commands"] = nil
        try await line!.call("Input.dispatchKeyEvent", params, session: session)
    }

    // MARK: the person's window

    private func give(toPerson: Bool) {
        guard isPersons != toPerson else { return }
        isPersons = toPerson
        say(toPerson ? "The person took the screen" : "The task has the screen back")
        if !toPerson { for w in waiters { w(["ok": true, "text": "the person handed the screen back"]) }; waiters = [] }
        dress(); save()
    }
    private func dress() {
        word?.stringValue = isPersons ? "You have control. The task waits." : "Watching. The task is working here."
        button?.title = isPersons ? "Hand back" : "Take control"
        button?.bezelColor = isPersons ? .systemPurple : nil
        window?.title = (title.isEmpty ? "Task" : title) + " · its screen"
    }
    @objc private func pressed() { give(toPerson: !isPersons); if isPersons, let glass { window?.makeFirstResponder(glass) } }

    private func view(control: Bool) async throws {
        if window == nil {
            let barHeight: CGFloat = 40
            let w: CGFloat = 720, h = (720 * size.height / size.width).rounded()
            let win = NSPanel(contentRect: NSRect(x: 0, y: 0, width: w, height: h + barHeight), styleMask: [.titled, .closable, .resizable, .miniaturizable], backing: .buffered, defer: false)
            win.isFloatingPanel = true; win.level = .floating; win.hidesOnDeactivate = false; win.isReleasedWhenClosed = false; win.delegate = self
            win.becomesKeyOnlyIfNeeded = false
            win.contentAspectRatio = NSSize(width: w, height: h + barHeight)
            win.acceptsMouseMovedEvents = true
            let content = NSView(frame: NSRect(x: 0, y: 0, width: w, height: h + barHeight))
            let g = Glass(frame: NSRect(x: 0, y: 0, width: w, height: h)); g.screen = self; g.autoresizingMask = [.width, .height]
            let label = NSTextField(labelWithString: ""); label.frame = NSRect(x: 12, y: h + 11, width: w - 160, height: 18); label.autoresizingMask = [.width, .minYMargin]
            label.font = .systemFont(ofSize: 13); label.textColor = .secondaryLabelColor; label.lineBreakMode = .byTruncatingTail
            let b = NSButton(title: "Take control", target: self, action: #selector(pressed)); b.bezelStyle = .rounded
            b.frame = NSRect(x: w - 140, y: h + 5, width: 130, height: 30); b.autoresizingMask = [.minXMargin, .minYMargin]
            content.addSubview(g); content.addSubview(label); content.addSubview(b)
            win.contentView = content
            if let main = NSScreen.screens.first(where: { ($0.deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? NSNumber)?.uint32Value == CGMainDisplayID() }) {
                let f = main.visibleFrame
                win.setFrameOrigin(NSPoint(x: f.maxX - win.frame.width - 24, y: f.maxY - win.frame.height - 24))
            }
            window = win; glass = g; word = label; button = b
            try await startStream()
            say("The person is looking at the screen")
        }
        if control { give(toPerson: true) }
        dress(); save()
        // CODOPUS_SCREEN_QUIET (tests): the window shows without coming to the front
        if env["CODOPUS_SCREEN_QUIET"] != nil { window?.orderFrontRegardless() } else { NSApp.activate(ignoringOtherApps: true); window?.makeKeyAndOrderFront(nil) }
        if isPersons, let glass { window?.makeFirstResponder(glass) }
    }
    func windowWillClose(_ note: Notification) {
        stopStream()
        window = nil; glass = nil; word = nil; button = nil
        say("The person closed their window onto the screen")
        give(toPerson: false)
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

    /// The person's own click, key or scroll in their window, sent to the screen the way the task's are.
    func person(_ e: NSEvent) {
        guard isPersons, let glass else { return }
        Task { @MainActor in
            switch e.type {
            case .leftMouseDown, .rightMouseDown:
                guard let p = glass.onScreen(e) else { return }
                self.isDown = true
                try? await self.pointer("mousePressed", at: p, buttons: e.type == .rightMouseDown ? 2 : 1, right: e.type == .rightMouseDown, count: e.clickCount)
            case .leftMouseUp, .rightMouseUp:
                self.isDown = false
                guard let p = glass.onScreen(e) else { return }
                try? await self.pointer("mouseReleased", at: p, buttons: 0, right: e.type == .rightMouseUp, count: e.clickCount)
            case .leftMouseDragged, .mouseMoved:
                guard Date().timeIntervalSince(self.lastMove) > 0.03, let p = glass.onScreen(e) else { return }
                self.lastMove = Date()
                try? await self.pointer("mouseMoved", at: p, buttons: self.isDown ? 1 : 0)
            case .scrollWheel:
                guard let p = glass.onScreen(e) else { return }
                let k: CGFloat = e.hasPreciseScrollingDeltas ? 1 : 12
                try? await self.scroll(at: p, dx: -e.scrollingDeltaX * k, dy: -e.scrollingDeltaY * k)
            case .keyDown:
                await self.personKey(e)
            default: break
            }
        }
    }
    private func personKey(_ e: NSEvent) async {
        let mods = e.modifierFlags
        if case .app(let pid) = focus, pid != browser?.processIdentifier {
            for down in [true, false] {
                guard let c = e.cgEvent?.copy() else { continue }
                c.type = down ? .keyDown : .keyUp
                c.postToPid(pid)
            }
            return
        }
        // their own paste: the words on their clipboard go in as typing
        if mods.contains(.command), e.charactersIgnoringModifiers?.lowercased() == "v", let s = NSPasteboard.general.string(forType: .string) {
            try? await type(s); return
        }
        var st: Stroke
        if let k = macToNamed[e.keyCode] { st = Stroke(key: k) }
        else if let chars = (mods.contains(.command) || mods.contains(.control)) ? e.charactersIgnoringModifiers : e.characters, let c = chars.first {
            st = Stroke(key: charKey(c, shift: false))
            if chars.count > 1 { st.key = Key(mac: 0xFFFF, key: chars, code: "", vk: 0, text: chars) }
        } else { return }
        st.cmd = mods.contains(.command); st.shift = mods.contains(.shift); st.alt = mods.contains(.option); st.ctrl = mods.contains(.control)
        try? await press(st)
    }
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
case "click":
    let right = flag("--right"), double = flag("--double"); let n = numbers(2)
    ask(name, ["do": "click", "x": n[0], "y": n[1], "right": right, "double": double])
case "move":
    let n = numbers(2); ask(name, ["do": "move", "x": n[0], "y": n[1]])
case "drag":
    let n = numbers(4); ask(name, ["do": "drag", "x": n[0], "y": n[1], "x2": n[2], "y2": n[3]])
case "scroll":
    let n = numbers(3); ask(name, ["do": "scroll", "x": n[0], "y": n[1], "dy": n[2], "dx": rest.count > 3 ? Double(rest[3]) ?? 0 : 0])
case "type":
    guard !rest.isEmpty else { fail("screen: type takes the words to type", 2) }
    ask(name, ["do": "type", "text": rest.joined(separator: " ")])
case "key":
    guard !rest.isEmpty else { fail("screen: key takes keys, such as enter or cmd+a", 2) }
    ask(name, ["do": "key", "keys": rest])
case "browser":
    let isNew = flag("--new")
    ask(name, rest.isEmpty ? ["do": "browser"] : ["do": "browser", "url": rest[0].contains(":") ? rest[0] : "https://" + rest[0], "new": isNew])
case "js":
    guard !rest.isEmpty else { fail("screen: js takes the code to run", 2) }
    ask(name, ["do": "js", "code": rest.joined(separator: " ")])
case "app":
    guard !rest.isEmpty else { fail("screen: app takes the app's name or path", 2) }
    ask(name, ["do": "app", "app": rest[0], "args": Array(rest.dropFirst())])
case "view":
    let control = flag("--control"); let title = option("--title") ?? ""
    ask(name, ["do": "view", "control": control, "title": title])
case "hand":
    if rest.first == "key" { ask(name, ["do": "hand", "keys": Array(rest.dropFirst())]) }
    if rest.first == "type" { ask(name, ["do": "hand", "text": rest.dropFirst().joined(separator: " ")]) }
    let n = numbers(2); ask(name, ["do": "hand", "x": n[0], "y": n[1]])
case "windows", "info", "wait", "back", "stop":
    ask(name, ["do": verb])
default:
    fail("screen: no such thing to do: \(verb)\n" + usage, 2)
}
