// iOS simulator renderer for the widget views: the same SwiftUI code as ChatMateWidget, drawn with iOS fonts in a
// simulator (render.swift draws it on a Mac). A development tool only: not in any Xcode target; the built binary
// (simrender) is ignored by git. Run from frontend/ios/App:
//   xcrun --sdk iphonesimulator swiftc -parse-as-library -target arm64-apple-ios17.0-simulator \
//     ChatMateWidget/WidgetItem.swift ChatMateWidget/WidgetViews.swift ChatMateWidget/SpeakIntent.swift WidgetSnapshots/simrender/main.swift \
//     -o WidgetSnapshots/simrender/simrender
//   xcrun simctl spawn "P51 17Pro" "$PWD/WidgetSnapshots/simrender/simrender" "$PWD/ChatMateWidget/widget-data.json" <output folder> 17pro
//   xcrun simctl spawn "P51 SE" "$PWD/WidgetSnapshots/simrender/simrender" "$PWD/ChatMateWidget/widget-data.json" <output folder> se
// (The simulator must be booted; the output folder is on the Mac's disk.)
// Writes and prints:
//   1. Dynamic Type: the iOS scale (UIFont.preferredFont) against the HIG table the Mac renders use;
//   2. U+2060 and U+2011 draw like nothing / like "-" (same pixels);
//   3. linebreak/: each pattern's `when` with and without the joiners at a narrow width;
//   4. lock-rect-all-<device>/ and lock-example-all-<device>/: every item in the two rectangular kinds, with the
//      chosen layout and cut lines counted (iOS fonts, default text size);
//   5. widget samples at three text sizes;
//   6. lockscreen-<device>-<look>.png: a lock screen mock-up, the clock with the two rectangular kinds side by side
//      under it (light wallpaper, dark wallpaper, and a vibrant approximation);
//   7. sequence-<device>.png and a printed table: the pair at consecutive 20-minute slots and after 1–3 presses of
//      "換一則", each kind computing its item on its own (WidgetSchedule.lockItem), to show they stay in step.
// AccessoryWidgetBackground draws nothing outside a widget, so 6 and 7 put a translucent stand-in plate under the
// rectangles; the real look (and the system's vibrancy) is checked on a device (docs/plans/build-7-checklist.md).
import SwiftUI
import UIKit
import AppIntents
import WidgetKit

/// Stand-in for ChatMateWidget.swift's NextItemIntent (WidgetViews.swift's buttons refer to it). That file holds the
/// widget configuration and @main, which an executable cannot include; the button is never pressed here.
@available(iOS 17.0, *)
struct NextItemIntent: AppIntent {
    static let title: LocalizedStringResource = "換一則"
    static let isDiscoverable = false
    func perform() async throws -> some IntentResult { .result() }
}

/// (The speaker button's SpeakTextIntent is not a stand-in: ChatMateWidget/SpeakIntent.swift is compiled in as it is, since it needs nothing from the widget.)

/// Stand-ins for ChatMateWidget.swift's RevealQuizIntent and NextQuizIntent (the quiz buttons in WidgetViews.swift refer to them); never pressed here.
@available(iOS 17.0, *)
struct RevealQuizIntent: AppIntent {
    static let title: LocalizedStringResource = "看答案"
    static let isDiscoverable = false
    @Parameter(title: "位置") var position: Int
    @Parameter(title: "題目") var itemId: String
    init() {}
    init(slot: QuizSlot) {
        self.position = slot.position
        self.itemId = slot.itemId
    }
    func perform() async throws -> some IntentResult { .result() }
}

@available(iOS 17.0, *)
struct NextQuizIntent: AppIntent {
    static let title: LocalizedStringResource = "下一題"
    static let isDiscoverable = false
    func perform() async throws -> some IntentResult { .result() }
}

