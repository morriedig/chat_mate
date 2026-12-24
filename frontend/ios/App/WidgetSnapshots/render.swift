// Renders the widget views to PNG on a Mac (docs/plans/lockscreen-widget.md §4). Not part of any Xcode target.
// Run from frontend/ios/App:
//   swiftc -parse-as-library ChatMateWidget/WidgetItem.swift ChatMateWidget/WidgetViews.swift WidgetSnapshots/render.swift -o <dir>/render
//   <dir>/render <output folder> [path/to/widget-data.json]
// Writes 10 PNGs per device (rectangular 2, small 4, medium 4): one ordinary item per size plus the items
// most likely to be truncated in that size, measured with the same fonts the views use.
// Devices: 17 Pro light, SE light, and 17 Pro dark (file prefix 17pro-dark-), 30 PNGs in all.
// Also writes every pattern in the SE small size to <output folder>/se-small-all/ (not counted in the 30) and
// prints which small layout each one gets and whether its title is cut.
import AppKit
import SwiftUI

// MARK: - Widget sizes in points
// Not measured: this session could not operate the simulator's screen, so every size below is a value from
// Apple's Human Interface Guidelines widget size table. Device checks are listed in docs/plans/build-6-checklist.md.
struct DeviceSizes {
    let name: String
    let rectangular: CGSize
    let small: CGSize
    let medium: CGSize
    var colorScheme: ColorScheme = .light

    func dark() -> DeviceSizes {
        DeviceSizes(name: name + "-dark", rectangular: rectangular, small: small, medium: medium, colorScheme: .dark)
    }
}

// "17pro": the HIG table's values for 430pt-wide iPhones. The 402pt-wide iPhone 17 Pro is not in the table;
// its real sizes are to be confirmed on a device via TestFlight.
let iPhone17Pro = DeviceSizes(name: "17pro",
                              rectangular: CGSize(width: 172, height: 76),
                              small: CGSize(width: 170, height: 170),
                              medium: CGSize(width: 364, height: 170))
// "se": iPhone SE (375pt wide), the smallest supported size. Small 148×148 and medium 321×148 are HIG table
// values; rectangular 153×69 is the HIG table value too (not checked in the simulator).
let iPhoneSE = DeviceSizes(name: "se",
                           rectangular: CGSize(width: 153, height: 69),
                           small: CGSize(width: 148, height: 148),
                           medium: CGSize(width: 321, height: 148))
let devices = [iPhone17Pro, iPhoneSE, iPhone17Pro.dark()]

let ordinaryId = "word:beginner:borrow"

/// Drawing constants of the Mac renders only (not part of the widget layout).
enum RenderStyle {
    /// @3x, like the iPhones above.
    static let scale: CGFloat = 3
    /// Approximate corner radius iOS gives home screen widgets; only clips the stand-in background.
    static let systemCornerRadius: CGFloat = 22
    /// Backdrop around each widget, standing in for the wallpaper.
    static let backdropPadding: CGFloat = 12
    static let backdropLight = Color(white: 0.85)
    static let backdropDark = Color(white: 0.2)
}

// MARK: - Measuring (same point sizes as WidgetLayout)

func nsFont(_ size: CGFloat, _ weight: NSFont.Weight = .regular) -> NSFont {
    NSFont.systemFont(ofSize: size, weight: weight)
}

func lineWidth(_ text: String, _ font: NSFont) -> CGFloat {
    (text as NSString).size(withAttributes: [.font: font]).width
}

/// Height of the text wrapped to `width`, without a line limit (how much there is to truncate).
func wrappedHeight(_ text: String, _ font: NSFont, width: CGFloat) -> CGFloat {
    (text as NSString).boundingRect(with: CGSize(width: width, height: .greatestFiniteMagnitude),
                                    options: [.usesLineFragmentOrigin, .usesFontLeading],
                                    attributes: [.font: font]).height
}

