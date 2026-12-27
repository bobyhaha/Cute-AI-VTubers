import AppKit
@preconcurrency import WebKit

private final class FloatingPanel: NSPanel {
    override var canBecomeKey: Bool { false }
    override var canBecomeMain: Bool { false }
}

// Mouse handling is limited to this overlay. WebKit never needs focus or
// selection. The rest of the desktop continues to receive its own events.
private final class PetSurface: NSView {
    weak var owner: PetApp?
    private var startPoint: CGPoint?
    private var startWindow = CGRect.zero
    private var dragging = false
    private var tracker: NSTrackingArea?
    private var lastLook = 0.0

    override var isOpaque: Bool { false }
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
    override func hitTest(_ p: NSPoint) -> NSView? {
        guard !isHidden else { return nil }
        return self
    }

    override func updateTrackingAreas() {
        super.updateTrackingAreas()
        if let tracker { removeTrackingArea(tracker) }
        tracker = NSTrackingArea(rect: .zero, options: [.activeAlways, .mouseMoved, .mouseEnteredAndExited, .inVisibleRect], owner: self, userInfo: nil)
        addTrackingArea(tracker!)
    }
    override func mouseEntered(with event: NSEvent) { mouseMoved(with: event) }
    override func mouseMoved(with event: NSEvent) {
        guard !dragging, event.timestamp - lastLook >= 0.034 else { return }
        lastLook = event.timestamp
        let p = convert(event.locationInWindow, from: nil)
        let x = Layout.limit(2 * p.x / max(bounds.width, 1) - 1, -1, 1)
        let y = Layout.limit(1 - 2 * p.y / max(bounds.height, 1), -1, 1)
        owner?.look(x: x, y: y)
    }
    override func mouseExited(with event: NSEvent) { owner?.look(x: 0, y: 0) }
    override func rightMouseDown(with event: NSEvent) { owner?.showMenu(from: self, event: event) }
    override func mouseDown(with event: NSEvent) {
        guard let window else { return }
        if event.modifierFlags.contains(.control) {
            rightMouseDown(with: event)
            return
        }
        owner?.pauseForDrag()
        startPoint = window.convertPoint(toScreen: event.locationInWindow)
        startWindow = window.frame
        dragging = false
    }
    override func mouseDragged(with event: NSEvent) {
        guard let startPoint, let window else { return }
        let p = window.convertPoint(toScreen: event.locationInWindow)
        let x = p.x - startPoint.x, y = p.y - startPoint.y
        if !dragging && hypot(x,y) > 3 {
            dragging = true
            owner?.finishRoaming()
            owner?.look(x: 0, y: 0)
        }
        if dragging {
            window.setFrameOrigin(CGPoint(x: startWindow.minX + x, y: startWindow.minY + y))
        }
    }
    override func mouseUp(with event: NSEvent) {
        guard startPoint != nil else { return }
        startPoint = nil
        if dragging { owner?.reposition() }
        else { owner?.touched(twice: event.clickCount > 1) }
        dragging = false
    }
}

@main
private final class PetApp: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, NSMenuDelegate {
    static func main() {
        let application = NSApplication.shared
        let owner = PetApp()
        application.setActivationPolicy(.accessory)
        application.delegate = owner
        withExtendedLifetime(owner) { application.run() }
    }

    private var panel: FloatingPanel!
    private var web: WKWebView!
    private var statusItem: NSStatusItem!
    private var names = ["DeepSeek"]
    private var portraits = [Int: NSImage]()
    private var selected = 0
    private var sleeping = false
    private var roaming = false
    private var running = false
    private var loaded = false
    private var size: CGFloat = 228
    private var startingUp = true
    private var page: URL?
    private var attempt = 0
    private var recoveries = 0
    private var stroll: Stroll?
    private var motionTimer: Timer?
    private var nextStroll: Timer?
    private var tapTask: DispatchWorkItem?
    private var lastSpeed: Double = 0
    private var lastTick = 0.0
    private var errorMessage: String?
    private let actions = [
        ("pat", "Pat", "hand.raised"), ("treat", "Give a treat", "birthday.cake"),
        ("wave", "Wave", "hand.wave"), ("wink", "Wink", "eye"),
        ("laugh", "Laugh", "face.smiling"), ("hop", "Hop", "arrow.up"),
        ("bow", "Bow", "arrow.down"), ("shy", "Blush", "heart"),
        ("clap", "Clap", "hands.clap")
    ]

