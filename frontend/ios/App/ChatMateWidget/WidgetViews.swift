import SwiftUI
#if os(iOS)
import WidgetKit
import AppIntents
#endif

// Widget screens as plain SwiftUI. The size comes in as a parameter (WidgetSize), not from
// @Environment(\.widgetFamily), so WidgetSnapshots/render.swift can draw the same views on a Mac.
// iOS-only pieces (the intent button, containerBackground) sit behind #if os(iOS).

enum WidgetSize {
    case inline, rectangular, small, medium
}

enum WidgetLayout {
    /// Content margin of small / medium. iOS 17+ adds it itself; iOS 16 and Mac renders add it here.
    /// 16pt is the default; the simulator measurement wins if it differs.
    static let systemPadding: CGFloat = 16
    /// Visible circle of the "換一則" button (plan §2: icon-only, 24pt).
    static let buttonSize: CGFloat = 24
    /// Its tap area: 44×44, Apple HIG's minimum hit target. The extra 20pt hangs outside the layout
    /// (negative padding; small: right and down only, medium: 10pt each side), so the circle stays in the
    /// corner and nothing grows.
    static let buttonTapSize: CGFloat = 44
    /// arrow.clockwise inside the 24pt circle: half the circle, so the symbol has room around it.
    static let buttonIconSize: CGFloat = 12
    /// Between the lines inside a group (small, and each medium group).
    static let spacing: CGFloat = 4
    /// Medium: room kept to the right of the title for the top-right button (the circle + a 4pt gap each side).
    static let buttonReserve: CGFloat = buttonSize + spacing * 2
    /// Medium: between the three groups (title + meaning, teaching / when, example or ✗ ✓).
    static let groupSpacing: CGFloat = 8
    /// Medium: the last ViewThatFits fallback (small screens such as SE) uses the in-group spacing between groups too.
    static let groupSpacingTight: CGFloat = spacing
    /// Between the medium title and the phonetic next to it.
    static let titleSpacing: CGFloat = 4
    /// Between the ✗ / ✓ symbol and its sentence.
    static let markSpacing: CGFloat = 4
    /// Fixed column for the ✗ / ✓ symbol (13pt bold xmark / checkmark are narrower), so the wrong and
    /// right sentences start at the same x.
    static let markWidth: CGFloat = 14
    /// Small word titles shrink instead of truncating (plan §2).
    static let wordTitleMinScale: CGFloat = 0.7
    /// Small pattern titles shrink a little before truncating (plan §2).
    static let patternTitleMinScale: CGFloat = 0.8
    /// Small: lines of a word's example.
    static let smallWordExampleLines = 3

    // Fixed iOS text style sizes (not .body etc.: those are ~25% smaller on macOS).
    // render.swift measures text with NSFont at these same sizes.
    /// Headline
    static let titleSize: CGFloat = 17
    /// Body
    static let bodySize: CGFloat = 15
    /// Small: the smallest pattern title, 17pt × patternTitleMinScale (0.8). Written out as a size because
    /// SwiftUI cuts multi-line text at its line limit instead of applying minimumScaleFactor (plan §2).
    static let compactTitleSize: CGFloat = titleSize * patternTitleMinScale
    /// Footnote
    static let captionSize: CGFloat = 13
    /// Accessory widget title (footnote)
    static let accessoryTitleSize: CGFloat = 13
    /// Accessory widget lines (caption 1)
    static let accessorySize: CGFloat = 12

    static let title = Font.system(size: titleSize, weight: .semibold)
    static let body = Font.system(size: bodySize)
    static let caption = Font.system(size: captionSize)
    static let mark = Font.system(size: captionSize, weight: .bold)
    static let accessoryTitle = Font.system(size: accessoryTitleSize, weight: .semibold)
    static let accessory = Font.system(size: accessorySize)

    /// Chinese fields (meaning, when, note, example zh) are laid out as Traditional Chinese (Taiwan),
    /// so 「……」 and CJK punctuation break the Chinese way.
    static let chineseLocale = Locale(identifier: "zh-Hant-TW")