func maxBy(_ items: [WidgetItem], _ score: (WidgetItem) -> CGFloat) -> WidgetItem {
    items.max { score($0) < score($1) }!
}

struct Shot {
    let size: WidgetSize
    let label: String
    let item: WidgetItem
}

func shots(for data: WidgetData, device: DeviceSizes) -> [Shot] {
    let words = data.words.map(WidgetItem.word)
    let patterns = data.patterns.map(WidgetItem.pattern)
    let all = words + patterns
    let ordinary = all.first { $0.id == ordinaryId } ?? .word(WidgetContent.builtIn)
    let pad = WidgetLayout.systemPadding
    let smallWidth = device.small.width - pad * 2

    let title = nsFont(WidgetLayout.titleSize, .semibold), body = nsFont(WidgetLayout.bodySize)
    let caption = nsFont(WidgetLayout.captionSize), accessory = nsFont(WidgetLayout.accessorySize)

    return [
        Shot(size: .rectangular, label: "ordinary", item: ordinary),
        Shot(size: .rectangular, label: "widest-example",
             item: maxBy(all) { lineWidth($0.rectangularLine, accessory) }),

        Shot(size: .small, label: "ordinary", item: ordinary),
        // Words only: a word title is 1 line and shrinks, a pattern title wraps to 2 lines (tallest-pattern covers it)
        Shot(size: .small, label: "widest-title",
             item: maxBy(words) { lineWidth($0.title, title) }),
        Shot(size: .small, label: "tallest-word",
             item: maxBy(words) {
                 wrappedHeight($0.title, title, width: smallWidth)
                     + wrappedHeight($0.meaning, body, width: smallWidth)
                     + wrappedHeight($0.example.en, caption, width: smallWidth)
             }),
        // A pattern shows `when` or 1 example line below the meaning, so both count
        Shot(size: .small, label: "tallest-pattern",
             item: maxBy(patterns) {
                 wrappedHeight($0.title, title, width: smallWidth) + wrappedHeight($0.meaning, body, width: smallWidth)
                     + wrappedHeight($0.teaching ?? "", caption, width: smallWidth)
                     + wrappedHeight($0.example.en, caption, width: smallWidth)
             }),

        Shot(size: .medium, label: "ordinary", item: ordinary),
        Shot(size: .medium, label: "longest-teaching-word",
             item: maxBy(words) { lineWidth($0.teaching ?? "", caption) }),
        Shot(size: .medium, label: "longest-when-pattern",
             item: maxBy(patterns) { lineWidth($0.teaching ?? "", caption) }),
        Shot(size: .medium, label: "longest-mistake-pattern",
             item: maxBy(patterns.filter { $0.mistake != nil }) {
                 lineWidth($0.mistake?.right ?? "", caption) * 2 + lineWidth($0.mistake?.wrong ?? "", caption)
             }),
    ]
}

/// Point size a small word title ends up at: shrunk to fit the full content width, but not below the minimum scale.
func smallWordTitlePoints(_ title: String, width: CGFloat) -> CGFloat {
    let available = width - WidgetLayout.systemPadding * 2
    let scale = min(1, available / lineWidth(title, nsFont(WidgetLayout.titleSize, .semibold)))
    return WidgetLayout.titleSize * max(scale, WidgetLayout.wordTitleMinScale)
}

// MARK: - Small layout check (same candidates and order as SmallView's ViewThatFits)

/// Ideal size of a SwiftUI view at `width`, the height left open (what ViewThatFits compares).
@MainActor
func idealSize<V: View>(_ view: V, width: CGFloat) -> CGSize {
    NSHostingController(rootView: view).sizeThatFits(in: CGSize(width: width, height: .greatestFiniteMagnitude))
}

struct SmallFit {
    let index: Int
    let layout: SmallLayout
    let titleCut: Bool
    let fitsSomewhere: Bool
}