    private var display: NSScreen? { panel?.screen ?? NSScreen.main ?? NSScreen.screens.first }
    private var shown: Bool { panel?.isVisible == true }

    func applicationDidFinishLaunching(_ notification: Notification) {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        if let button = statusItem.button {
            if let icon = NSImage(systemSymbolName: "pawprint.fill", accessibilityDescription: "Pocket Pet") {
                icon.isTemplate = true
                button.image = icon
            } else { button.title = "P" }
            button.toolTip = "Pocket Pet"
        }
        let bar = NSMenu()
        bar.delegate = self
        statusItem.menu = bar
        if let castURL = Bundle.main.url(forResource: "names", withExtension: "json"),
           let data = try? Data(contentsOf: castURL),
           let cast = try? JSONDecoder().decode([String].self, from: data), !cast.isEmpty { names = cast }
        // Keep the illustrated choices in the same order as the renderer.
        for index in names.indices {
            if let url = Bundle.main.url(forResource: "look-\(index)", withExtension: "png", subdirectory: "Portraits"),
               let portrait = NSImage(contentsOf: url) {
                portrait.size = NSSize(width: 21, height: 21)
                portraits[index] = portrait
            }
        }
        page = Bundle.main.url(forResource: "Pet", withExtension: "html")

        let rect = Layout.perch(size, on: display?.visibleFrame ?? CGRect(x: 0, y: 0, width: 1024, height: 768))
        panel = FloatingPanel(contentRect: rect, styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
        panel.title = "Pocket Pet"
        panel.backgroundColor = .clear
        panel.isOpaque = false
        panel.hasShadow = false
        panel.isFloatingPanel = true
        panel.level = .floating
        panel.hidesOnDeactivate = false
        panel.isReleasedWhenClosed = false
        panel.isRestorable = false
        panel.animationBehavior = .none
        panel.acceptsMouseMovedEvents = true
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .ignoresCycle, .stationary, .canJoinAllApplications]
        let root = NSView(frame: CGRect(origin: .zero, size: rect.size))
        panel.contentView = root
        let cfg = WKWebViewConfiguration()
        cfg.websiteDataStore = .nonPersistent()
        cfg.preferences.javaScriptCanOpenWindowsAutomatically = false
        cfg.mediaTypesRequiringUserActionForPlayback = .all
        web = WKWebView(frame: root.bounds, configuration: cfg)
        web.autoresizingMask = [.width,.height]
        web.navigationDelegate = self
        web.uiDelegate = self
        web.underPageBackgroundColor = .clear
        let key = "drawsBackground"
        if web.responds(to: NSSelectorFromString("setDrawsBackground:")) || web.responds(to: NSSelectorFromString("_setDrawsBackground:")) {
            web.setValue(false, forKey: key)
        }
        root.addSubview(web)
        let surface = PetSurface(frame: root.bounds)
        surface.owner = self
        surface.autoresizingMask = [.width, .height]
        root.addSubview(surface)
        panel.alphaValue = 0.001
        panel.orderFrontRegardless()
        refresh(bar)
        loadStage()
    }