struct Sizes { let screenWidth: CGFloat; let rectangular, small, medium: CGSize }
let sizes: [String: Sizes] = [
    "17pro": Sizes(screenWidth: 402, rectangular: CGSize(width: 172, height: 76), small: CGSize(width: 170, height: 170),
                   medium: CGSize(width: 364, height: 170)),
    "se": Sizes(screenWidth: 375, rectangular: CGSize(width: 153, height: 69), small: CGSize(width: 148, height: 148),
                medium: CGSize(width: 321, height: 148)),
]
let typeSizes: [(DynamicTypeSize, String)] = [(.large, "large"), (.xxxLarge, "xxxLarge"), (.accessibility3, "accessibility3")]
let sampleIds = ["word:beginner:borrow", "word:intermediate:approximately", "word:intermediate:instead-of", "pattern:beginner:need-to",
                 "pattern:beginner:like-to", "pattern:intermediate:how-about-ing", "pattern:intermediate:not-saying",
                 "pattern:intermediate:main-concern"]

enum MockStyle {
    static let lightWallpaper = Color(red: 0.93, green: 0.90, blue: 0.84)
    static let darkWallpaper = Color(white: 0.12)
    static let vibrantWallpaper = LinearGradient(colors: [Color(red: 0.55, green: 0.65, blue: 0.80), Color(red: 0.85, green: 0.75, blue: 0.65)],
                                                 startPoint: .top, endPoint: .bottom)
    /// Stand-in for AccessoryWidgetBackground (WidgetViews.swift's Mac stand-in uses the same opacity).
    static let plate = Color.black.opacity(WidgetLayout.macAccessoryBackdropOpacity)
    static let widgetSpacing: CGFloat = 12
}

@MainActor
func png<V: View>(_ view: V, to url: URL) {
    let r = ImageRenderer(content: view)
    r.scale = 3
    guard let image = r.uiImage, let data = image.pngData() else { print("FAILED \(url.lastPathComponent)"); return }
    try? data.write(to: url)
}

@MainActor
func pixelData<V: View>(_ view: V) -> Data? {
    let r = ImageRenderer(content: view)
    r.scale = 3
    return r.cgImage?.dataProvider?.data as Data?
}

@MainActor
func ideal<V: View>(_ v: V, width: CGFloat) -> CGFloat {
    UIHostingController(rootView: v.environment(\.dynamicTypeSize, .large))
        .sizeThatFits(in: CGSize(width: width, height: .greatestFiniteMagnitude)).height
}

@MainActor
func isCut(_ text: String, _ size: WidgetTextSize, lines: Int, chinese: Bool, minScale: CGFloat, width: CGFloat) -> Bool {
    guard lines > 0 else { return false }
    let pts = size.points(.large) * WidgetLayout.minimumScale(minScale, at: size.points(.large))
    func h(_ limit: Int?) -> CGFloat {
        ideal(Text(verbatim: text).font(.system(size: pts, weight: size.weight)).lineLimit(limit).chineseTypesetting(chinese), width: width)
    }
    return h(nil) > h(lines) + 0.5
}

struct Framed: View {
    let item: WidgetItem
    let size: WidgetSize
    let frame: CGSize
    let scheme: ColorScheme
    let typeSize: DynamicTypeSize
    var explanation: WidgetExplanation = .chinese
    var body: some View {
        let system = size == .small || size == .medium
        WidgetContentView(item: item, size: size, explanation: explanation)
            .padding(system ? WidgetLayout.systemPadding : 0)   // iOS 17+: the system adds the margin
            .frame(width: frame.width, height: frame.height)
            .background(system ? Color(uiColor: .systemBackground) : MockStyle.plate)
            .clipShape(RoundedRectangle(cornerRadius: system ? 22 : WidgetLayout.accessoryCornerRadius, style: .continuous))
            .padding(12)
            .background(scheme == .dark || !system ? Color(white: 0.2) : Color(white: 0.85))
            .environment(\.colorScheme, system ? scheme : .dark)
            .environment(\.dynamicTypeSize, typeSize)
    }
}