/// The first SmallLayout whose SmallBody fits the small content area (WholeTitleLayout makes a cut title
/// not fit), else the last one, like ViewThatFits. `titleCut`: the chosen layout's title needs more lines
/// than its limit, measured apart from WholeTitleLayout.
@MainActor
func smallFit(_ item: WidgetItem, size: CGSize) -> SmallFit {
    let content = CGSize(width: size.width - WidgetLayout.systemPadding * 2, height: size.height - WidgetLayout.systemPadding * 2)
    let candidates = SmallLayout.candidates(for: item)
    let fitting = candidates.firstIndex { idealSize(SmallBody(item: item, layout: $0), width: content.width).height <= content.height + 0.5 }
    let index = fitting ?? candidates.count - 1
    let layout = candidates[index]
    func titleHeight(_ lines: Int?) -> CGFloat {
        idealSize(Text(verbatim: item.title)
                    .font(.system(size: layout.titleSize, weight: .semibold))
                    .lineLimit(lines)
                    .minimumScaleFactor(item.isWord ? WidgetLayout.wordTitleMinScale : WidgetLayout.patternTitleMinScale),
                  width: content.width).height
    }
    let cut = !item.isWord && titleHeight(nil) > titleHeight(layout.titleLines) + 0.5
    return SmallFit(index: index, layout: layout, titleCut: cut, fitsSomewhere: fitting != nil)
}

/// Pixels of the small view as ViewThatFits draws it, and with only `layout` offered: equal means
/// ViewThatFits chose the same layout as smallFit.
@MainActor
func sameAsViewThatFits(_ item: WidgetItem, layout: SmallLayout, size: CGSize) -> Bool {
    func pixels(_ layouts: [SmallLayout]?) -> Data? {
        let renderer = ImageRenderer(content: SmallView(item: item, layouts: layouts)
            .frame(width: size.width, height: size.height).background(Color.white).environment(\.colorScheme, .light))
        renderer.scale = RenderStyle.scale
        guard let image = renderer.cgImage, let data = image.dataProvider?.data else { return nil }
        return data as Data
    }
    guard let all = pixels(nil), let one = pixels([layout]) else { return false }
    return all == one
}

// MARK: - Rendering

struct Frame: View {
    let shot: Shot
    let size: CGSize
    let colorScheme: ColorScheme

    var body: some View {
        let isSystem = shot.size == .small || shot.size == .medium
        WidgetContentView(item: shot.item, size: shot.size)
            .frame(width: size.width, height: size.height)
            .clipShape(RoundedRectangle(cornerRadius: isSystem ? RenderStyle.systemCornerRadius : 0, style: .continuous))
            .padding(RenderStyle.backdropPadding)
            .background(colorScheme == .dark ? RenderStyle.backdropDark : RenderStyle.backdropLight)
            .environment(\.colorScheme, colorScheme)
    }
}

@MainActor
func render(_ shot: Shot, size: CGSize, colorScheme: ColorScheme, to url: URL) throws {
    // Dynamic NSColors (WidgetColors, the stand-in background) resolve against the current appearance
    let appearance = NSAppearance(named: colorScheme == .dark ? .darkAqua : .aqua)!
    var result: Result<Void, Error> = .success(())
    appearance.performAsCurrentDrawingAppearance {
        result = Result { try renderPNG(Frame(shot: shot, size: size, colorScheme: colorScheme), to: url) }
    }
    try result.get()
}

@MainActor
func renderPNG(_ frame: Frame, to url: URL) throws {
    let renderer = ImageRenderer(content: frame)
    renderer.scale = RenderStyle.scale
    guard let cgImage = renderer.cgImage,
          let png = NSBitmapImageRep(cgImage: cgImage).representation(using: .png, properties: [:]) else {
        throw NSError(domain: "render", code: 1, userInfo: [NSLocalizedDescriptionKey: "could not render \(url.lastPathComponent)"])
    }
    try png.write(to: url)
}