    /// Small pattern layouts, tried in this order (plan §2 systemSmall ①–⑥). Every layout but ⑥ counts as
    /// fitting only when its whole title fits in its lines (WholeTitleLayout); ⑥ is ⑤ with the title cut.
    static let smallPatternLayouts: [SmallLayout] = [
        SmallLayout(label: "①", titleSize: titleSize, titleLines: 3, meaningSize: bodySize, meaningLines: 2, whenLines: 2),
        SmallLayout(label: "②", titleSize: titleSize, titleLines: 3, meaningSize: bodySize, meaningLines: 2, whenLines: 1),
        SmallLayout(label: "③", titleSize: titleSize, titleLines: 3, meaningSize: bodySize, meaningLines: 2),
        SmallLayout(label: "④", titleSize: bodySize, titleLines: 4, meaningSize: bodySize, meaningLines: 1),
        // The meaning shrinks with the title, so the title stays the bigger of the two
        SmallLayout(label: "⑤", titleSize: compactTitleSize, titleLines: 4, meaningSize: captionSize, meaningLines: 1),
        SmallLayout(label: "⑥", titleSize: compactTitleSize, titleLines: 4, meaningSize: captionSize, meaningLines: 1,
                    allowsCutTitle: true),
    ]
    /// Small: tried before ① when the example does not start with the pattern (title 2 lines + 1 example line).
    static let smallPatternExampleLayout = SmallLayout(label: "例句", titleSize: titleSize, titleLines: 2,
                                                       meaningSize: bodySize, meaningLines: 2, exampleLines: 1)

    /// The "換一則" button shows on iOS 17+; Mac renders draw a same-size stand-in.
    static var hasNextButton: Bool {
        #if os(iOS)
        if #available(iOS 17, *) { return true }
        return false
        #else
        return true
        #endif
    }

    /// Padding small / medium add themselves (0 where the system adds the margin).
    static var selfPadding: CGFloat {
        #if os(iOS)
        if #available(iOS 17, *) { return 0 }
        return systemPadding
        #else
        return systemPadding
        #endif
    }
}

/// Colors of the ✓ / ✗ symbols, one value per appearance so each keeps at least 3:1 against
/// the widget background (white in light mode, black in dark mode).
enum WidgetColors {
    /// Light #1E8E3E (4.2:1 on white); dark systemGreen #30D158 (10.4:1 on black).
    static let check = dynamic(light: (0x1E, 0x8E, 0x3E), dark: (0x30, 0xD1, 0x58))
    /// Light #D93025 (4.8:1 on white); dark systemRed #FF453A (6.2:1 on black).
    static let cross = dynamic(light: (0xD9, 0x30, 0x25), dark: (0xFF, 0x45, 0x3A))

    private static func dynamic(light: (Int, Int, Int), dark: (Int, Int, Int)) -> Color {
        func components(_ c: (Int, Int, Int)) -> (CGFloat, CGFloat, CGFloat) {
            (CGFloat(c.0) / 255, CGFloat(c.1) / 255, CGFloat(c.2) / 255)
        }
        let (lr, lg, lb) = components(light), (dr, dg, db) = components(dark)
        #if os(iOS)
        return Color(UIColor { trait in
            trait.userInterfaceStyle == .dark
                ? UIColor(red: dr, green: dg, blue: db, alpha: 1)
                : UIColor(red: lr, green: lg, blue: lb, alpha: 1)
        })
        #else
        return Color(NSColor(name: nil) { appearance in
            appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua
                ? NSColor(srgbRed: dr, green: dg, blue: db, alpha: 1)
                : NSColor(srgbRed: lr, green: lg, blue: lb, alpha: 1)
        })
        #endif
    }
}

struct WidgetContentView: View {
    let item: WidgetItem
    let size: WidgetSize

    var body: some View {
        content.widgetBackground(size)
    }

    @ViewBuilder private var content: some View {
        switch size {
        case .inline:
            Text(verbatim: "\(item.title) — \(item.meaning)")
        case .rectangular:
            NextItemTapArea { RectangularView(item: item) }
        case .small:
            SmallView(item: item)
        case .medium:
            MediumView(item: item)
        }
    }
}

// MARK: - Sizes

private struct RectangularView: View {
    let item: WidgetItem

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(verbatim: item.title).font(WidgetLayout.accessoryTitle).lineLimit(1).truncationMode(.tail)
            Text(verbatim: item.meaning).font(WidgetLayout.accessory).lineLimit(1).truncationMode(.tail)
                .chineseTypesetting()
            // A pattern's example that starts with the pattern itself is replaced by `when` (build-widget-data.mjs)
            Text(verbatim: item.rectangularLine).font(WidgetLayout.accessory).lineLimit(1).truncationMode(.tail)
                .chineseTypesetting(item.exampleRepeatsTitle)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
}

/// One systemSmall layout: font sizes and line limits written out (no scaling decides the fit).
struct SmallLayout {
    let label: String
    let titleSize: CGFloat
    let titleLines: Int
    let meaningSize: CGFloat
    let meaningLines: Int
    var whenLines = 0
    var exampleLines = 0
    /// Only the last resort may show a cut title; the others give way to the next layout instead.
    var allowsCutTitle = false