/// The two rectangular kinds side by side, each with the stand-in plate.
struct Pair: View {
    let left: WidgetItem
    let right: WidgetItem
    let size: CGSize
    var explanation: WidgetExplanation = .chinese
    var body: some View {
        HStack(spacing: MockStyle.widgetSpacing) {
            WidgetContentView(item: left, size: .rectangular, explanation: explanation).frame(width: size.width, height: size.height)
                .background(MockStyle.plate, in: RoundedRectangle(cornerRadius: WidgetLayout.accessoryCornerRadius, style: .continuous))
            WidgetContentView(item: right, size: .example, explanation: explanation).frame(width: size.width, height: size.height)
                .background(MockStyle.plate, in: RoundedRectangle(cornerRadius: WidgetLayout.accessoryCornerRadius, style: .continuous))
        }
    }
}

enum Look: String, CaseIterable { case lightWallpaper = "light-wallpaper", darkWallpaper = "dark-wallpaper", vibrant }

/// Lock screen mock-up: date, clock, the pair under it.
struct LockScreenMock: View {
    let left: WidgetItem
    let right: WidgetItem
    let sizes: Sizes
    let look: Look
    let time: String
    var explanation: WidgetExplanation = .chinese
    var body: some View {
        VStack(spacing: 6) {
            Text(verbatim: "12月25日 星期四").font(.system(size: 20, weight: .semibold))
            Text(verbatim: time).font(.system(size: 92, weight: .bold, design: .rounded))
            Pair(left: left, right: right, size: sizes.rectangular, explanation: explanation)
                .grayscale(look == .vibrant ? 1 : 0)
                .environment(\.widgetRenderingMode, look == .vibrant ? .vibrant : .fullColor)
        }
        .foregroundStyle(.white)
        .environment(\.colorScheme, .dark)
        .padding(.top, 60).padding(.bottom, 40)
        .frame(width: sizes.screenWidth)
        .background {
            switch look {
            case .lightWallpaper: MockStyle.lightWallpaper
            case .darkWallpaper: MockStyle.darkWallpaper
            case .vibrant: MockStyle.vibrantWallpaper
            }
        }
    }
}

@main
struct SimRender {
    @MainActor static func main() {
        let a = CommandLine.arguments
        guard a.count >= 4, let s = sizes[a[3]] else {
            print("usage: simrender <widget-data.json> <output folder> <17pro|se>")
            exit(2)
        }
        let data = WidgetContent.load(from: URL(fileURLWithPath: a[1]))
        let out = URL(fileURLWithPath: a[2], isDirectory: true)
        try? FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)
        let device = a[3]
        let all = data.words.map(WidgetItem.word) + data.patterns.map(WidgetItem.pattern)
        print("data: \(data.words.count) words, \(data.patterns.count) patterns")

        // 1. Dynamic Type: preferredFont scale vs the HIG table WidgetViews uses on macOS
        var mismatches = 0
        for style in [Font.TextStyle.headline, .subheadline, .footnote, .caption] {
            for ts in DynamicTypeScale.sizes {
                let base = DynamicTypeScale.table[style]![DynamicTypeScale.largeIndex]
                let ios = DynamicTypeScale.points(base, style, ts), mac = DynamicTypeScale.tablePoints(base, style, ts)
                if abs(ios - mac) > 0.01 { mismatches += 1; print("scale mismatch \(style) \(ts): iOS \(ios) table \(mac)") }
            }
        }
        print("preferredFont-based scale vs HIG table: \(mismatches) mismatches")

        // 2. U+2060 draws nothing and U+2011 draws like "-": same pixels on one wide line
        func line(_ x: String) -> some View {
            Text(verbatim: x).font(.system(size: 15)).fixedSize().padding(4).background(Color.white).environment(\.colorScheme, .light)
        }
        for t in ["我認為不……", "你的……過得怎麼樣？", "（比 I want 禮貌）", "我得……／我必須……"] {
            let joined = Array(t).map(String.init).joined(separator: "\u{2060}")
            print("U+2060 invisible \"\(t)\": \(pixelData(line(t)) == pixelData(line(joined)) ? "same pixels" : "DIFFERENT")")
        }
        for t in ["V-ing", "follow-up"] {
            let nb = t.replacingOccurrences(of: "-", with: "\u{2011}")
            print("U+2011 like \"-\" in \"\(t)\": \(pixelData(line(t)) == pixelData(line(nb)) ? "same pixels" : "DIFFERENT")")
        }