@main
struct Render {
    @MainActor static func main() throws {
        let args = CommandLine.arguments
        guard args.count >= 2 else {
            print("usage: render <output folder> [path/to/widget-data.json]")
            exit(2)
        }
        let outDir = URL(fileURLWithPath: args[1], isDirectory: true)
        try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
        let dataURL = args.count >= 3
            ? URL(fileURLWithPath: args[2])
            : URL(fileURLWithPath: #filePath).deletingLastPathComponent()
                .appendingPathComponent("../ChatMateWidget/widget-data.json").standardizedFileURL
        guard let raw = try? Data(contentsOf: dataURL), let data = WidgetContent.decode(raw) else {
            print("could not read \(dataURL.path)")
            exit(1)
        }

        var count = 0
        for device in devices {
            for shot in shots(for: data, device: device) {
                let size: CGSize
                switch shot.size {
                case .rectangular: size = device.rectangular
                case .small: size = device.small
                case .medium: size = device.medium
                case .inline: continue
                }
                let name = "\(device.name)-\(shot.size)-\(shot.label).png"
                try render(shot, size: size, colorScheme: device.colorScheme, to: outDir.appendingPathComponent(name))
                var note = ""
                if shot.size == .small && shot.item.isWord {
                    note = String(format: "\ttitle %.1fpt", smallWordTitlePoints(shot.item.title, width: size.width))
                }
                print("\(name)\t\(Int(size.width))x\(Int(size.height))\t\(shot.item.id)\(note)")
                count += 1
            }
        }
        print("wrote \(count) PNGs to \(outDir.path)")

        // Every pattern in the SE small size: which layout it gets and whether its title is cut
        let allDir = outDir.appendingPathComponent("se-small-all", isDirectory: true)
        try FileManager.default.createDirectory(at: allDir, withIntermediateDirectories: true)
        // The first ImageRenderer image of a process can differ from later ones (fonts still loading), which
        // would make the first comparison below fail; draw one throwaway image first
        if let first = data.patterns.first {
            _ = sameAsViewThatFits(.pattern(first), layout: WidgetLayout.smallPatternLayouts[0], size: iPhoneSE.small)
        }
        var perLayout: [String: Int] = [:]
        var cutOutsideLastResort = 0, cutTotal = 0, mismatches = 0
        for (n, pattern) in data.patterns.enumerated() {
            let item = WidgetItem.pattern(pattern)
            let fit = smallFit(item, size: iPhoneSE.small)
            let same = sameAsViewThatFits(item, layout: fit.layout, size: iPhoneSE.small)
            let name = String(format: "%02d-", n + 1) + item.id.replacingOccurrences(of: ":", with: "_") + ".png"
            try render(Shot(size: .small, label: "all", item: item), size: iPhoneSE.small, colorScheme: .light,
                       to: allDir.appendingPathComponent(name))
            perLayout[fit.layout.label, default: 0] += 1
            if fit.titleCut { cutTotal += 1 }
            if fit.titleCut && !fit.layout.allowsCutTitle { cutOutsideLastResort += 1 }
            if !same { mismatches += 1 }
            print("se-small-all/\(name)\tlayout \(fit.index + 1)/\(SmallLayout.candidates(for: item).count) \(fit.layout.label)"
                  + "\ttitle \(fit.titleCut ? "CUT" : "whole")\tViewThatFits \(same ? "same" : "DIFFERENT")")
        }
        let order = [WidgetLayout.smallPatternExampleLayout.label] + WidgetLayout.smallPatternLayouts.map(\.label)
        print("se-small-all: " + order.map { "\($0) \(perLayout[$0] ?? 0)" }.joined(separator: ", "))
        print("se-small-all: \(data.patterns.count) patterns, title cut \(cutTotal) (outside the last resort \(cutOutsideLastResort)), "
              + "ViewThatFits differs \(mismatches)")
    }
}