    /// From fullest to barest; ViewThatFits shows the first that fits, and the last one even when nothing does.
    /// A word: title 1 line (shrinks to fit the width), meaning 2 lines, example 3, then 2, then 1 lines.
    /// A pattern: WidgetLayout.smallPatternLayouts, after 1 example line when the example doesn't repeat it.
    static func candidates(for item: WidgetItem) -> [SmallLayout] {
        if item.isWord {
            return (1...WidgetLayout.smallWordExampleLines).reversed().map {
                SmallLayout(label: "例句 \($0) 行", titleSize: WidgetLayout.titleSize, titleLines: 1,
                            meaningSize: WidgetLayout.bodySize, meaningLines: 2, exampleLines: $0, allowsCutTitle: true)
            }
        }
        return item.exampleRepeatsTitle
            ? WidgetLayout.smallPatternLayouts
            : [WidgetLayout.smallPatternExampleLayout] + WidgetLayout.smallPatternLayouts
    }
}

struct SmallView: View {
    let item: WidgetItem
    /// nil: SmallLayout.candidates(for: item). render.swift passes a single layout to draw that one alone.
    var layouts: [SmallLayout]? = nil

    var body: some View {
        ViewThatFits(in: .vertical) {
            ForEach(Array((layouts ?? SmallLayout.candidates(for: item)).enumerated()), id: \.offset) { _, l in
                SmallBody(item: item, layout: l)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .overlay(alignment: .bottomTrailing) { NextItemButton(growsDownRight: true) }
        .padding(WidgetLayout.selfPadding)
    }
}

struct SmallBody: View {
    let item: WidgetItem
    let layout: SmallLayout

    var body: some View {
        VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
            // Height goes to the title first, then the meaning, then `when` / the example
            title.layoutPriority(2)
            Text(verbatim: item.meaning)
                .font(.system(size: layout.meaningSize))
                .lineLimit(layout.meaningLines)
                .truncationMode(.tail)
                .chineseTypesetting()
                .layoutPriority(1)
            if layout.whenLines > 0, let when = item.teaching {
                Text(verbatim: when)
                    .font(WidgetLayout.caption)
                    .lineLimit(layout.whenLines)
                    .truncationMode(.tail)
                    .chineseTypesetting()
            }
            if layout.exampleLines > 0 {
                Text(verbatim: item.example.en)
                    .font(WidgetLayout.caption)
                    .lineLimit(layout.exampleLines)
                    .truncationMode(.tail)
            }
            // Keeps the text above the bottom-right button (a full-width row the button's height), so a long
            // example never runs under it
            if WidgetLayout.hasNextButton {
                Color.clear.frame(height: WidgetLayout.buttonSize)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    @ViewBuilder private var title: some View {
        if layout.allowsCutTitle {
            titleText(lines: layout.titleLines)
        } else {
            WholeTitleLayout {
                titleText(lines: layout.titleLines)
                titleText(lines: nil).hidden().accessibilityHidden(true)
            }
        }
    }

    private func titleText(lines: Int?) -> some View {
        Text(verbatim: item.title)
            .font(.system(size: layout.titleSize, weight: .semibold))
            .lineLimit(lines)
            .minimumScaleFactor(item.isWord ? WidgetLayout.wordTitleMinScale : WidgetLayout.patternTitleMinScale)
            .truncationMode(.tail)
    }
}

/// Draws the first subview (the title with its line limit). ViewThatFits only sees a Text's height after
/// lineLimit, so a title cut at its limit would still "fit". When the second subview (the same title, hidden,
/// with no limit) is taller, this reports a height nothing fits in, so ViewThatFits moves on to the next layout.
struct WholeTitleLayout: Layout {
    static let unfittableHeight: CGFloat = 100_000

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let shown = subviews[0].sizeThatFits(proposal)
        // Only judge at a real width: stacks also probe with 0 and infinity, where the comparison means nothing
        guard let width = proposal.width, width > 0, width.isFinite else { return shown }
        let unlimited = ProposedViewSize(width: width, height: nil)
        let cut = subviews[1].sizeThatFits(unlimited).height > subviews[0].sizeThatFits(unlimited).height + 0.5
        return cut ? CGSize(width: shown.width, height: Self.unfittableHeight) : shown
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        for subview in subviews {
            subview.place(at: bounds.origin, anchor: .topLeading,
                          proposal: ProposedViewSize(width: bounds.width, height: bounds.height))
        }
    }
}

private struct MediumView: View {
    let item: WidgetItem

    var body: some View {
        ViewThatFits(in: .vertical) {
            ForEach(Array(variants.enumerated()), id: \.offset) { _, v in
                MediumBody(item: item, variant: v)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .overlay(alignment: .topTrailing) { NextItemButton() }
        .padding(WidgetLayout.selfPadding)
    }

    /// From fullest to barest; ViewThatFits shows the first that fits the height.
    /// Patterns shorten `when` to 1 line, then drop it, so ✓ and the example stay; words drop the
    /// example's Chinese, then shorten the teaching line, then drop it. All of these keep 8pt between
    /// groups; the last fallback repeats the barest layout with 4pt between groups.
    private var variants: [MediumVariant] {
        let layouts: [(teachingLines: Int, exampleZh: Bool)]
        if item.isWord {
            layouts = item.teaching == nil
                ? [(0, true), (0, false)]
                : [(2, true), (2, false), (1, false), (0, false)]
        } else {
            layouts = [(2, true), (1, true), (0, true)]
        }
        let barest = layouts[layouts.count - 1]
        return layouts.map { MediumVariant(teachingLines: $0.teachingLines, exampleZh: $0.exampleZh, groupSpacing: WidgetLayout.groupSpacing) }
            + [MediumVariant(teachingLines: barest.teachingLines, exampleZh: barest.exampleZh, groupSpacing: WidgetLayout.groupSpacingTight)]
    }
}

private struct MediumVariant {
    let teachingLines: Int
    let exampleZh: Bool
    let groupSpacing: CGFloat
}

private struct MediumBody: View {
    let item: WidgetItem
    let variant: MediumVariant

    var body: some View {
        VStack(alignment: .leading, spacing: variant.groupSpacing) {
            // Group 1: title (+ phonetic) and meaning
            VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                HStack(alignment: .firstTextBaseline, spacing: WidgetLayout.titleSpacing) {
                    Text(verbatim: item.title)
                        .font(WidgetLayout.title)
                        .lineLimit(1)
                        .truncationMode(.tail)
                        .layoutPriority(1)
                    if case .word(let w) = item {
                        Text(verbatim: w.phonetic)
                            .font(WidgetLayout.caption)
                            .lineLimit(1)
                            .truncationMode(.tail)
                    }
                }
                .padding(.trailing, WidgetLayout.hasNextButton ? WidgetLayout.buttonReserve : 0)
                Text(verbatim: item.meaning)
                    .font(WidgetLayout.body)
                    .lineLimit(1)
                    .truncationMode(.tail)
                    .chineseTypesetting()
            }
            // Group 2: teaching / when
            if variant.teachingLines > 0, let teaching = item.teaching {
                Text(verbatim: teaching)
                    .font(WidgetLayout.caption)
                    .lineLimit(variant.teachingLines)
                    .truncationMode(.tail)
                    .chineseTypesetting()
            }
            // Group 3: the example, or ✗ wrong / ✓ right
            VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                if let mistake = item.mistake {
                    MarkedLine(symbol: "xmark", color: WidgetColors.cross, label: "錯誤寫法", text: mistake.wrong, lines: 1)
                    MarkedLine(symbol: "checkmark", color: WidgetColors.check, label: "正確寫法", text: mistake.right, lines: 2)
                } else {
                    Text(verbatim: item.example.en)
                        .font(WidgetLayout.caption)
                        .lineLimit(1)
                        .truncationMode(.tail)
                    if variant.exampleZh {
                        Text(verbatim: item.example.zh)
                            .font(WidgetLayout.caption)
                            .lineLimit(1)
                            .truncationMode(.tail)
                            .chineseTypesetting()
                    }
                }
            }
        }
    }
}

/// "✗ wrong" / "✓ right": the colored symbol in a fixed-width column on the left, the sentence on the
/// right. A wrapped sentence stays in its own column (hanging indent), so the symbol alone marks the line.
private struct MarkedLine: View {
    let symbol: String
    let color: Color
    let label: String
    let text: String
    let lines: Int

    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: WidgetLayout.markSpacing) {
            Image(systemName: symbol)
                .font(WidgetLayout.mark)
                .foregroundStyle(color)
                .frame(width: WidgetLayout.markWidth)
                .accessibilityLabel(Text(verbatim: label))
            Text(verbatim: text)
                .font(WidgetLayout.caption)
                .lineLimit(lines)
                .truncationMode(.tail)
        }
    }
}

// MARK: - "換一則"

/// Icon-only button (iOS 17+): bottom-right corner of small, top-right corner of medium. Mac renders
/// draw the icon without the intent so the layout matches the device.
/// The 44pt tap area hangs past the 24pt circle (negative padding): the circle keeps its corner and the
/// layout stays 24pt. Medium: 10pt on every side. Small (`growsDownRight`): 16pt to the right and down (no
/// more than the 16pt system margin, so the whole 44pt stays inside the widget) and the other 4pt up and left,
/// which lands in the 4pt gap above the button row, never on the text.
private struct NextItemButton: View {
    var growsDownRight = false

