// SPDX-License-Identifier: MIT
import WebKit

/// Serves the `game` folder inside the app as riffline://game/, so the page runs
/// without a network and keeps one fixed address for its saved songs.
final class BundleFiles: NSObject, WKURLSchemeHandler {
    static let scheme = "riffline"
    static let host = "game"
    static let home = URL(string: "riffline://game/index.html")!

    // scripts/ios.test.cjs checks that every file type in `game` is listed here.
    private static let types = [
        "html": "text/html; charset=utf-8",
        "js": "text/javascript; charset=utf-8",
        "css": "text/css; charset=utf-8",
        "txt": "text/plain; charset=utf-8",
        "webmanifest": "application/manifest+json",
        "png": "image/png",
        "svg": "image/svg+xml",
        "wav": "audio/wav",
    ]
    private let root = Bundle.main.bundleURL.appendingPathComponent("game", isDirectory: true).standardizedFileURL

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else {
            task.didFailWithError(URLError(.badURL))
            return
        }
        let file = root.appendingPathComponent(url.path).standardizedFileURL
        guard url.host == Self.host, file.path.hasPrefix(root.path + "/"),
              let type = Self.types[file.pathExtension.lowercased()],
              let data = try? Data(contentsOf: file, options: .mappedIfSafe)
        else {
            reply(to: task, url: url, status: 404, headers: ["Content-Length": "0"], body: Data())
            return
        }
        var headers = ["Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "no-cache"]
        if let range = Self.range(task.request.value(forHTTPHeaderField: "Range"), size: data.count) {
            headers["Content-Range"] = "bytes \(range.lowerBound)-\(range.upperBound - 1)/\(data.count)"
            headers["Content-Length"] = String(range.count)
            reply(to: task, url: url, status: 206, headers: headers, body: data.subdata(in: range))
        } else {
            headers["Content-Length"] = String(data.count)
            reply(to: task, url: url, status: 200, headers: headers, body: data)
        }
    }

    // Every answer is complete before `start` returns, so there is nothing to stop.
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}

    private func reply(to task: WKURLSchemeTask, url: URL, status: Int, headers: [String: String], body: Data) {
        guard let response = HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: headers) else {
            task.didFailWithError(URLError(.badServerResponse))
            return
        }
        task.didReceive(response)
        task.didReceive(body)
        task.didFinish()
    }

    /// "bytes=100-199" or "bytes=100-". Anything else gets the whole file.
    private static func range(_ header: String?, size: Int) -> Range<Int>? {
        guard let header, header.hasPrefix("bytes="), !header.contains(",") else { return nil }
        let ends = header.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false)
        guard ends.count == 2, let first = Int(ends[0]), first >= 0, first < size else { return nil }
        let last = min(Int(ends[1]) ?? size - 1, size - 1)
        return first <= last ? first..<(last + 1) : nil
    }
}
