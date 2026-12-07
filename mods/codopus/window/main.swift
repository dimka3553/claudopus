// Codopus Talk: the talking window, a small panel that floats over every app and every Space, a full-screen Claude app's too,
// without taking the focus from it, holding the talk's page (meet/room.html) from the room on this Mac. The room starts it in
// place of Chrome on a Mac (meet.py's open_window) and ends it with the call; closing it ends the call.
//   CodopusTalk --url URL [--size W,H]
//   CodopusTalk --url URL --shot OUT.png [--size W,H] [--wait SECONDS] [--js SCRIPT] [--look dark|light]
// With --shot it shows nothing: it draws the page out of sight, runs SCRIPT, waits, writes the picture and prints what this
// WebKit can do for the call (its voice, her clips and her drawing) as one line of JSON, then ends.
import AppKit
import WebKit

func arg(_ name: String) -> String? {
  let a = CommandLine.arguments
  guard let i = a.firstIndex(of: name), i + 1 < a.count else { return nil }
  return a[i + 1]
}
let url: URL = {
  guard let u = arg("--url").flatMap(URL.init(string:)), u.host == "127.0.0.1" else {
    FileHandle.standardError.write("CodopusTalk: --url names the room on this Mac (http://127.0.0.1:...)\n".data(using: .utf8)!)
    exit(2)
  }
  return u
}()
let size: NSSize = {
  let p = (arg("--size") ?? "").split(separator: ",").compactMap { Double($0) }
  return p.count == 2 && p[0] > 0 && p[1] > 0 ? NSSize(width: p[0], height: p[1]) : NSSize(width: 380, height: 680)
}()
let shot = arg("--shot")
let wait = Double(arg("--wait") ?? "") ?? 6
let script = arg("--js") ?? ""

// What the call needs of the browser, read in the page
let probe = """
JSON.stringify({ voice: typeof RTCPeerConnection === 'function', microphone: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
  clips: document.createElement('video').canPlayType('video/webm; codecs="vp9"'), drawing: !!document.createElement('canvas').getContext('webgl'),
  hearing: typeof AudioWorkletNode === 'function', person: !!document.querySelector('#octo.person') })
"""

final class Talk: NSObject, NSApplicationDelegate, NSWindowDelegate, WKUIDelegate, WKNavigationDelegate {
  var panel: NSPanel!
  var web: WKWebView!

  func applicationDidFinishLaunching(_ note: Notification) {
    let config = WKWebViewConfiguration()
    config.mediaTypesRequiringUserActionForPlayback = []
    web = WKWebView(frame: NSRect(origin: .zero, size: size), configuration: config)
    web.uiDelegate = self
    web.navigationDelegate = self
    panel = NSPanel(contentRect: NSRect(origin: .zero, size: size),
                    styleMask: [.titled, .closable, .utilityWindow, .nonactivatingPanel], backing: .buffered, defer: false)
    panel.title = "Codopus"
    panel.contentView = web
    panel.delegate = self
    panel.isReleasedWhenClosed = false
    panel.level = .floating
    panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
    panel.hidesOnDeactivate = false
    panel.isFloatingPanel = true
    panel.becomesKeyOnlyIfNeeded = true
    if shot != nil {
      // out of sight on every screen
      panel.setFrameOrigin(NSPoint(x: -20000, y: -20000))
    } else if let v = NSScreen.main?.visibleFrame {
      // toward the bottom right, left of where the panel beside the chat sits: its right edge 30% of the screen's width in,
      // its foot 40 points up
      let f = panel.frame
      let right = v.maxX - (v.width * 0.3).rounded()
      panel.setFrameOrigin(NSPoint(x: max(v.minX, right - f.width), y: min(v.maxY - f.height, v.minY + 40)))
    }
    panel.orderFrontRegardless()
    web.load(URLRequest(url: url))
    if let out = shot { DispatchQueue.main.asyncAfter(deadline: .now() + wait) { self.draw(out) } }
  }

  func draw(_ out: String) {
    web.evaluateJavaScript(script.isEmpty ? "0" : script) { _, _ in
      DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) {
        self.web.evaluateJavaScript(probe) { said, _ in
          self.web.takeSnapshot(with: nil) { image, _ in
            if let image, let tiff = image.tiffRepresentation, let png = NSBitmapImageRep(data: tiff)?.representation(using: .png, properties: [:]) {
              try? png.write(to: URL(fileURLWithPath: out))
            }
            print((said as? String) ?? "{}")
            exit(0)
          }
        }
      }
    }
  }

  // The microphone, for the room on this Mac only, and never while drawing a picture
  func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo,
               type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
    decisionHandler(shot == nil && origin.host == "127.0.0.1" && type == .microphone ? .grant : .deny)
  }
  // A link out of the room opens in the person's own browser
  func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
    if let to = action.request.url, to.host != "127.0.0.1" || to.port != url.port {
      if action.navigationType == .linkActivated { NSWorkspace.shared.open(to) }
      return decisionHandler(.cancel)
    }
    decisionHandler(.allow)
  }
  func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction,
               windowFeatures: WKWindowFeatures) -> WKWebView? {
    if let to = action.request.url { NSWorkspace.shared.open(to) }
    return nil
  }
  // The page closing itself, or the panel closed: the window's part of the call ends
  func webViewDidClose(_ webView: WKWebView) { NSApp.terminate(nil) }
  func windowWillClose(_ note: Notification) { NSApp.terminate(nil) }
}

signal(SIGTERM) { _ in exit(0) }
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
if let look = arg("--look") { app.appearance = NSAppearance(named: look == "dark" ? .darkAqua : .aqua) }
let talk = Talk()
app.delegate = talk
app.run()