    private static let overhang = WidgetLayout.buttonTapSize - WidgetLayout.buttonSize
    /// Small only: how far the tap area grows right and down (capped by the system margin), and up and left.
    private static let outward = min(overhang, WidgetLayout.systemPadding)
    private static let inward = overhang - outward

    var body: some View {
        #if os(iOS)
        if #available(iOS 17, *) {
            Button(intent: NextItemIntent()) { tapArea }
                .buttonStyle(.plain)
                .padding(insets)
        }
        #else
        tapArea.padding(insets)
        #endif
    }

    private var insets: EdgeInsets {
        if growsDownRight {
            return EdgeInsets(top: -Self.inward, leading: -Self.inward, bottom: -Self.outward, trailing: -Self.outward)
        }
        let half = -Self.overhang / 2
        return EdgeInsets(top: half, leading: half, bottom: half, trailing: half)
    }

    private var tapArea: some View {
        NextItemIcon()
            .padding(.top, growsDownRight ? Self.inward : 0)
            .padding(.leading, growsDownRight ? Self.inward : 0)
            .frame(width: WidgetLayout.buttonTapSize, height: WidgetLayout.buttonTapSize,
                   alignment: growsDownRight ? .topLeading : .center)
            .contentShape(Rectangle())
    }
}

/// .primary on the .quaternary circle: well above 3:1 in light and dark mode (.secondary was not).
private struct NextItemIcon: View {
    var body: some View {
        Image(systemName: "arrow.clockwise")
            .font(.system(size: WidgetLayout.buttonIconSize, weight: .semibold))
            .foregroundStyle(.primary)
            .frame(width: WidgetLayout.buttonSize, height: WidgetLayout.buttonSize)
            .background(Circle().fill(.quaternary))
            .accessibilityLabel(Text(verbatim: "換一則"))
    }
}

