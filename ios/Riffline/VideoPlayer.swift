// SPDX-License-Identifier: MIT
import UIKit
import WebKit

/// YouTube's own player, in a second web view placed over the empty box the game
/// leaves for it. YouTube asks an app to identify itself with an https address
/// made from its bundle ID, which the game's own page cannot do. Nothing is
/// drawn over the video, and its sound is never read or saved.
final class VideoPlayer: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
    let view: WKWebView
    private let id: String
    private let report: ([String: Any]) -> Void

    init?(id: String, report: @escaping ([String: Any]) -> Void) {
        guard id.range(of: "^[A-Za-z0-9_-]{11}$", options: .regularExpression) != nil,
              let bundle = Bundle.main.bundleIdentifier?.lowercased(),
              let origin = URL(string: "https://" + bundle)
        else { return nil }
        let settings = WKWebViewConfiguration()
        settings.allowsInlineMediaPlayback = true
        settings.mediaTypesRequiringUserActionForPlayback = []
        view = WKWebView(frame: .zero, configuration: settings)
        self.id = id
        self.report = report
        super.init()
        view.configuration.userContentController.add(self, name: "video")
        view.navigationDelegate = self
        view.uiDelegate = self
        view.isOpaque = false
        view.backgroundColor = .black
        view.scrollView.isScrollEnabled = false
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.loadHTMLString(Self.page(id: id, origin: origin.absoluteString), baseURL: origin)
    }

    func close() {
        view.configuration.userContentController.removeAllScriptMessageHandlers()
        view.stopLoading()
        view.loadHTMLString("", baseURL: nil)
        view.removeFromSuperview()
    }

    func play() { run("player.playVideo()") }
    func pause() { run("player.pauseVideo()") }
    func seek(to seconds: Double) { run("player.seekTo(value,true)", max(0, seconds)) }
    func volume(_ percent: Double) { run("player.setVolume(value)", min(100, max(0, percent))) }

    private func run(_ script: String, _ value: Double = 0) {
        view.callAsyncJavaScript("if(ready){" + script + "}", arguments: ["value": value], in: nil, in: .page, completionHandler: nil)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, var body = message.body as? [String: Any] else { return }
        body["id"] = id
        report(body)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        report(["id": id, "kind": "error", "code": 0])
    }

    // "Watch on YouTube" and the video's own links open outside the game.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url, url.scheme == "https" { UIApplication.shared.open(url) }
        return nil
    }

    private static func page(id: String, origin: String) -> String {
        """
        <!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin">
        <style>html,body,#player{margin:0;width:100%;height:100%;background:#000;overflow:hidden}</style></head><body><div id="player"></div><script>
        let player=null,ready=false
        const say=m=>webkit.messageHandlers.video.postMessage(m)
        const time=()=>say({kind:'time',at:player.getCurrentTime()||0,now:Date.now(),moving:player.getPlayerState()===1,length:player.getDuration()||0,title:(player.getVideoData&&player.getVideoData()||{}).title||''})
        function onYouTubeIframeAPIReady(){
         player=new YT.Player('player',{videoId:'\(id)',width:'100%',height:'100%',playerVars:{playsinline:1,rel:0,origin:'\(origin)'},events:{
          onReady(){ready=true;time();say({kind:'ready'});setInterval(time,250)},
          onStateChange(e){time();say({kind:'state',code:e.data})},
          onError(e){say({kind:'error',code:e.data})}}})
        }
        </script><script src="https://www.youtube.com/iframe_api" onerror="say({kind:'error',code:0})"></script></body></html>
        """
    }
}
