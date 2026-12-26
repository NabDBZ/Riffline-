// SPDX-License-Identifier: MIT
import UIKit
import WebKit

/// The game's page, full screen. The page knows it runs in the app because the
/// `rifflineHost` message handler exists (game/platform.js).
final class GameController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
    private var page: GameView!
    private var video: VideoPlayer?
    private var loaded = false
    private var waiting: String?

    override var prefersStatusBarHidden: Bool { true }
    // A finger sliding off a fret must not open the Home screen: iOS asks for a
    // second swipe. Hiding the home bar as well would turn that off again.
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    override func viewDidLoad() {
        super.viewDidLoad()
        let color = UIColor(named: "Launch") ?? .black
        view.backgroundColor = color

        let settings = WKWebViewConfiguration()
        settings.setURLSchemeHandler(BundleFiles(), forURLScheme: BundleFiles.scheme)
        settings.allowsInlineMediaPlayback = true
        settings.mediaTypesRequiringUserActionForPlayback = []
        settings.userContentController.add(self, name: "rifflineHost")

        page = GameView(frame: view.bounds, configuration: settings)
        page.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        page.navigationDelegate = self
        page.uiDelegate = self
        page.isOpaque = false
        page.backgroundColor = color
        page.scrollView.backgroundColor = color
        page.scrollView.bounces = false
        page.scrollView.contentInsetAdjustmentBehavior = .never
        #if DEBUG
        page.isInspectable = true
        #endif
        view.addSubview(page)
        page.load(URLRequest(url: BundleFiles.home))
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        page.becomeFirstResponder() // an attached keyboard plays at once
    }

    // MARK: Links

    /// riffline://open/#notes=… or #tube=…, the links the game itself makes.
    func receive(_ url: URL) {
        guard let code = url.fragment, code.count < 60_100,
              code.range(of: "^(tube|notes)=[A-Za-z0-9_-]+$", options: .regularExpression) != nil
        else { return }
        if loaded { open(code) } else { waiting = code }
    }

    private func open(_ code: String) {
        page.callAsyncJavaScript("location.hash=code", arguments: ["code": code], in: nil, in: .page, completionHandler: nil)
    }

    // MARK: Messages from the page

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.securityOrigin.protocol == BundleFiles.scheme,
              let body = message.body as? [String: Any]
        else { return }
        switch body["op"] as? String {
        case "share":
            if let text = body["value"] as? String { share(text) }
        case "tube":
            if let what = body["what"] as? String { tube(what, body["value"]) }
        default:
            break
        }
    }

    private func share(_ text: String) {
        guard presentedViewController == nil else { return }
        let sheet = UIActivityViewController(activityItems: [text], applicationActivities: nil)
        // On iPad the sheet needs a place to point at.
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        sheet.popoverPresentationController?.permittedArrowDirections = []
        present(sheet, animated: true)
    }

    private func tube(_ what: String, _ value: Any?) {
        let number = (value as? NSNumber)?.doubleValue ?? 0
        switch what {
        case "open":
            closeVideo()
            guard let id = value as? String else { return }
            video = VideoPlayer(id: id) { [weak self] message in
                self?.page.callAsyncJavaScript("window.hostTube?.(message)", arguments: ["message": message], in: nil, in: .page, completionHandler: nil)
            }
            if let video { view.addSubview(video.view) }
        case "place":
            guard let box = value as? [NSNumber], box.count == 4 else { return }
            let side = box.map { CGFloat($0.doubleValue) }
            video?.view.frame = CGRect(x: side[0], y: side[1], width: side[2], height: side[3])
        case "play": video?.play()
        case "pause": video?.pause()
        case "seek": video?.seek(to: number)
        case "volume": video?.volume(number)
        case "close": closeVideo()
        default: break
        }
    }

    private func closeVideo() {
        video?.close()
        video = nil
    }

    // MARK: Navigation

    // The page itself never leaves the app. Outside links open in the browser.
    // Without @MainActor here, current SDKs no longer see this as the delegate's method.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { return decisionHandler(.cancel) }
        if url.scheme == BundleFiles.scheme, url.host == BundleFiles.host { return decisionHandler(.allow) }
        decisionHandler(.cancel)
        if url.scheme == "https", action.navigationType == .linkActivated { UIApplication.shared.open(url) }
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url, url.scheme == "https" { UIApplication.shared.open(url) }
        return nil
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        loaded = true
        page.becomeFirstResponder()
        if let code = waiting {
            waiting = nil
            open(code)
        }
        #if DEBUG
        if ProcessInfo.processInfo.arguments.contains("--smoke") { Smoke.run(in: page) }
        #endif
    }

    // iOS may end the page's process in the background to free memory.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        loaded = false
        closeVideo()
        page.load(URLRequest(url: BundleFiles.home))
    }
}

/// Three fingers on the frets must not bring up the text editing menu.
final class GameView: WKWebView {
    override var editingInteractionConfiguration: UIEditingInteractionConfiguration { .none }
}