    // Finder can reopen the app if the status item is obscured by a small
    // menu bar. Restore direct control even after click-through or Hide.
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if loaded { restorePet() }
        else if errorMessage != nil {
            recoveries = 0
            startingUp = true
            loadStage()
        }
        return false
    }
    private func restorePet() {
        finishRoaming()
        panel.ignoresMouseEvents = false
        if let screen = NSScreen.main ?? display {
            panel.setFrame(Layout.perch(size, on: screen.visibleFrame), display: true)
        }
        panel.orderFrontRegardless()
    }
    func applicationDidChangeScreenParameters(_ notification: Notification) { reposition() }
    func applicationWillTerminate(_ notification: Notification) {
        cancelTimers()
        tapTask?.cancel()
        web?.stopLoading()
        if let statusItem { NSStatusBar.system.removeStatusItem(statusItem) }
    }

    private func loadStage() {
        guard let url = page else { failed("Missing Pet.html"); return }
        attempt += 1
        loaded = false
        errorMessage = nil
        web.loadFileURL(url, allowingReadAccessTo: url)
    }
    private func failed(_ reason: String) {
        errorMessage = reason
        loaded = false
        startingUp = false
        panel?.orderOut(nil)
        finishRoaming()
        statusItem?.button?.toolTip = "Pocket Pet · " + reason
    }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        // Only the signed local page may be navigated to. Inline data images are
        // ordinary resources and are not treated as navigations.
        let url = navigationAction.request.url
        let allow = navigationAction.targetFrame?.isMainFrame == true &&
            url?.isFileURL == true && url?.standardizedFileURL == page?.standardizedFileURL
        decisionHandler(allow ? .allow : .cancel)
    }
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(.deny)
    }
    func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) { checkReady(attempt, remaining: 120) }
    func webView(_ view: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { failed("Could not load the pet") }
    func webView(_ view: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { failed("Could not read the pet") }
    func webViewWebContentProcessDidTerminate(_ view: WKWebView) {
        recoveries += 1
        if recoveries <= 2 { loadStage() }
        else { failed("Renderer stopped") }
    }
    private func checkReady(_ id: Int, remaining: Int) {
        guard id == attempt else { return }
        web.evaluateJavaScript("!!window.pet && ['choose','action','walk'].every(k=>typeof window.pet[k]==='function')") { [weak self] result, _ in
            guard let self, id == self.attempt else { return }
            guard result as? Bool == true else {
                if remaining <= 0 { self.failed("Renderer unavailable"); return }
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.12) { [weak self] in
                    self?.checkReady(id, remaining: remaining - 1)
                }
                return
            }
            self.loaded = true
            self.send("choose(\(self.selected))")
            if self.sleeping { self.send("action('sleep')") }
            self.panel.alphaValue = 1
            if self.startingUp || self.shown { self.panel.orderFrontRegardless() }
            self.startingUp = false
            self.statusItem.button?.toolTip = "Pocket Pet · \(self.names[self.selected])"
            self.planStroll()
        }
    }
    private func send(_ script: String) {
        guard loaded else { return }
        web.evaluateJavaScript("void window.pet.\(script)", completionHandler: nil)
    }
    func look(x: CGFloat, y: CGFloat) {
        guard loaded, !sleeping, !panel.ignoresMouseEvents else { return }
        web.evaluateJavaScript("void window.pet.look?.(\(x),\(y))", completionHandler: nil)
    }

    // A single click waits for the system's double-click window so that a
    // double-click produces just one hop. A drag cancels any pending pat.
    func touched(twice: Bool) {
        tapTask?.cancel()
        if twice { performAction("hop"); return }
        let work = DispatchWorkItem { [weak self] in
            guard let self else { return }
            self.performAction(self.sleeping ? "wake" : "pat")
        }
        tapTask = work
        DispatchQueue.main.asyncAfter(deadline: .now() + NSEvent.doubleClickInterval, execute: work)
    }
    private func performAction(_ action: String) {
        if !shown { panel.orderFrontRegardless() }
        pauseForDrag()
        if action == "sleep" {
            finishRoaming()
            sleeping = true
            send("action('sleep')")
        } else {
            if sleeping {
                sleeping = false
                send("action('wake')")
            }
            if action != "wake" { send("action('\(action)')") }
            planStroll(after: selected == 0 && action == "treat" ? 4.8 : 1.65)
        }
    }

    // Repositioning never crosses monitors automatically. The user can drag
    // across a display boundary to choose a different screen.
    func reposition() {
        guard let panel, let display else { return }
        panel.setFrame(Layout.keepVisible(panel.frame, display.visibleFrame), display: true)
        planStroll()
    }
    private func adjust(_ value: CGFloat) {
        guard let display else { return }
        size = value
        panel.setFrame(Layout.resized(panel.frame, to: size, in: display.visibleFrame), display: true)
        planStroll()
    }
    private func cancelTimers() {
        nextStroll?.invalidate()
        motionTimer?.invalidate()
        nextStroll = nil
        motionTimer = nil
        stroll = nil
        if lastSpeed != 0 { send("walk(0)") }
        lastSpeed = 0
    }
    func pauseForDrag() {
        tapTask?.cancel()
        cancelTimers()
    }
    func finishRoaming() {
        pauseForDrag()
        roaming = false
        running = false
    }
    private func planStroll(after delay: Double = 0.3) {
        cancelTimers()
        guard roaming, !sleeping, loaded, shown else { return }
        nextStroll = Timer.scheduledTimer(timeInterval: delay, target: self,
                                         selector: #selector(startStroll), userInfo: nil, repeats: false)
    }
    @objc private func startStroll() {
        guard let display, roaming, !sleeping, loaded, shown else { return }
        let area = display.visibleFrame
        let w = panel.frame.width
        let dir: CGFloat = running ? (panel.frame.midX > area.midX ? -1 : 1) : (Bool.random() ? 1 : -1)
        let stride = running ? area.width : min(CGFloat.random(in: 0.8 ... 2.2) * w, area.width * 0.52)
        stroll = Stroll(from: panel.frame, in: area, distance: dir * stride, running: running)
        lastTick = ProcessInfo.processInfo.systemUptime
        motionTimer = Timer.scheduledTimer(timeInterval: 1.0 / (running ? 60 : 32), target: self,
                                          selector: #selector(step), userInfo: nil, repeats: true)
    }
    @objc private func step() {
        guard var current = stroll, let display, loaded, roaming, shown, !sleeping else {
            cancelTimers()
            return
        }
        let now = ProcessInfo.processInfo.systemUptime
        let frame = current.advance(now - lastTick)
        lastTick = now
        stroll = current
        let proposed = CGRect(origin: frame.point, size: panel.frame.size)
        panel.setFrameOrigin(Layout.keepVisible(proposed, display.visibleFrame).origin)
        if abs(frame.speed - lastSpeed) > 0.02 {
            send("walk(\(frame.speed))")
            lastSpeed = frame.speed
        }
        if frame.finished {
            planStroll(after: running ? 0.65 : Double.random(in: 2.8 ... 6.8))
        }
    }

    func showMenu(from view: NSView, event: NSEvent) {
        let menu = NSMenu()
        menu.delegate = self
        refresh(menu)
        NSMenu.popUpContextMenu(menu, with: event, for: view)
    }
    func menuNeedsUpdate(_ menu: NSMenu) { refresh(menu) }
    private func item(_ menu: NSMenu, _ title: String, _ command: String, _ icon: String? = nil, checked: Bool = false, enabled: Bool = true) -> NSMenuItem {
        let entry = NSMenuItem(title: title, action: #selector(chooseItem(_:)), keyEquivalent: "")
        entry.target = self
        entry.representedObject = command
        entry.isEnabled = enabled
        entry.state = checked ? .on : .off
        if let icon { entry.image = NSImage(systemSymbolName: icon, accessibilityDescription: nil) }
        menu.addItem(entry)
        return entry
    }
    private func group(_ menu: NSMenu, _ name: String, _ symbol: String) -> NSMenu {
        let entry = NSMenuItem(title: name, action: nil, keyEquivalent: "")
        entry.image = NSImage(systemSymbolName: symbol, accessibilityDescription: nil)
        let sub = NSMenu()
        sub.autoenablesItems = false
        entry.submenu = sub
        menu.addItem(entry)
        return sub
    }
    private func refresh(_ menu: NSMenu) {
        menu.autoenablesItems = false
        menu.removeAllItems()
        let mode = sleeping ? "Asleep" : running ? "Running" : roaming ? "Roaming" : "At rest"
        let label = errorMessage ?? (loaded ? names[selected] + "  ·  " + mode : "Getting ready…")
        _ = item(menu, label, "", enabled: false)
        menu.addItem(.separator())
        if loaded {
            let cast = group(menu, "Character", "person.2")
            for (i,name) in names.enumerated() {
                let choice = item(cast, name, "character:\(i)", checked: i == selected)
                choice.image = portraits[i]
            }
            let gestures = group(menu, "Play", "sparkles")
            for (key, label, icon) in actions {
                let actionTitle = (selected == 0 && key == "treat") ? "Give rice" : label
                _ = item(gestures, actionTitle, "action:" + key, icon)
            }
            _ = item(menu, sleeping ? "Wake up" : "Sleep", sleeping ? "action:wake" : "action:sleep", sleeping ? "sun.max" : "moon")
            menu.addItem(.separator())
            _ = item(menu, "Hold still", "still", "pause", checked: !roaming && !sleeping)
            _ = item(menu, "Roam", "roam", "figure.walk", checked: roaming && !running)
            _ = item(menu, "Run", "run", "figure.run", checked: running)
            let scale = group(menu, "Size", "arrow.up.left.and.arrow.down.right")
            for (label, width) in [("Tiny",124),("Small",172),("Medium",228),("Large",314),("Jumbo",424)] {
                _ = item(scale, label, "size:\(width)", checked: CGFloat(width) == size)
            }
            menu.addItem(.separator())
            _ = item(menu, "Click-through", "through", "cursorarrow", checked: panel.ignoresMouseEvents)
            _ = item(menu, "Return to corner", "reset", "arrow.down.right")
            _ = item(menu, shown ? "Hide pet" : "Show pet", "visibility", shown ? "eye.slash" : "eye")
        } else {
            _ = item(menu, "Reload pet", "reload", "arrow.clockwise")
        }
        menu.addItem(.separator())
        _ = item(menu, "Quit Pocket Pet", "quit", "power")
    }

    @objc private func chooseItem(_ sender: NSMenuItem) {
        guard let command = sender.representedObject as? String else { return }
        let parts = command.split(separator: ":", maxSplits: 1)
        let detail = parts.count == 2 ? String(parts[1]) : ""
        tapTask?.cancel()
        switch parts.first {
        case "character":
            guard let i = Int(detail), names.indices.contains(i) else { return }
            selected = i
            statusItem.button?.toolTip = "Pocket Pet · " + names[selected]
            send("choose(\(i))")
            performAction("wave")
        case "action": performAction(detail)
        case "size":
            if let w = Int(detail) { adjust(CGFloat(w)) }
        case "roam", "run", "still":
            performAction("wake")
            roaming = command != "still"
            running = command == "run"
            planStroll(after: 0.09)
        case "through":
            look(x: 0, y: 0)
            panel.ignoresMouseEvents.toggle()
        case "reset": restorePet()
        case "visibility":
            if shown { cancelTimers(); panel.orderOut(nil) }
            else { panel.orderFrontRegardless(); planStroll() }
        case "reload":
            recoveries = 0
            startingUp = true
            loadStage()
        case "quit": NSApp.terminate(nil)
        default: break
        }
    }
}