/// The rectangular lock screen widget is one big "換一則" button on iOS 17+; on iOS 16 a tap opens the app.
private struct NextItemTapArea<Content: View>: View {
    @ViewBuilder let content: () -> Content

    var body: some View {
        #if os(iOS)
        if #available(iOS 17, *) {
            Button(intent: NextItemIntent()) { content() }
                .buttonStyle(.plain)
        } else {
            content()
        }
        #else
        content()
        #endif
    }
}

// MARK: - Chinese text

extension View {
    /// Lays out Chinese text as zh-Hant-TW: the locale, plus typesettingLanguage where the OS has it (iOS 17+).
    @ViewBuilder func chineseTypesetting(_ isChinese: Bool = true) -> some View {
        if isChinese {
            if #available(iOS 17, macOS 14, *) {
                environment(\.locale, WidgetLayout.chineseLocale)
                    .typesettingLanguage(WidgetLayout.chineseLocale.language)
            } else {
                environment(\.locale, WidgetLayout.chineseLocale)
            }
        } else {
            self
        }
    }
}

// MARK: - Background

extension View {
    /// Accessory sizes have no background of their own: the system adds no padding there, so an
    /// AccessoryWidgetBackground would sit right against the text.
    @ViewBuilder func widgetBackground(_ size: WidgetSize) -> some View {
        #if os(iOS)
        if #available(iOS 17, *) {
            switch size {
            case .inline, .rectangular:
                containerBackground(for: .widget) { Color.clear }
            case .small, .medium:
                containerBackground(for: .widget) { Color(uiColor: .systemBackground) }
            }
        } else {
            switch size {
            case .inline, .rectangular:
                self
            case .small, .medium:
                background(Color(uiColor: .systemBackground))
            }
        }
        #else
        // Mac renders: stand-in for the system background of small / medium
        switch size {
        case .inline, .rectangular:
            self
        case .small, .medium:
            background(macSystemBackground)
        }
        #endif
    }
}

#if !os(iOS)
/// Mac renders: white in light mode, black in dark mode, like iOS systemBackground.
private let macSystemBackground = Color(NSColor(name: nil) { appearance in
    appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua ? .black : .white
})
#endif