        // 3. Line breaks with / without joiners at a narrow width
        let breakDir = out.appendingPathComponent("linebreak", isDirectory: true)
        try? FileManager.default.createDirectory(at: breakDir, withIntermediateDirectories: true)
        for case .pattern(let p) in all {
            let plain = p.when.replacingOccurrences(of: "\u{2060}", with: "").replacingOccurrences(of: "\u{00A0}", with: " ")
                .replacingOccurrences(of: "\u{2011}", with: "-")
            let view = HStack(alignment: .top, spacing: 12) {
                VStack(alignment: .leading) { Text("joined").font(.caption2.bold()); Text(verbatim: p.when).font(.system(size: 13)) }.frame(width: 116, alignment: .leading)
                VStack(alignment: .leading) { Text("plain").font(.caption2.bold()); Text(verbatim: plain).font(.system(size: 13)) }.frame(width: 116, alignment: .leading)
            }.padding(8).background(Color.white).environment(\.colorScheme, .light).environment(\.locale, Locale(identifier: "zh-Hant-TW"))
            png(view, to: breakDir.appendingPathComponent(p.id.replacingOccurrences(of: ":", with: "_") + ".png"))
        }

        // 4. Every item in both rectangular kinds, iOS fonts: chosen layout and whether a line is cut
        let rw = s.rectangular.width - WidgetLayout.accessoryInsetH * 2, rh = s.rectangular.height - WidgetLayout.accessoryInsetV * 2
        var perLayout: [String: Int] = [:], cut: [String] = []
        var examplePerLayout: [String: Int] = [:], exampleCut: [String] = []
        let rectDir = out.appendingPathComponent("lock-rect-all-\(device)", isDirectory: true)
        let exampleDir = out.appendingPathComponent("lock-example-all-\(device)", isDirectory: true)
        for dir in [rectDir, exampleDir] { try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true) }
        for (n, item) in all.enumerated() {
            let name = String(format: "%03d-", n + 1) + item.id.replacingOccurrences(of: ":", with: "_") + ".png"
            let cands = RectangularLayout.candidates(for: item)
            let l = cands[cands.firstIndex { ideal(RectangularBody(item: item, layout: $0), width: rw) <= rh + 0.5 } ?? cands.count - 1]
            let minScale = WidgetLayout.accessoryMinScale
            var c = isCut(l.short ? item.lockTitle : item.title, .accessoryTitle, lines: l.titleLines, chinese: false, minScale: minScale, width: rw)
            c = c || isCut(l.short ? item.lockMeaning : item.meaning, .accessory, lines: l.meaningLines, chinese: true, minScale: minScale, width: rw)
            perLayout[l.label, default: 0] += 1
            if c { cut.append(item.id + (item.onLockScreen ? "" : " (excluded)")) }
            png(Framed(item: item, size: .rectangular, frame: s.rectangular, scheme: .dark, typeSize: .large), to: rectDir.appendingPathComponent(name))

            let ecands = ExampleLayout.candidates
            let e = ecands[ecands.firstIndex { ideal(ExampleBody(item: item, layout: $0), width: rw) <= rh + 0.5 } ?? ecands.count - 1]
            let ec = isCut(item.lockExample.en, .exampleEn(e.english), lines: e.englishLines, chinese: false, minScale: 1, width: rw)
                || isCut(item.lockExample.zh, .exampleZh(e.chinese), lines: e.chineseLines, chinese: true, minScale: 1, width: rw)
            examplePerLayout[e.label, default: 0] += 1
            if ec { exampleCut.append(item.id + (item.onLockScreen ? "" : " (excluded)")) }
            png(Framed(item: item, size: .example, frame: s.rectangular, scheme: .dark, typeSize: .large), to: exampleDir.appendingPathComponent(name))
        }
        print("rect \(device) (iOS fonts): " + perLayout.sorted { $0.key < $1.key }.map { "\($0.key) \($0.value)" }.joined(separator: ", "))
        print("rect \(device) cut: \(cut.count) \(cut)")
        print("example \(device) (iOS fonts): " + examplePerLayout.sorted { $0.key < $1.key }.map { "\($0.key) \($0.value)" }.joined(separator: ", "))
        print("example \(device) cut: \(exampleCut.count) \(exampleCut)")
        let poolCut = (cut + exampleCut).filter { !$0.hasSuffix("(excluded)") }
        print("lock screen pool items cut (iOS fonts): \(poolCut.count)" + (poolCut.isEmpty ? "" : " \(poolCut)"))

        // 5. Widget samples
        for id in sampleIds {
            guard let item = all.first(where: { $0.id == id }) else { print("missing \(id)"); continue }
            for (ts, tsName) in typeSizes {
                let schemes: [ColorScheme] = ts == .large ? [.light, .dark] : [.light]
                for scheme in schemes {
                    for (size, frame) in [(WidgetSize.rectangular, s.rectangular), (.example, s.rectangular), (.small, s.small), (.medium, s.medium)] {
                        if (size == .rectangular || size == .example) && scheme == .light && ts == .large { continue }
                        let name = "\(device)-\(tsName)-\(scheme == .dark ? "dark" : "light")-\(size)-\(id.replacingOccurrences(of: ":", with: "_")).png"
                        png(Framed(item: item, size: size, frame: frame, scheme: scheme, typeSize: ts), to: out.appendingPathComponent(name))
                    }
                }
            }
        }

        // 5b. The same samples with the English explanation (home screen sizes and the word / pattern widget)
        for id in sampleIds {
            guard let item = all.first(where: { $0.id == id }) else { continue }
            for (ts, tsName) in typeSizes {
                let schemes: [ColorScheme] = ts == .large ? [.light, .dark] : [.light]
                for scheme in schemes {
                    for (size, frame) in [(WidgetSize.rectangular, s.rectangular), (.small, s.small), (.medium, s.medium)] {
                        if size == .rectangular && scheme == .light && ts == .large { continue }
                        let name = "\(device)-\(tsName)-\(scheme == .dark ? "dark" : "light")-\(size)-en-\(id.replacingOccurrences(of: ":", with: "_")).png"
                        png(Framed(item: item, size: size, frame: frame, scheme: scheme, typeSize: ts, explanation: .english),
                            to: out.appendingPathComponent(name))
                    }
                }
            }
        }

        // 6. Lock screen mock-ups: each kind computes its own item (same function, same pool, same time and offset)
        let zone = TimeZone(identifier: "Asia/Taipei")!
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = zone
        let nine = calendar.date(from: DateComponents(year: 2026, month: 12, day: 25, hour: 9, minute: 41))!
        func pairAt(_ date: Date, offset: Int) -> (left: WidgetItem, right: WidgetItem, inline: WidgetItem) {
            let leftPool = WidgetSchedule.pool(isLockScreen: true, data: data)    // ChatMateWidget, accessoryRectangular
            let rightPool = WidgetSchedule.pool(isLockScreen: true, data: data)   // ChatMateExampleWidget
            let inlinePool = WidgetSchedule.pool(isLockScreen: true, data: data)  // ChatMateWidget, accessoryInline
            return (WidgetSchedule.lockItem(at: date, offset: offset, pool: leftPool, timeZone: zone),
                    WidgetSchedule.lockItem(at: date, offset: offset, pool: rightPool, timeZone: zone),
                    WidgetSchedule.lockItem(at: date, offset: offset, pool: inlinePool, timeZone: zone))
        }
        let now = pairAt(nine, offset: 0)
        for look in Look.allCases {
            png(LockScreenMock(left: now.left, right: now.right, sizes: s, look: look, time: "9:41"),
                to: out.appendingPathComponent("lockscreen-\(device)-\(look.rawValue).png"))
        }
        print("lockscreen-\(device)-*.png: \(now.left.id) | \(now.right.id)")

        // 7. Sequence: four slots in a row, then 1–3 presses at the last one
        let formatter = DateFormatter()
        formatter.timeZone = zone
        formatter.dateFormat = "HH:mm"
        let slotStart = WidgetSchedule.slotStart(WidgetSchedule.slot(at: nine, timeZone: zone), timeZone: zone)
        var steps: [(label: String, date: Date, offset: Int)] = (0..<4).map {
            let d = slotStart.addingTimeInterval(Double($0) * WidgetSchedule.interval + 60)
            return ("\(formatter.string(from: d)) offset 0", d, 0)
        }
        let last = steps[steps.count - 1].date
        steps += (1...3).map { ("\(formatter.string(from: last)) 按換一則 \($0) 次（offset \($0)）", last, $0) }
        var allSame = true
        var rows: [(label: String, left: WidgetItem, right: WidgetItem)] = []
        print("time\toffset\tChatMateWidget\tChatMateExampleWidget\tinline\tsame")
        for step in steps {
            let p = pairAt(step.date, offset: step.offset)
            let same = p.left == p.right && p.left == p.inline
            allSame = allSame && same
            rows.append((step.label, p.left, p.right))
            print("\(formatter.string(from: step.date))\t\(step.offset)\t\(p.left.id)\t\(p.right.id)\t\(p.inline.id)\t\(same ? "same" : "DIFFERENT")")
        }
        let sequence = VStack(alignment: .leading, spacing: 10) {
            ForEach(Array(rows.enumerated()), id: \.offset) { _, row in
                VStack(alignment: .leading, spacing: 4) {
                    Text(verbatim: row.label).font(.system(size: 13, weight: .semibold))
                    Pair(left: row.left, right: row.right, size: s.rectangular)
                }
            }
        }
        .foregroundStyle(.white)
        .environment(\.colorScheme, .dark)
        .padding(16)
        .background(MockStyle.darkWallpaper)
        png(sequence, to: out.appendingPathComponent("sequence-\(device).png"))
        print("sequence-\(device).png: \(rows.count) steps, both kinds \(allSame ? "the same item at every step" : "DIFFER at some step")")
        // 8. Settings ("編輯小工具"): the lock screen pair with Chinese hidden (iOS fonts: layout and cut lines of every
        // item), and the pair under each "內容" with Chinese shown and hidden
        var offPerLayout: [String: Int] = [:], offCut: [String] = [], offExampleCut: [String] = []
        let offRectDir = out.appendingPathComponent("lock-rect-all-\(device)-zhoff", isDirectory: true)
        let offExampleDir = out.appendingPathComponent("lock-example-all-\(device)-zhoff", isDirectory: true)
        for dir in [offRectDir, offExampleDir] { try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true) }
        for (n, item) in all.enumerated() {
            let name = String(format: "%03d-", n + 1) + item.id.replacingOccurrences(of: ":", with: "_") + ".png"
            let cands = RectangularLayout.candidates(for: item, explanation: .hidden)
            let l = cands[cands.firstIndex { ideal(RectangularBody(item: item, layout: $0, explanation: .hidden), width: rw) <= rh + 0.5 } ?? cands.count - 1]
            offPerLayout[l.label, default: 0] += 1
            if isCut(l.short ? item.lockTitle : item.title, .accessoryTitle, lines: l.titleLines, chinese: false,
                     minScale: WidgetLayout.accessoryMinScale, width: rw) { offCut.append(item.id + (item.onLockScreen ? "" : " (excluded)")) }
            png(Framed(item: item, size: .rectangular, frame: s.rectangular, scheme: .dark, typeSize: .large, explanation: .hidden),
                to: offRectDir.appendingPathComponent(name))
            let ecands = ExampleLayout.candidates(explanation: .hidden)
            let e = ecands[ecands.firstIndex { ideal(ExampleBody(item: item, layout: $0, explanation: .hidden), width: rw) <= rh + 0.5 } ?? ecands.count - 1]
            if isCut(item.lockExample.en, .exampleEn(e.english), lines: e.englishLines, chinese: false, minScale: 1, width: rw) {
                offExampleCut.append(item.id + (item.onLockScreen ? "" : " (excluded)"))
            }
            png(Framed(item: item, size: .example, frame: s.rectangular, scheme: .dark, typeSize: .large, explanation: .hidden),
                to: offExampleDir.appendingPathComponent(name))
        }
        print("rect \(device) zhoff (iOS fonts): " + offPerLayout.sorted { $0.key < $1.key }.map { "\($0.key) \($0.value)" }.joined(separator: ", "))
        print("rect \(device) zhoff cut: \(offCut.count) \(offCut)")
        print("example \(device) zhoff cut: \(offExampleCut.count) \(offExampleCut)")
        // 9. The English explanation ("解釋" 英文): the word / pattern widget on the lock screen (iOS fonts: layout and cut lines of every
        // item); the lock screen mock-ups below also have it
        var enPerLayout: [String: Int] = [:], enCut: [String] = []
        let enRectDir = out.appendingPathComponent("lock-rect-all-\(device)-en", isDirectory: true)
        try? FileManager.default.createDirectory(at: enRectDir, withIntermediateDirectories: true)
        for (n, item) in all.enumerated() {
            let name = String(format: "%03d-", n + 1) + item.id.replacingOccurrences(of: ":", with: "_") + ".png"
            let cands = RectangularLayout.candidates(for: item, explanation: .english)
            let l = cands[cands.firstIndex { ideal(RectangularBody(item: item, layout: $0, explanation: .english), width: rw) <= rh + 0.5 } ?? cands.count - 1]
            enPerLayout[l.label, default: 0] += 1
            // The title stays at least as large as the explanation under it (RectangularBody)
            let titleScale = l.meaningLines > 0 && item.definition != nil
                ? WidgetLayout.minimumScale(WidgetLayout.accessoryMinScale, notBelow: l.secondLine, of: .accessoryTitle, .large)
                : WidgetLayout.accessoryMinScale
            if isCut(l.short ? item.lockTitle : item.title, .accessoryTitle, lines: l.titleLines, chinese: false,
                     minScale: titleScale, width: rw)
                || isCut(item.definition ?? "", l.secondLine, lines: l.meaningLines, chinese: false, minScale: WidgetLayout.accessoryMinScale, width: rw) {
                enCut.append(item.id + (item.onLockScreen ? "" : " (excluded)"))
            }
            png(Framed(item: item, size: .rectangular, frame: s.rectangular, scheme: .dark, typeSize: .large, explanation: .english),
                to: enRectDir.appendingPathComponent(name))
        }
        print("rect \(device) en (iOS fonts): " + enPerLayout.sorted { $0.key < $1.key }.map { "\($0.key) \($0.value)" }.joined(separator: ", "))
        print("rect \(device) en cut: \(enCut.count) \(enCut)")
        for content in WidgetContentFilter.allCases {
            let contentName = content.slug
            let pool = WidgetSchedule.pool(family: .rectangular, data: data, content: content)
            let item = WidgetSchedule.lockItem(at: nine, offset: 0, pool: pool, timeZone: zone)
            for explanation in [WidgetExplanation.chinese, .hidden, .english] {
                png(LockScreenMock(left: item, right: item, sizes: s, look: .darkWallpaper, time: "9:41", explanation: explanation),
                    to: out.appendingPathComponent("lockscreen-\(device)-\(contentName)-\(explanation.slug).png"))
            }
            print("lockscreen-\(device)-\(contentName)-*.png: \(item.id)")
        }
        print("done \(out.path)")
    }
}
