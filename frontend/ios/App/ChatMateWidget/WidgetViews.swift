import SwiftUI
import WidgetKit
#if os(iOS)
import AppIntents
#endif

// Widget screens as plain SwiftUI. The size comes in as a parameter (WidgetSize), not from
// @Environment(\.widgetFamily), so WidgetSnapshots/render.swift can draw the same views on a Mac.
// iOS-only pieces (the intent button, containerBackground, AccessoryWidgetBackground) sit behind #if os(iOS).
// WidgetKit's widgetRenderingMode and widgetAccentable exist on macOS 13+ too, so Mac renders can set the
// rendering mode (accented / vibrant) themselves.

// WidgetSize (inline, rectangular, example, small, medium, and the home screen example / quiz sizes) and WidgetText, what a size shows under the "解釋"
// setting (中文 / 英文 / 隱藏), are in WidgetItem.swift. These views take their text only through `WidgetText.value(_:in:)` (never
// `item.title`, `item.meaning` ... themselves), so what they draw and what render.swift and timeline-test check for
// Chinese (`WidgetText.strings(for:)`) agree. That is a convention, not a type guarantee: iosProject.spec.js blocks the
// common direct reads. The one exception is the inline title, which `WidgetInline` cuts from `lockTitle` / `inlineTitle`
// (a " ..." added, no CJK character).

enum WidgetLayout {
    /// Content margin of small / medium. iOS 17+ adds it itself; iOS 16 and Mac renders add it here.
    /// 16pt is the default; the simulator measurement wins if it differs.
    static let systemPadding: CGFloat = 16
    /// Visible circle of the "換一則" button (plan §2: icon-only, 24pt). Fixed: does not grow with Dynamic Type.
    static let buttonSize: CGFloat = 24
    /// Its tap area: 44×44, Apple HIG's minimum hit target. The extra 20pt hangs outside the layout
    /// (negative padding): toward the widget's edges as far as the system margin (16pt), the other 4pt
    /// inward (CornerButton), so the circle stays in the corner and nothing grows.
    static let buttonTapSize: CGFloat = 44
    /// arrow.clockwise inside the 24pt circle: half the circle, so the symbol has room around it.
    static let buttonIconSize: CGFloat = 12
    /// How far the tap area grows toward the widget's edges (capped by the system margin, so the whole
    /// 44pt stays inside the widget) and inward (the rest).
    static let buttonOutward: CGFloat = min(buttonTapSize - buttonSize, systemPadding)
    static let buttonInward: CGFloat = buttonTapSize - buttonSize - buttonOutward
    /// Between the lines inside a group (small, and each medium group).
    static let spacing: CGFloat = 4
    /// The tap area of a button that is not in the corner (the speaker, beside "換一則" / "下一題") is lopsided: it grows only `innerButtonToward` toward the widget's
    /// edge (the corner button's area is right there) and the rest of the 20pt the tap area adds, `innerButtonAway`, away from it, toward the title.
    static let innerButtonToward: CGFloat = 2
    static let innerButtonAway: CGFloat = buttonTapSize - buttonSize - innerButtonToward
    /// The least room between the tap areas of two neighbouring buttons: the speaker and "換一則" / "下一題" are small, close together and tapped with a thumb, so
    /// their areas do not touch.
    static let buttonGap: CGFloat = 8
    /// How far the tap area of button `index` reaches past its circle toward the widget's edge, and away from it (along the row). The views (CornerButton) and
    /// `buttonTapRects` both take the tap area from here, so what is drawn is what render.swift checks.
    static func tapTowardEdge(index: Int) -> CGFloat { index == 0 ? buttonOutward : innerButtonToward }
    static func tapAwayFromEdge(index: Int) -> CGFloat { index == 0 ? buttonInward : innerButtonAway }
    /// The width of the tap area of button `index` (its circle or pill and the two reaches); its height is `buttonTapSize`.
    static func tapWidth(_ kind: CornerButtonKind, index: Int) -> CGFloat { kind.width + tapTowardEdge(index: index) + tapAwayFromEdge(index: index) }
    /// How far the near edge of button `index`'s circle is from the widget's edge (the corner for 0): the buttons sit in a row, each circle far enough from the
    /// one before for the two tap areas to be `buttonGap` apart.
    static func buttonDistance(_ kinds: [CornerButtonKind], index: Int) -> CGFloat {
        var distance: CGFloat = 0
        for i in 0..<index {
            distance += kinds[i].width + tapAwayFromEdge(index: i) + buttonGap + tapTowardEdge(index: i + 1)
        }
        return distance
    }
    /// The room kept to the right of the title (medium) for a row of buttons: from the widget's edge to where the innermost tap area begins, so the title ends
    /// there. One button: the circle plus the tap area's inward 4pt; two (the corner button and the speaker): 80pt. 0 without buttons.
    static func buttonReserve(_ kinds: [CornerButtonKind]) -> CGFloat {
        guard let last = kinds.last else { return 0 }
        let index = kinds.count - 1
        return buttonDistance(kinds, index: index) + last.width + tapAwayFromEdge(index: index)
    }
    /// Medium home cards (example, quiz): the room for the card's own buttons ("看答案" is a pill (`revealWidth`), the others circles; the iOS 16 face has none).
    /// The views and render.swift both call this.
    static func homeButtonReserve(_ card: HomeCard) -> CGFloat {
        buttonReserve(card.cornerButtons(speaking: ""))
    }
    /// The word card's buttons (small and medium): "換一則" in the corner, the speaker inside it. `text` is what the speaker says (the geometry does not depend on it).
    static func wordCardButtons(speaking text: String) -> [CornerButtonKind] { [.nextItem, .speak(text)] }
    /// Medium word card: the room kept to the right of the title row (0 where the buttons do not work).
    static var wordCardButtonReserve: CGFloat { buttonsWork ? buttonReserve(wordCardButtons(speaking: "")) : 0 }
    /// Where the tap areas of a row of buttons are, in the coordinates of the box the buttons sit in (the widget less its system margin; the areas may reach past it
    /// by the margin): from `tapTowardEdge` / `tapAwayFromEdge` of each circle, all of them `buttonTapSize` tall (4pt inward and 16pt outward of the circle's rows,
    /// the corner button's). render.swift checks these rectangles, and measures the views' own against them.
    static func buttonTapRects(_ kinds: [CornerButtonKind], corner: ButtonCorner, in box: CGSize) -> [CGRect] {
        kinds.indices.map { i in
            let circleMaxX = box.width - buttonDistance(kinds, index: i)
            let circleMinX = circleMaxX - kinds[i].width
            let left = circleMinX - tapAwayFromEdge(index: i)
            let right = circleMaxX + tapTowardEdge(index: i)
            let top = corner == .bottomTrailing ? box.height - buttonSize - buttonInward : -buttonOutward
            return CGRect(x: left, y: top, width: right - left, height: buttonTapSize)
        }
    }
    /// Medium: the title row is at least as tall as the circle, so with the 4pt line spacing under it the
    /// meaning starts at the tap area's bottom edge (circle + 4pt), never inside it.
    static let mediumTitleRowMinHeight: CGFloat = buttonSize + buttonInward - spacing
    /// Between groups, 8pt: medium's three groups (title + meaning, teaching / when, example or ✗ ✓), and on the home screen the groups of the small and
    /// medium cards (the example card's label and sentence, the quiz answer's title and example, the iOS 16 quiz's question and the answer under it). The
    /// lines inside a group are `spacing` apart.
    static let groupSpacing: CGFloat = 8
    /// Medium: the last ViewThatFits fallbacks (small screens such as SE, big Dynamic Type) use the in-group spacing between groups too.
    static let groupSpacingTight: CGFloat = spacing
    /// Between the medium title and the phonetic next to it.
    static let titleSpacing: CGFloat = 4
    /// Between the ✗ / ✓ symbol and its sentence.
    static let markSpacing: CGFloat = 4
    /// Fixed column for the ✗ / ✓ symbol at the default text size (13pt bold xmark / checkmark are narrower),
    /// so the wrong and right sentences start at the same x. Grows with the caption text.
    static let markWidth: CGFloat = 14
    /// The ✗ / ✓ symbol's column at `size` (MarkedLine draws it; render.swift measures the sentence next to it with
    /// `markedSentenceWidth`).
    static func markColumnWidth(_ size: WidgetTextSize, _ typeSize: DynamicTypeSize) -> CGFloat {
        markWidth * size.points(typeSize) / WidgetTextSize.caption.points(.large)
    }
    /// The width a ✗ / ✓ sentence gets in a row `total` wide: what is left of the row beside the symbol's column and `markSpacing`.
    static func markedSentenceWidth(total: CGFloat, size: WidgetTextSize, _ typeSize: DynamicTypeSize) -> CGFloat {
        total - (markColumnWidth(size, typeSize) + markSpacing)
    }
    /// Small word titles shrink instead of truncating (plan §2).
    static let wordTitleMinScale: CGFloat = 0.7
    /// Small pattern titles shrink a little before truncating (plan §2).
    static let patternTitleMinScale: CGFloat = 0.8
    /// Small: lines of a word's example.
    static let smallWordExampleLines = 3
    /// Small with the English explanation: lines of the explanation (a word's and a pattern's), shown whole; the example
    /// gets what is left.
    static let smallDefinitionLines = 3
    /// Rectangular and medium with the English explanation: the explanation's most lines.
    static let rectangularDefinitionLines = 2
    static let mediumDefinitionLines = 2
    /// The example card on the home screen, small: the most lines of the label above the sentence (the practice word / pattern), shown whole or the
    /// layer does not fit.
    private static let homeLabelLinesSmall = 3
    /// The example card, medium: the same label, which has the width for 2 lines.
    private static let homeLabelLinesMedium = 2
    /// The most lines of the example card's label in a family (the views and render.swift both ask this).
    static func homeLabelLines(family: HomeFamily) -> Int {
        family == .small ? homeLabelLinesSmall : homeLabelLinesMedium
    }
    /// The quiz answer's title, small: the most lines of a pattern's title (it wraps; a word's is 1 line and shrinks like the word card's), whole or the
    /// layer does not fit.
    private static let answerTitleLinesSmall = 4
    /// The quiz answer's title, medium: the same, in the width of the row beside the buttons.
    private static let answerTitleLinesMedium = 2
    /// The most lines of the quiz answer's title in a family: a word 1 (it shrinks), a pattern 4 on small and 2 on medium (the views and render.swift
    /// both ask this).
    static func answerTitleLines(isWord: Bool, family: HomeFamily) -> Int {
        isWord ? 1 : (family == .small ? answerTitleLinesSmall : answerTitleLinesMedium)
    }
    /// "看答案" button: the pill's width (its height is `buttonSize`), fixed like the icon buttons. Its tap area is 20pt wider and taller
    /// (`buttonTapSize - buttonSize`), grown the same way as the icon's (CornerButton).
    static let revealWidth: CGFloat = 56
    /// The "看答案" pill's text: 12pt semibold, fixed like the pill itself (24pt high, `revealWidth` wide): at a bigger Dynamic Type size the three characters
    /// would no longer fit in it, and the button is a control, not reading text.
    static let revealTextSize: CGFloat = 12
    /// Small without Chinese: the example is the only text under the title, so it may take up to this many lines
    /// (tried from this many down to 1, the first that fits the height wins).
    static let smallExampleLinesWithoutChinese = 5
    /// Lock screen rectangular: text inset inside AccessoryWidgetBackground, so it never touches the backdrop's edge.
    static let accessoryInsetH: CGFloat = 8
    static let accessoryInsetV: CGFloat = 4
    /// Mac stand-in for AccessoryWidgetBackground's corner radius.
    static let accessoryCornerRadius: CGFloat = 12
    /// Mac stand-in for AccessoryWidgetBackground: a darkening translucent plate of this opacity.
    static let macAccessoryBackdropOpacity: Double = 0.28
    /// Rectangular (word / pattern) lock screen text shrinks a little before a layout gives way (never below
    /// minimumTextSize). The example widget does not shrink: its layouts write the sizes out (ExampleLayout).
    static let accessoryMinScale: CGFloat = 0.8
    /// Inline: the system picks the font and the width. The widget estimates with 15pt semibold in the SE's
    /// 214pt (the narrowest supported phone) to choose a shorter title (WidgetInline); render.swift checks it.
    static let inlineFontSize: CGFloat = 15
    static let inlineEstimateWidth: CGFloat = 214
    /// No text is drawn smaller than this, at any Dynamic Type size or shrink factor.
    static let minimumTextSize: CGFloat = 11

    /// minimumScaleFactor that never takes `points` below minimumTextSize.
    static func minimumScale(_ factor: CGFloat, at points: CGFloat) -> CGFloat {
        min(1, max(factor, minimumTextSize / points))
    }

    /// The factor a line may shrink by, when it must stay at least as large as `notBelow` (drawn unshrunk): the English
    /// rectangular title next to the explanation (the explanation never grows past its own size, so the title never ends
    /// up smaller than it). nil `notBelow`: `factor` as it is.
    static func minimumScale(_ factor: CGFloat, notBelow other: WidgetTextSize?, of size: WidgetTextSize, _ typeSize: DynamicTypeSize) -> CGFloat {
        guard let other else { return factor }
        return max(factor, other.points(typeSize) / size.points(typeSize))
    }

    /// Chinese fields (meaning, when, note, example zh) are laid out as Traditional Chinese (Taiwan),
    /// so 「……」 and CJK punctuation break the Chinese way.
    static let chineseLocale = Locale(identifier: "zh-Hant-TW")

    /// Small pattern layouts, tried in this order (plan §2 systemSmall ①–⑥). Every layout but ⑥ counts as
    /// fitting only when its whole title fits in its lines (WholeTitleLayout); ⑥ is ⑤ with the title cut.
    /// Patterns never show their example on small: when it repeats the title it adds nothing, and when it
    /// doesn't, its first line usually doesn't show the pattern either (`when` teaches more).
    static let smallPatternLayouts: [SmallLayout] = [
        SmallLayout(label: "①", title: .title, titleLines: 3, meaning: .body, meaningLines: 2, whenLines: 2),
        SmallLayout(label: "②", title: .title, titleLines: 3, meaning: .body, meaningLines: 2, whenLines: 1),
        SmallLayout(label: "③", title: .title, titleLines: 3, meaning: .body, meaningLines: 2),
        SmallLayout(label: "④", title: .bodyTitle, titleLines: 4, meaning: .body, meaningLines: 1),
        // The meaning shrinks with the title (compactMeaning), so the title stays the bigger of the two at any size
        SmallLayout(label: "⑤", title: .compactTitle, titleLines: 4, meaning: .compactMeaning, meaningLines: 1),
        SmallLayout(label: "⑥", title: .compactTitle, titleLines: 4, meaning: .compactMeaning, meaningLines: 1,
                    allowsCutTitle: true),
    ] + smallLastResortSteps(title: .compactTitle, from: 3, meaning: .compactMeaning, label: "⑥")

    /// A pattern's small layouts with Chinese hidden: the title as large as it fits (3 lines at the title size, then 4
    /// lines smaller, then smaller still) and under it the example's English. Tried in this order:
    /// 1. each title size with the example up to 5 lines down to 2 (the example is cut at that many lines);
    /// 2. each title size with the example on 1 line;
    /// 3. each title size alone;
    /// every layout with an example only counts as fitting when what shows of the example is more than the title's
    /// opening words (`skipsEchoedExample`: an example usually starts with the pattern, so a cut example would repeat the
    /// title; at least `WidgetEcho.minimumNewWords` new whole words must show, or the example is whole and not the title);
    /// then the title cut (④), and the last resorts that cut the title further.
    static let smallPatternLayoutsWithoutChinese: [SmallLayout] = {
        let tiers: [(label: String, title: WidgetTextSize, lines: Int, meaning: WidgetTextSize)] = [
            ("①", .title, 3, .body), ("②", .bodyTitle, 4, .body), ("③", .compactTitle, 4, .compactMeaning),
        ]
        func layout(_ t: (label: String, title: WidgetTextSize, lines: Int, meaning: WidgetTextSize), example lines: Int) -> SmallLayout {
            SmallLayout(label: "無中文 \(t.label)" + (lines > 0 ? " 例句 \(lines) 行" : ""), title: t.title, titleLines: t.lines,
                        meaning: t.meaning, meaningLines: 0, exampleLines: lines, skipsEchoedExample: lines > 0)
        }
        var layouts: [SmallLayout] = []
        for t in tiers { layouts += (2...smallExampleLinesWithoutChinese).reversed().map { layout(t, example: $0) } }
        for t in tiers { layouts.append(layout(t, example: 1)) }
        for t in tiers { layouts.append(layout(t, example: 0)) }
        layouts.append(SmallLayout(label: "無中文 ④", title: .compactTitle, titleLines: 4, meaning: .compactMeaning, meaningLines: 0,
                                   allowsCutTitle: true))
        return layouts + (1...3).reversed().map {
            SmallLayout(label: "無中文 退路 標題 \($0) 行", title: .compactTitle, titleLines: $0, meaning: .compactMeaning, meaningLines: 0,
                        allowsCutTitle: true)
        }
    }()

    /// A pattern's small layouts with the English explanation: the same title sizes as without Chinese, the explanation (at
    /// most `smallDefinitionLines` lines, shown whole) under the title where the meaning was, then the example in what is left.
    /// Tried in this order (T = title, D = explanation; whole / cut = may it be shown cut); the title whole in all but the last
    /// resorts, and no layout without an explanation while one line of it still fits:
    /// 1. each title size with the example up to 5 lines down to 2 (a cut example must not repeat the title, as without Chinese);
    /// 2. each title size with the example on 1 line;
    /// 3. each title size with the explanation alone (D whole, 3 lines);
    /// 4. each title size with D cut on 3 lines, then on 2 lines, then on 1 line (big Dynamic Type only);
    /// 5. the title cut (the smallest title size, 4 / 3 / 2 / 1 lines): each with D cut on 2 lines, then on 1 line;
    /// 6. each title size alone (T whole, no explanation);
    /// then the title cut with no explanation (④), and the last resorts that cut the title further, as without Chinese.
    static let smallPatternLayoutsEnglish: [SmallLayout] = {
        let tiers: [(label: String, title: WidgetTextSize, lines: Int, meaning: WidgetTextSize)] = [
            ("①", .title, 3, .body), ("②", .bodyTitle, 4, .body), ("③", .compactTitle, 4, .compactMeaning),
        ]
        func layout(_ t: (label: String, title: WidgetTextSize, lines: Int, meaning: WidgetTextSize), definition: Int, whole: Bool = true,
                    example lines: Int) -> SmallLayout {
            let label = "英文 \(t.label)" + (definition > 0 ? " 解釋 \(definition) 行" + (whole ? "" : "可截斷") : " 只有標題") + (lines > 0 ? " 例句 \(lines) 行" : "")
            return SmallLayout(label: label, title: t.title, titleLines: t.lines, meaning: t.meaning, meaningLines: definition,
                               exampleLines: lines, skipsEchoedExample: lines > 0, meaningMustBeWhole: definition > 0 && whole)
        }
        var layouts: [SmallLayout] = []
        for t in tiers { layouts += (2...smallExampleLinesWithoutChinese).reversed().map { layout(t, definition: smallDefinitionLines, example: $0) } }
        for t in tiers { layouts.append(layout(t, definition: smallDefinitionLines, example: 1)) }
        for t in tiers { layouts.append(layout(t, definition: smallDefinitionLines, example: 0)) }
        for lines in (1...smallDefinitionLines).reversed() {
            for t in tiers { layouts.append(layout(t, definition: lines, whole: false, example: 0)) }
        }
        // The title cut, the explanation kept: more title lines first, and with them more explanation lines first
        for titleLines in (1...4).reversed() {
            for definition in [2, 1] {
                layouts.append(SmallLayout(label: "英文 標題 \(titleLines) 行可截斷 解釋 \(definition) 行可截斷", title: .compactTitle, titleLines: titleLines,
                                           meaning: .compactMeaning, meaningLines: definition, allowsCutTitle: true))
            }
        }
        for t in tiers { layouts.append(layout(t, definition: 0, example: 0)) }
        layouts.append(SmallLayout(label: "英文 ④", title: .compactTitle, titleLines: 4, meaning: .compactMeaning, meaningLines: 0,
                                   allowsCutTitle: true))
        return layouts + (1...3).reversed().map {
            SmallLayout(label: "英文 退路 標題 \($0) 行", title: .compactTitle, titleLines: $0, meaning: .compactMeaning, meaningLines: 0,
                        allowsCutTitle: true)
        }
    }()

    /// Big Dynamic Type only: the last resort keeps giving up title lines (cut), then the meaning, so the
    /// text still stops above the button.
    static func smallLastResortSteps(title: WidgetTextSize, from lines: Int, meaning: WidgetTextSize, label: String) -> [SmallLayout] {
        (1...lines).reversed().map {
            SmallLayout(label: "\(label) 標題 \($0) 行", title: title, titleLines: $0, meaning: meaning, meaningLines: 1,
                        allowsCutTitle: true)
        } + [SmallLayout(label: "\(label) 只有標題", title: title, titleLines: 1, meaning: meaning, meaningLines: 0,
                         allowsCutTitle: true)]
    }

    /// The "換一則" button shows on iOS 17+; Mac renders draw a same-size stand-in.
    static var buttonsWork: Bool {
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

    /// The pieces of `text` a line may not break inside: characters joined by U+2060 (the data glues a short Chinese run, a closing mark and the ellipsis "…" to what is before
    /// it), and a run of non-Chinese characters (a Latin word); a space or a place between two Chinese characters with no joiner is a break. Spaces are not kept.
    static func unbreakablePieces(_ text: String) -> [String] {
        let joiner: Unicode.Scalar = "\u{2060}"
        func isChinese(_ s: Unicode.Scalar) -> Bool { (0x2E80...0xA4CF).contains(s.value) || (0xF900...0xFAFF).contains(s.value) || (0xFE30...0xFE4F).contains(s.value) || (0xFF00...0xFFEF).contains(s.value) || (0x3000...0x303F).contains(s.value) || s.value == 0x2026 }
        var pieces: [String] = [], current = String.UnicodeScalarView()
        let scalars = Array(text.unicodeScalars)
        for (i, s) in scalars.enumerated() {
            if s != " " { current.append(s) }
            guard i + 1 < scalars.count else { break }
            let next = scalars[i + 1]
            let breaks = s != joiner && next != joiner && (s == " " || next == " " || isChinese(s) || isChinese(next))
            if breaks, !current.isEmpty { pieces.append(String(current)); current = String.UnicodeScalarView() }
        }
        if !current.isEmpty { pieces.append(String(current)) }
        return pieces
    }

    /// A piece as its width is measured: every full-width punctuation mark and ellipsis counts as a whole ideograph. The line breaker gives them a whole
    /// character cell (the closing mark after 「我懂你的意思」 does not fit in 116pt although the piece alone measures 114pt, since a lone 「，」 is
    /// measured narrower than the cell it takes in a line).
    static func measuredPiece(_ piece: String) -> String {
        String(String.UnicodeScalarView(piece.unicodeScalars.map { s in
            (0x3000...0x303F).contains(s.value) || (0xFF00...0xFFEF).contains(s.value) || s.value == 0x2026 ? "好" : s
        }))
    }

    /// Whether `text` fits the inline estimate (inlineFontSize semibold within inlineEstimateWidth).
    static func inlineFits(_ text: String) -> Bool {
        inlineWidth(text) <= inlineEstimateWidth
    }

    static func inlineWidth(_ text: String) -> CGFloat {
        textWidth(text, points: inlineFontSize, weight: .semibold)
    }

    /// Width of one line of `text` in the system font.
    static func textWidth(_ text: String, points: CGFloat, weight: Font.Weight) -> CGFloat {
        #if os(iOS)
        let font = UIFont.systemFont(ofSize: points, weight: weight == .semibold ? .semibold : .regular)
        #else
        let font = NSFont.systemFont(ofSize: points, weight: weight == .semibold ? .semibold : .regular)
        #endif
        return (text as NSString).size(withAttributes: [.font: font]).width
    }

    /// Whether `example`, put on `lines` lines of `width` in regular `points` (greedy wrapping by whole words), shows
    /// no more than the opening words of `title` (`WidgetEcho`): what stays of a cut example repeats the title or has
    /// fewer than `WidgetEcho.minimumNewWords` new words, or a whole example is only the title. The cut keeps whole words and
    /// leaves room for the "…" on the last line. A conservative estimate (SwiftUI cuts inside a word), so a layout
    /// it passes shows at least as much.
    static func exampleEchoesTitle(example: String, title: String, lines: Int, width: CGFloat, points: CGFloat) -> Bool {
        func w(_ text: String) -> CGFloat { textWidth(text, points: points, weight: .regular) }
        let words = example.split(separator: " ").map(String.init)
        func place(lastLineWidth: CGFloat) -> (shown: [String], whole: Bool) {
            var shown: [String] = [], line = "", row = 1
            for word in words {
                let limit = row == lines ? lastLineWidth : width
                let candidate = line.isEmpty ? word : line + " " + word
                if w(candidate) <= limit { line = candidate; shown.append(word); continue }
                if row < lines, !line.isEmpty {
                    row += 1
                    if w(word) <= (row == lines ? lastLineWidth : width) { line = word; shown.append(word); continue }
                }
                return (shown, false)
            }
            return (shown, true)
        }
        if place(lastLineWidth: width).whole { return WidgetEcho.isEcho(shown: example, title: title, cut: false) }
        let stays = place(lastLineWidth: width - w("…")).shown.joined(separator: " ")
        return WidgetEcho.isEcho(shown: stays, title: title, cut: true)
    }
}

/// The widget's text sizes and weights. Each is an explicit iOS point size at the default Dynamic Type size (Large),
/// not a semantic font such as .body (those are ~25% smaller on macOS, so Mac renders would look roomier
/// than the phone), and grows with the user's text size like the iOS text style it stands for.
/// Three weights only: regular, semibold (titles; lock screen lines) and bold (lock screen titles).
/// render.swift measures text with NSFont at these same points and weights.
enum WidgetTextSize: Equatable {
    /// Headline, 17pt semibold
    case title
    /// Small pattern layout ④'s title: subheadline 15pt, semibold like every title
    case bodyTitle
    /// Subheadline, 15pt
    case body
    /// Small: the smallest pattern title, the title × patternTitleMinScale (0.8, 13.6pt at Large), semibold. Written
    /// out as a size because ViewThatFits sees only the height after lineLimit, and minimumScaleFactor shrinks by an
    /// amount it picks itself, so the layouts say which size applies (plan §2).
    case compactTitle
    /// Small: the meaning under compactTitle, 1pt smaller than it (never below minimumTextSize), so it stays
    /// smaller than the title at any Dynamic Type size (12.6pt at Large)
    case compactMeaning
    /// Footnote, 13pt
    case caption
    /// Chinese small / medium, one step under `.body` (subheadline 15pt): 14pt, the meaning's size on the small word layouts' last steps
    /// and on medium when the title shrinks to stage 3 or 4 (b2 does not shrink it; docs/plans/lockscreen-widget.md, "中文模式的文字不截斷"). Grows like subheadline.
    case bodySmall
    /// Chinese small / medium, one step under `.caption` (footnote 13pt): 12pt, the step the whole-sentence layouts shrink note / `when` /
    /// the example to. Grows like footnote; never below minimumTextSize.
    case captionSmall
    /// Example and quiz on the home screen, one step under `.bodyTitle` (subheadline 15pt semibold): 14pt semibold, the size their main text
    /// shrinks to before a line is given up (docs/plans/lockscreen-widget.md, "多種樣式"). Grows like subheadline.
    case bodyTitleSmall
    /// The iOS 16 quiz face's answer title under the question: `.caption` (footnote 13pt) in semibold, so the English title stands out from the
    /// regular example under it; `.captionTitleSmall` is one step down (12pt, as `.captionSmall`).
    case captionTitle
    case captionTitleSmall
    /// Rectangular lock screen title: footnote 13pt, bold (one weight heavier than the home screen, to read on
    /// any wallpaper)
    case accessoryTitle
    /// Rectangular lock screen lines: caption 1, 12pt, semibold
    case accessory
    /// The English explanation in the rectangular layouts whose title may shrink (1pt smaller than `accessory`, never below
    /// minimumTextSize): the title never ends up smaller than the explanation (RectangularLayout.compact)
    case accessoryCompact
    /// Example widget English: `base` points at Large (13 / 12 / 11, ExampleLayout), caption 1 scaling, bold like
    /// the left widget's title
    case exampleEn(CGFloat)
    /// Example widget Chinese: `base` points at Large (12 / 11), caption 1 scaling, semibold like the left widget's lines
    case exampleZh(CGFloat)

    var weight: Font.Weight {
        switch self {
        case .accessoryTitle, .exampleEn: return .bold
        case .title, .bodyTitle, .bodyTitleSmall, .captionTitle, .captionTitleSmall, .compactTitle, .accessory, .accessoryCompact, .exampleZh: return .semibold
        case .body, .caption, .compactMeaning, .bodySmall, .captionSmall: return .regular
        }
    }

    /// Points at a Dynamic Type size, never below WidgetLayout.minimumTextSize.
    func points(_ typeSize: DynamicTypeSize) -> CGFloat {
        let scaled: CGFloat
        switch self {
        case .title: scaled = DynamicTypeScale.points(17, .headline, typeSize)
        case .bodyTitle, .body: scaled = DynamicTypeScale.points(15, .subheadline, typeSize)
        case .compactTitle: scaled = WidgetTextSize.title.points(typeSize) * WidgetLayout.patternTitleMinScale
        case .compactMeaning: scaled = WidgetTextSize.compactTitle.points(typeSize) - 1
        case .caption, .captionTitle: scaled = DynamicTypeScale.points(13, .footnote, typeSize)
        case .bodySmall, .bodyTitleSmall: scaled = DynamicTypeScale.points(14, .subheadline, typeSize)
        case .captionSmall, .captionTitleSmall: scaled = DynamicTypeScale.points(12, .footnote, typeSize)
        case .accessoryTitle: scaled = DynamicTypeScale.points(13, .footnote, typeSize)
        case .accessory: scaled = DynamicTypeScale.points(12, .caption, typeSize)
        case .accessoryCompact: scaled = WidgetTextSize.accessory.points(typeSize) - 1
        case .exampleEn(let base), .exampleZh(let base): scaled = DynamicTypeScale.points(base, .caption, typeSize)
        }
        return max(scaled, WidgetLayout.minimumTextSize)
    }

    func font(_ typeSize: DynamicTypeSize) -> Font {
        .system(size: points(typeSize), weight: weight)
    }
}

/// How a point size grows with Dynamic Type: in step with the system font of its text style. iOS asks for
/// that font (UIFont.preferredFont) at the user's size, so the widget follows the system; macOS (render.swift)
/// uses Apple's published iOS Dynamic Type sizes (HIG, Typography › Specifications), which the iOS simulator
/// check (plan §4) found equal to it at every size. Not UIFontMetrics.scaledValue: in the simulator it scales
/// differently from the system fonts (caption 1 at AX3: 29.3 instead of 32) and would differ from the Mac renders.
enum DynamicTypeScale {
    /// Used text styles at xSmall, Small, Medium, Large, xLarge, xxLarge, xxxLarge, AX1 … AX5.
    static let table: [Font.TextStyle: [CGFloat]] = [
        .headline: [14, 15, 16, 17, 19, 21, 23, 28, 33, 40, 47, 53],
        .subheadline: [12, 13, 14, 15, 17, 19, 21, 25, 30, 36, 42, 49],
        .footnote: [12, 12, 12, 13, 15, 17, 19, 23, 27, 33, 38, 44],
        .caption: [11, 11, 11, 12, 14, 16, 18, 22, 26, 32, 37, 43],
    ]
    static let sizes: [DynamicTypeSize] = [
        .xSmall, .small, .medium, .large, .xLarge, .xxLarge, .xxxLarge,
        .accessibility1, .accessibility2, .accessibility3, .accessibility4, .accessibility5,
    ]
    /// Column of the default size (Large), where the base sizes are given.
    static let largeIndex = sizes.firstIndex(of: .large)!

    /// `base` (its size at Large) scaled like `style` from the HIG table.
    static func tablePoints(_ base: CGFloat, _ style: Font.TextStyle, _ typeSize: DynamicTypeSize) -> CGFloat {
        guard let row = table[style], let i = sizes.firstIndex(of: typeSize) else { return base }
        return base * row[i] / row[largeIndex]
    }

    static func points(_ base: CGFloat, _ style: Font.TextStyle, _ typeSize: DynamicTypeSize) -> CGFloat {
        #if os(iOS)
        let traits = UITraitCollection(preferredContentSizeCategory: UIContentSizeCategory(typeSize))
        let large = UITraitCollection(preferredContentSizeCategory: .large)
        let uiStyle = uiTextStyle(style)
        return base * UIFont.preferredFont(forTextStyle: uiStyle, compatibleWith: traits).pointSize
            / UIFont.preferredFont(forTextStyle: uiStyle, compatibleWith: large).pointSize
        #else
        return tablePoints(base, style, typeSize)
        #endif
    }

    #if os(iOS)
    static func uiTextStyle(_ style: Font.TextStyle) -> UIFont.TextStyle {
        switch style {
        case .headline: return .headline
        case .subheadline: return .subheadline
        case .footnote: return .footnote
        case .caption: return .caption1
        default: return .body
        }
    }
    #endif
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
    /// The "解釋" setting; English and hidden leave no Chinese on the screen (WidgetText).
    var explanation: WidgetExplanation = .chinese
    /// Quiz sizes: the answer is turned over (the entry's `showsAnswer`). Without working buttons (iOS 16) the quiz is the question with the
    /// answer under it, whatever this says.
    var quizShowsAnswer = false
    /// The buttons work (iOS 17+). render.swift's "無互動" run passes false to draw what iOS 16 shows.
    var interactive: Bool = WidgetLayout.buttonsWork
    /// Quiz sizes: the question on the screen (its position and item id), which the "看答案" button carries. nil in previews and on the Mac renders: the button then sends the slot "0|" (position 0, no item id), which reads back as nothing revealed, so the question stays.
    var quizSlot: QuizSlot? = nil

    var body: some View {
        content.widgetBackground(size)
    }

    private var quizCard: HomeCard { !interactive ? .both : (quizShowsAnswer ? .answer : .question) }

    @ViewBuilder private var content: some View {
        switch size {
        case .inline:
            // The word or pattern alone (a shorter cut when it is too wide): the system's one line has no room for more
            Text(verbatim: WidgetInline.title(for: item, fits: WidgetLayout.inlineFits))
        case .rectangular:
            NextItemTapArea { RectangularView(item: item, explanation: explanation) }
        case .example:
            NextItemTapArea { ExampleView(item: item, explanation: explanation) }
        case .small:
            SmallView(item: item, explanation: explanation)
        case .medium:
            MediumView(item: item, explanation: explanation)
        case .exampleSmall:
            HomeCardView(item: item, card: .example, family: .small, explanation: explanation, interactive: interactive)
        case .exampleMedium:
            HomeCardView(item: item, card: .example, family: .medium, explanation: explanation, interactive: interactive)
        case .quizSmall:
            HomeCardView(item: item, card: quizCard, family: .small, interactive: interactive, quizSlot: quizSlot)
        case .quizMedium:
            HomeCardView(item: item, card: quizCard, family: .medium, interactive: interactive, quizSlot: quizSlot)
        }
    }
}

// MARK: - Sizes

/// One accessoryRectangular layout. Every layout but the last resorts counts as fitting only when each of its
/// lines is shown whole (WholeTitleLayout), so ViewThatFits moves on instead of cutting text. A last resort may cut the title
/// (`allowsCutTitle`), the second line (`allowsCutMeaning`), or both; each line is judged by its own flag.
struct RectangularLayout {
    let label: String
    let titleLines: Int
    let meaningLines: Int
    /// Uses the lock screen's shorter title / meaning from build-widget-data.mjs.
    var short = false
    /// The title may be shown cut. Only the last resorts do (the English list also has layers that keep the title whole while the
    /// explanation is cut: see `candidates`).
    var allowsCutTitle = false
    /// The second line (the Chinese meaning, or the English explanation) may be shown cut.
    var allowsCutMeaning = false
    /// With the English explanation: the explanation is drawn 1pt smaller (WidgetTextSize.accessoryCompact), which is what lets the
    /// title shrink further while staying at least as large as it (the layouts before these keep the title at the explanation's size or more).
    var compact = false

    /// The size of the second line: the English explanation, or the Chinese meaning.
    var secondLine: WidgetTextSize { compact ? .accessoryCompact : .accessory }

    /// Any line of the layout may be shown cut.
    var allowsCut: Bool { allowsCutTitle || allowsCutMeaning }

    /// Title + meaning first; then 2-line title or meaning; then the
    /// same with the shorter texts (items that have them); the last resort cuts.
    /// Without Chinese ("解釋" 隱藏) only the title is left: it may take 1 to 3 lines.
    /// With the English explanation it stands where the meaning was (`meaningLines` are its lines; no shorter text, so the
    /// short set only has the short title): the same layouts in the same order, each also with the explanation 1pt smaller
    /// (`compact`) after the ones at its full size, so a long title may shrink more without ending up smaller than the
    /// explanation. After those whole layouts the last resorts are ordered so that no room is left unused (plan
    /// docs/plans/lockscreen-widget.md, English fallback order): the title whole comes first, the one with more explanation
    /// lines before the one with fewer; when the title has to be cut too, more title lines first, then more explanation lines;
    /// a layout that still has room for one line of explanation never gives way to one without any. Every last resort uses the
    /// short title and the explanation at the normal size (`.accessory`).
    static func candidates(for item: WidgetItem, explanation: WidgetExplanation = .chinese) -> [RectangularLayout] {
        let hasLockShort = WidgetText(item, explanation: explanation).hasLockShort
        func set(short: Bool) -> [RectangularLayout] {
            let s = short ? "短 " : ""
            switch explanation {
            case .hidden:
                return (1...3).map { RectangularLayout(label: s + "無中文 標題 \($0) 行", titleLines: $0, meaningLines: 0, short: short) }
            case .english:
                return [false, true].flatMap { compact -> [RectangularLayout] in
                    let c = compact ? "小字 " : ""
                    return [
                        RectangularLayout(label: s + "英文 " + c + "標題+解釋", titleLines: 1, meaningLines: 1, short: short, compact: compact),
                        RectangularLayout(label: s + "英文 " + c + "標題 2 行", titleLines: 2, meaningLines: 1, short: short, compact: compact),
                        RectangularLayout(label: s + "英文 " + c + "解釋 2 行", titleLines: 1, meaningLines: WidgetLayout.rectangularDefinitionLines,
                                          short: short, compact: compact),
                        RectangularLayout(label: s + "英文 " + c + "各 2 行", titleLines: 2, meaningLines: WidgetLayout.rectangularDefinitionLines,
                                          short: short, compact: compact),
                        RectangularLayout(label: s + "英文 " + c + "標題 3 行", titleLines: 3, meaningLines: 1, short: short, compact: compact),
                    ]
                }
            case .chinese:
                return [
                    RectangularLayout(label: s + "標題+中文", titleLines: 1, meaningLines: 1, short: short),
                    RectangularLayout(label: s + "標題 2 行", titleLines: 2, meaningLines: 1, short: short),
                    RectangularLayout(label: s + "中文 2 行", titleLines: 1, meaningLines: 2, short: short),
                    RectangularLayout(label: s + "各 2 行", titleLines: 2, meaningLines: 2, short: short),
                    RectangularLayout(label: s + "標題 3 行", titleLines: 3, meaningLines: 1, short: short),
                ]
            }
        }
        // The last resorts cut; the 2nd and 3rd only matter at big Dynamic Type sizes
        let last: [RectangularLayout]
        switch explanation {
        case .chinese:
            last = [
                RectangularLayout(label: "退路", titleLines: 2, meaningLines: 1, short: true, allowsCutTitle: true, allowsCutMeaning: true),
                RectangularLayout(label: "退路 1+1 行", titleLines: 1, meaningLines: 1, short: true, allowsCutTitle: true, allowsCutMeaning: true),
                RectangularLayout(label: "退路 只有標題", titleLines: 1, meaningLines: 0, short: true, allowsCutTitle: true, allowsCutMeaning: true),
            ]
        case .english:
            // The order (T = title, D = explanation; whole = shown whole, cut = may be cut): title whole with the most explanation
            // lines first; then the title cut too, more title lines first and with those more explanation lines first; the layout
            // without any explanation last. 3 title lines + 2 explanation lines (and 2 + 2) do not fit the container at any
            // checked size, so there is no layer for them.
            last = [
                RectangularLayout(label: "英文 退路 1+2", titleLines: 1, meaningLines: 2, short: true, allowsCutMeaning: true),
                RectangularLayout(label: "英文 退路 2+1 標題整段", titleLines: 2, meaningLines: 1, short: true, allowsCutMeaning: true),
                RectangularLayout(label: "英文 退路 3+1 標題整段", titleLines: 3, meaningLines: 1, short: true, allowsCutMeaning: true),
                RectangularLayout(label: "英文 退路", titleLines: 2, meaningLines: 1, short: true, allowsCutTitle: true, allowsCutMeaning: true),
                RectangularLayout(label: "英文 退路 1 可截+2", titleLines: 1, meaningLines: 2, short: true, allowsCutTitle: true, allowsCutMeaning: true),
                RectangularLayout(label: "英文 退路 1+1 行", titleLines: 1, meaningLines: 1, short: true, allowsCutTitle: true, allowsCutMeaning: true),
                RectangularLayout(label: "英文 退路 只有標題", titleLines: 1, meaningLines: 0, short: true, allowsCutTitle: true, allowsCutMeaning: true),
            ]
        case .hidden:
            last = [
                RectangularLayout(label: "無中文 退路", titleLines: 2, meaningLines: 0, short: true, allowsCutTitle: true, allowsCutMeaning: true),
                RectangularLayout(label: "無中文 退路 1 行", titleLines: 1, meaningLines: 0, short: true, allowsCutTitle: true, allowsCutMeaning: true),
            ]
        }
        return set(short: false) + (hasLockShort ? set(short: true) : []) + last
    }
}

struct RectangularView: View {
    let item: WidgetItem
    var explanation: WidgetExplanation = .chinese
    /// nil: RectangularLayout.candidates(for: item). render.swift passes one layout to measure it alone.
    var only: RectangularLayout? = nil

    var body: some View {
        ViewThatFits(in: .vertical) {
            ForEach(Array((only.map { [$0] } ?? RectangularLayout.candidates(for: item, explanation: explanation)).enumerated()), id: \.offset) { _, l in
                RectangularBody(item: item, layout: l, explanation: explanation)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(.horizontal, WidgetLayout.accessoryInsetH)
        .padding(.vertical, WidgetLayout.accessoryInsetV)
        .background(RectangularBackdrop())
    }
}

struct RectangularBody: View {
    let item: WidgetItem
    let layout: RectangularLayout
    var explanation: WidgetExplanation = .chinese

    var body: some View {
        let text = WidgetText(item, explanation: explanation)
        VStack(alignment: .leading, spacing: 0) {
            if let title = text.value(layout.short ? .lockTitle : .title, in: .rectangular) {
                // With the English explanation under it, the title never shrinks below the explanation's own size
                // (the lines are both semibold-or-bolder at nearly the same points, so a smaller title would read as the lesser line)
                let underExplanation = layout.meaningLines > 0 && text.value(.definition, in: .rectangular) != nil
                line(title, .accessoryTitle, lines: layout.titleLines, chinese: false, mayCut: layout.allowsCutTitle,
                     notBelow: underExplanation ? layout.secondLine : nil)
            }
            if layout.meaningLines > 0, let meaning = text.value(layout.short ? .lockMeaning : .meaning, in: .rectangular) {
                line(meaning, .accessory, lines: layout.meaningLines, chinese: true, mayCut: layout.allowsCutMeaning)
            }
            // The English explanation (no Chinese, so not laid out as Chinese); `value` gives it only with the 英文 setting
            if layout.meaningLines > 0, let definition = text.value(.definition, in: .rectangular) {
                line(definition, layout.secondLine, lines: layout.meaningLines, chinese: false, mayCut: layout.allowsCutMeaning)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    /// `mayCut`: this line may be shown cut (the title and the second line are told apart: `allowsCutTitle`, `allowsCutMeaning`);
    /// otherwise the layout only counts as fitting when the line is shown whole.
    private func line(_ text: String, _ size: WidgetTextSize, lines: Int, chinese: Bool, mayCut: Bool, notBelow: WidgetTextSize? = nil) -> AccessoryLine {
        AccessoryLine(text: text, size: size, lines: lines, chinese: chinese,
                      minScale: WidgetLayout.accessoryMinScale, mustBeWhole: !mayCut, notBelow: notBelow)
    }
}

/// One lock screen line. `mustBeWhole`: the line counts as fitting only when its whole text fits in `lines` at the
/// smallest size it may draw at (minimumScaleFactor shrinks one or more lines before cutting them), so
/// ViewThatFits moves on instead of showing it cut (WholeTitleLayout).
struct AccessoryLine: View {
    let text: String
    let size: WidgetTextSize
    let lines: Int
    let chinese: Bool
    /// 1: never shrinks (the example widget).
    let minScale: CGFloat
    let mustBeWhole: Bool
    /// The line never shrinks below this size's own points (at the current text size): the English title stays at least as
    /// large as the explanation under it.
    var notBelow: WidgetTextSize? = nil
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        let points = size.points(typeSize)
        let scale = WidgetLayout.minimumScale(WidgetLayout.minimumScale(minScale, notBelow: notBelow, of: size, typeSize), at: points)
        let shown = Text(verbatim: text)
            .font(.system(size: points, weight: size.weight))
            .lineLimit(lines)
            .minimumScaleFactor(scale)
            .truncationMode(.tail)
            .chineseTypesetting(chinese)
        wholeText(shown, text: text, probe: .system(size: points * scale, weight: size.weight), lines: lines,
                  mustBeWhole: mustBeWhole, chinese: chinese)
    }
}

/// `shown` (a Text of `text` with a line limit of `lines`) as it is, or, with `mustBeWhole`, inside a WholeTitleLayout with the
/// two hidden probes (the same text in `probe`, with and without the limit): when the unlimited one is taller, the text
/// would be cut, so ViewThatFits moves on to the next layout instead of showing it cut.
@ViewBuilder func wholeText<Shown: View>(_ shown: Shown, text: String, probe: Font, lines: Int, mustBeWhole: Bool,
                                         chinese: Bool = false) -> some View {
    if mustBeWhole {
        WholeTitleLayout {
            shown
            Text(verbatim: text).font(probe).lineLimit(lines).chineseTypesetting(chinese).hidden().accessibilityHidden(true)
            Text(verbatim: text).font(probe).lineLimit(nil).chineseTypesetting(chinese).hidden().accessibilityHidden(true)
        }
    } else {
        shown
    }
}

/// One layout of the example widget: the example's English and Chinese at written-out sizes (points at Large, grown
/// with Dynamic Type like caption 1), both shown in every layout but the very last resort. Every layout but the last
/// resorts counts as fitting only when both sentences are whole; the text never shrinks, so a layout either fits as
/// written or gives way.
struct ExampleLayout {
    let label: String
    let english: CGFloat
    let englishLines: Int
    let chinese: CGFloat
    let chineseLines: Int
    var allowsCut = false

    /// ① English 13pt ≤ 2 lines + Chinese 12pt ≤ 2 lines; ② 12 + 11, 2 lines each; ③ English 12pt ≤ 3 lines +
    /// Chinese 11pt 1 line; ④ 11 + 11, 3 + 1 lines. At the default text size the lock screen pool only has items
    /// that fit one of these (WidgetSnapshots/lock-screen-excluded.json `right`). The last resorts, for bigger text
    /// sizes only, cut: ④ as it is, then fewer English lines, then the English alone (at accessibility sizes one
    /// line of each no longer fits the widget's height, like the word / pattern widget's title-only last resort).
    static let candidates: [ExampleLayout] = [
        ExampleLayout(label: "①", english: 13, englishLines: 2, chinese: 12, chineseLines: 2),
        ExampleLayout(label: "②", english: 12, englishLines: 2, chinese: 11, chineseLines: 2),
        ExampleLayout(label: "③", english: 12, englishLines: 3, chinese: 11, chineseLines: 1),
        ExampleLayout(label: "④", english: 11, englishLines: 3, chinese: 11, chineseLines: 1),
        ExampleLayout(label: "退路", english: 11, englishLines: 3, chinese: 11, chineseLines: 1, allowsCut: true),
        ExampleLayout(label: "退路 2+1 行", english: 11, englishLines: 2, chinese: 11, chineseLines: 1, allowsCut: true),
        ExampleLayout(label: "退路 1+1 行", english: 11, englishLines: 1, chinese: 11, chineseLines: 1, allowsCut: true),
        ExampleLayout(label: "退路 只有英文", english: 11, englishLines: 1, chinese: 11, chineseLines: 0, allowsCut: true),
    ]

    /// Chinese hidden ("顯示中文" off): the English alone, 13pt up to 3 lines, then 12pt and 11pt; the last resorts cut
    /// (bigger text sizes only, like the ones above).
    static let candidatesWithoutChinese: [ExampleLayout] = [
        ExampleLayout(label: "無中文 ①", english: 13, englishLines: 3, chinese: 12, chineseLines: 0),
        ExampleLayout(label: "無中文 ②", english: 12, englishLines: 3, chinese: 11, chineseLines: 0),
        ExampleLayout(label: "無中文 ③", english: 11, englishLines: 3, chinese: 11, chineseLines: 0),
        ExampleLayout(label: "無中文 ④", english: 11, englishLines: 4, chinese: 11, chineseLines: 0),
        ExampleLayout(label: "無中文 退路", english: 11, englishLines: 4, chinese: 11, chineseLines: 0, allowsCut: true),
        ExampleLayout(label: "無中文 退路 3 行", english: 11, englishLines: 3, chinese: 11, chineseLines: 0, allowsCut: true),
        ExampleLayout(label: "無中文 退路 2 行", english: 11, englishLines: 2, chinese: 11, chineseLines: 0, allowsCut: true),
        ExampleLayout(label: "無中文 退路 1 行", english: 11, englishLines: 1, chinese: 11, chineseLines: 0, allowsCut: true),
    ]

    /// The example widget has no English explanation: `.english` (never given to it) reads as `.chinese`
    /// (WidgetExplanation.forExampleWidget).
    static func candidates(explanation: WidgetExplanation) -> [ExampleLayout] {
        explanation.forExampleWidget.showsChinese ? candidates : candidatesWithoutChinese
    }
}

/// The example widget (ChatMateExampleWidget): the same item as the word / pattern widget beside it, as its example
/// sentence (`lockExample`: the shorter one written for the lock screen, else the example) and the Chinese.
/// Same backdrop, insets and top-leading alignment as RectangularView, so the first lines of the two line up side by side.
struct ExampleView: View {
    let item: WidgetItem
    var explanation: WidgetExplanation = .chinese
    /// nil: ExampleLayout.candidates(explanation:). render.swift passes one layout to measure it alone.
    var only: ExampleLayout? = nil

    var body: some View {
        ViewThatFits(in: .vertical) {
            ForEach(Array((only.map { [$0] } ?? ExampleLayout.candidates(explanation: explanation)).enumerated()), id: \.offset) { _, l in
                ExampleBody(item: item, layout: l, explanation: explanation)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(.horizontal, WidgetLayout.accessoryInsetH)
        .padding(.vertical, WidgetLayout.accessoryInsetV)
        .background(RectangularBackdrop())
    }
}

struct ExampleBody: View {
    let item: WidgetItem
    let layout: ExampleLayout
    var explanation: WidgetExplanation = .chinese

    var body: some View {
        // WidgetText reads `.english` as `.chinese` for this size (the example widget has no English option)
        let text = WidgetText(item, explanation: explanation)
        VStack(alignment: .leading, spacing: 0) {
            if let en = text.value(.lockExampleEn, in: .example) {
                AccessoryLine(text: en, size: .exampleEn(layout.english), lines: layout.englishLines,
                              chinese: false, minScale: 1, mustBeWhole: !layout.allowsCut)
            }
            if layout.chineseLines > 0, let zh = text.value(.lockExampleZh, in: .example) {
                AccessoryLine(text: zh, size: .exampleZh(layout.chinese), lines: layout.chineseLines,
                              chinese: true, minScale: 1, mustBeWhole: !layout.allowsCut)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// The rectangular widget's translucent backdrop, so the text reads on a light wallpaper too
/// (AccessoryWidgetBackground). The text keeps accessoryInsetH / V from its edges.
private struct RectangularBackdrop: View {
    var body: some View {
        #if os(iOS)
        AccessoryWidgetBackground()
        #else
        // Mac renders: AccessoryWidgetBackground draws nothing outside a widget, so an approximate stand-in
        // (a darkening translucent plate; the real one is a system material)
        RoundedRectangle(cornerRadius: WidgetLayout.accessoryCornerRadius, style: .continuous)
            .fill(Color.black.opacity(WidgetLayout.macAccessoryBackdropOpacity))
        #endif
    }
}

/// One systemSmall layout: text sizes and line limits written out (no scaling decides the fit).
/// Sizes grow with Dynamic Type; bigger text simply makes the fuller layouts stop fitting.
struct SmallLayout {
    let label: String
    let title: WidgetTextSize
    let titleLines: Int
    let meaning: WidgetTextSize
    let meaningLines: Int
    var whenLines = 0
    var exampleLines = 0
    /// An example that would show only the title's opening words (or fewer than 2 new words) does not count as fitting
    /// (the next layout is tried instead): see WidgetLayout.smallPatternLayoutsWithoutChinese.
    var skipsEchoedExample = false
    /// Only the last resort may show a cut title; the others give way to the next layout instead.
    var allowsCutTitle = false
    /// With the English explanation: the explanation (`meaning`'s size, `meaningLines` lines) counts as fitting only when all of
    /// it is shown, so ViewThatFits moves on instead of cutting it; false only in the layouts that may cut it (3, 2 or 1 lines).
    var meaningMustBeWhole = false
    /// Chinese ("解釋" 中文) only: the whole-sentence layouts. The Chinese meaning, `when` and the example each count as fitting only
    /// when shown whole (WholeTitleLayout; `meaningLines`, `whenLines`, `exampleLines` are the most lines each may take), so ViewThatFits
    /// moves on to a shorter text, a smaller size or a dropped line instead of cutting (plan: 中文模式先換短、再縮字、再拿掉次要行,
    /// 最後才截斷). Off in every other layout, which keeps the English and hidden screens as they were.
    var wholeSentences = false
    /// The example is the item's own lock screen sentence (`lockExample`), not the full one.
    var exampleIsLock = false
    /// The sizes of the example and of `when` (the whole-sentence layouts shrink them one step: WidgetTextSize.captionSmall).
    var exampleSize: WidgetTextSize = .caption
    var whenSize: WidgetTextSize = .caption

    /// The example sentence the layout draws (nil: none): what the speaker says for a pattern without a title that reads as a sentence.
    var spokenSource: WidgetText.SpokenSource? { exampleLines > 0 ? (exampleIsLock ? .ownExample : .fullExample) : nil }

    /// A word's whole-sentence layouts (Chinese): the meaning whole on 2 lines, the example the full sentence, then the item's own shorter one
    /// (`hasOwnLock`), at the normal size; then the same with the example one step smaller (WidgetTextSize.captionSmall, the meaning keeps its
    /// size); then the meaning one step smaller too (3 lines) with the small example; then no example (the meaning on 2 lines), then no example with
    /// the meaning one step smaller on 3 lines.
    static func wholeWordLayouts(hasOwnLock: Bool) -> [SmallLayout] {
        func layout(_ label: String, smallExample: Bool, smallMeaning: Bool, example: Int, lock: Bool = false) -> SmallLayout {
            SmallLayout(label: "整句 " + label, title: .title, titleLines: 1, meaning: smallMeaning ? .bodySmall : .body, meaningLines: smallMeaning ? 3 : 2,
                        exampleLines: example, wholeSentences: true, exampleIsLock: lock, exampleSize: smallExample ? .captionSmall : .caption)
        }
        var layouts: [SmallLayout] = []
        for (prefix, smallExample, smallMeaning) in [("", false, false), ("小字 ", true, false), ("意思小一階 ", true, true)] {
            layouts.append(layout(prefix + "例句", smallExample: smallExample, smallMeaning: smallMeaning, example: WidgetLayout.smallWordExampleLines))
            if hasOwnLock {
                layouts.append(layout(prefix + "鎖定例句", smallExample: smallExample, smallMeaning: smallMeaning, example: WidgetLayout.smallWordExampleLines, lock: true))
            }
        }
        layouts.append(layout("無例句", smallExample: false, smallMeaning: false, example: 0))
        layouts.append(layout("意思小一階 無例句", smallExample: true, smallMeaning: true, example: 0))
        return layouts
    }

    /// A pattern's whole-sentence layouts (Chinese): the title sizes of the other pattern layouts (title whole), the meaning whole (2 lines;
    /// 3 lines in the smallest), with `when` whole first (shrinking the title before `when` goes), then without it. A pattern never shows its
    /// example on small (the existing design). `when` takes up to 3 lines (not the 2 of the medium widget): with no example, it is the only teaching
    /// sentence a pattern has on small, so it may use all the height the title and meaning leave before it is dropped; ViewThatFits picks 3
    /// lines only when they fit whole, and the shorter `when` texts simply take fewer.
    static let wholePatternLayouts: [SmallLayout] = {
        let tiers: [(label: String, title: WidgetTextSize, lines: Int, meaning: WidgetTextSize, meaningLines: Int, when: WidgetTextSize)] = [
            ("①", .title, 3, .body, 2, .caption), ("②", .bodyTitle, 4, .body, 2, .caption),
            ("③", .compactTitle, 4, .compactMeaning, 3, .captionSmall),
        ]
        return [3, 0].flatMap { whenLines in
            tiers.map { t in
                SmallLayout(label: "整句 \(t.label)" + (whenLines > 0 ? " 含 when" : " 無 when"), title: t.title, titleLines: t.lines,
                            meaning: t.meaning, meaningLines: t.meaningLines, whenLines: whenLines, wholeSentences: true, whenSize: t.when)
            }
        }
    }()

    /// From fullest to barest; ViewThatFits shows the first that fits, and the last one even when nothing does.
    /// A word: title 1 line (shrinks to fit the width), meaning 2 lines, example 3, then 2, then 1 lines, then
    /// no example, then meaning 1 line; the last resort repeats that with the title allowed to be cut.
    /// A pattern: WidgetLayout.smallPatternLayouts.
    /// Without Chinese ("解釋" 隱藏) the meaning and `when` are gone: a word and a pattern keep their title and example
    /// (up to WidgetLayout.smallExampleLinesWithoutChinese lines; WidgetLayout.smallPatternLayoutsWithoutChinese).
    /// With the English explanation it stands where the meaning was (up to WidgetLayout.smallDefinitionLines lines, whole),
    /// the example takes what is left: a word's layouts are example 5 down to 1 lines, no example (the explanation whole), then the
    /// explanation cut on 3, 2 and 1 lines, then 1 line with the title cut too, the title alone, the last resort that cuts the
    /// title and has no explanation; a pattern's WidgetLayout.smallPatternLayoutsEnglish.
    static func candidates(for item: WidgetItem, explanation: WidgetExplanation = .chinese) -> [SmallLayout] {
        if explanation == .english {
            guard item.isWord else { return WidgetLayout.smallPatternLayoutsEnglish }
            let lines = WidgetLayout.smallDefinitionLines
            let withExample = (1...WidgetLayout.smallExampleLinesWithoutChinese).reversed().map {
                SmallLayout(label: "英文 解釋 \(lines) 行 例句 \($0) 行", title: .title, titleLines: 1, meaning: .body, meaningLines: lines,
                            exampleLines: $0, meaningMustBeWhole: true)
            }
            return withExample + [
                SmallLayout(label: "英文 解釋 \(lines) 行", title: .title, titleLines: 1, meaning: .body, meaningLines: lines,
                            meaningMustBeWhole: true),
                SmallLayout(label: "英文 解釋 \(lines) 行可截斷", title: .title, titleLines: 1, meaning: .body, meaningLines: lines),
                SmallLayout(label: "英文 解釋 2 行可截斷", title: .title, titleLines: 1, meaning: .body, meaningLines: 2),
                SmallLayout(label: "英文 解釋 1 行可截斷", title: .title, titleLines: 1, meaning: .body, meaningLines: 1),
                SmallLayout(label: "英文 標題可截斷 解釋 1 行可截斷", title: .title, titleLines: 1, meaning: .body, meaningLines: 1, allowsCutTitle: true),
                SmallLayout(label: "英文 只有標題", title: .title, titleLines: 1, meaning: .body, meaningLines: 0),
                SmallLayout(label: "英文 退路", title: .title, titleLines: 1, meaning: .body, meaningLines: 0, allowsCutTitle: true),
            ]
        }
        if explanation == .hidden {
            guard item.isWord else { return WidgetLayout.smallPatternLayoutsWithoutChinese }
            let withExample = (1...WidgetLayout.smallExampleLinesWithoutChinese).reversed().map {
                SmallLayout(label: "無中文 例句 \($0) 行", title: .title, titleLines: 1, meaning: .body, meaningLines: 0, exampleLines: $0)
            }
            return withExample + [
                SmallLayout(label: "無中文 只有標題", title: .title, titleLines: 1, meaning: .body, meaningLines: 0),
                SmallLayout(label: "無中文 退路", title: .title, titleLines: 1, meaning: .body, meaningLines: 0, allowsCutTitle: true),
            ]
        }
        // Chinese: the whole-sentence layouts first, the older ones that may cut (big Dynamic Type) after them
        guard item.isWord else { return SmallLayout.wholePatternLayouts + WidgetLayout.smallPatternLayouts }
        let whole = SmallLayout.wholeWordLayouts(hasOwnLock: WidgetText(item, explanation: explanation).hasOwnLockExample)
        let withExample = (1...WidgetLayout.smallWordExampleLines).reversed().map {
            SmallLayout(label: "例句 \($0) 行", title: .title, titleLines: 1, meaning: .body, meaningLines: 2, exampleLines: $0)
        }
        return whole + withExample + [
            SmallLayout(label: "無例句", title: .title, titleLines: 1, meaning: .body, meaningLines: 2),
            SmallLayout(label: "中文 1 行", title: .title, titleLines: 1, meaning: .body, meaningLines: 1),
            SmallLayout(label: "退路", title: .title, titleLines: 1, meaning: .body, meaningLines: 1, allowsCutTitle: true),
            SmallLayout(label: "退路 只有標題", title: .title, titleLines: 1, meaning: .body, meaningLines: 0, allowsCutTitle: true),
        ]
    }

    /// The title's minimumScaleFactor: words shrink to fit one line, patterns a little (plan §2).
    func titleMinimumScale(isWord: Bool, _ typeSize: DynamicTypeSize) -> CGFloat {
        WidgetLayout.minimumScale(isWord ? WidgetLayout.wordTitleMinScale : WidgetLayout.patternTitleMinScale,
                                  at: title.points(typeSize))
    }
}

struct SmallView: View {
    let item: WidgetItem
    var explanation: WidgetExplanation = .chinese
    /// nil: SmallLayout.candidates(for: item). render.swift passes a single layout to draw that one alone.
    var layouts: [SmallLayout]? = nil

    var body: some View {
        ViewThatFits(in: .vertical) {
            ForEach(Array((layouts ?? SmallLayout.candidates(for: item, explanation: explanation)).enumerated()), id: \.offset) { _, l in
                // The buttons are in each layout, not over the card: the speaker says what this layout draws (see WordCardButtons). The frame makes the layout as big
                // as the card (its height to ViewThatFits is still its own), so the buttons sit in the card's corner
                SmallBody(item: item, layout: l, explanation: explanation)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                    .overlay(alignment: .bottomTrailing) { WordCardButtons(item: item, corner: .bottomTrailing, drawnExample: l.spokenSource) }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(WidgetLayout.selfPadding)
    }
}

/// The word card's buttons (small and medium): "換一則" in the corner and the speaker inside it. The speaker says the item's title; a pattern without a title that reads
/// as a sentence says the example the layer draws (`drawnExample`, nil when it draws none: then the item's own shorter example).
struct WordCardButtons: View {
    let item: WidgetItem
    let corner: ButtonCorner
    let drawnExample: WidgetText.SpokenSource?

    var body: some View {
        CornerButtons(WidgetLayout.wordCardButtons(speaking: Self.spokenText(item, drawnExample: drawnExample)), corner: corner)
    }

    /// What the speaker says (render.swift checks it against what the layouts draw).
    static func spokenText(_ item: WidgetItem, drawnExample: WidgetText.SpokenSource?) -> String {
        WidgetText(item).spokenText(for: .title, drawnExample: drawnExample)
    }
}

struct SmallBody: View {
    let item: WidgetItem
    let layout: SmallLayout
    var explanation: WidgetExplanation = .chinese
    @Environment(\.dynamicTypeSize) private var typeSize

    private var text: WidgetText { WidgetText(item, explanation: explanation) }
    private var titleString: String { text.value(.title, in: .small) ?? "" }

    var body: some View {
        VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
            // Height goes to the title first, then the meaning, then `when` / the example
            title.layoutPriority(2)
            if layout.meaningLines > 0, let meaning = text.value(.meaning, in: .small) {
                let shown = Text(verbatim: meaning)
                    .font(layout.meaning.font(typeSize))
                    .lineLimit(layout.meaningLines)
                    .truncationMode(.tail)
                    .chineseTypesetting()
                wholeText(shown, text: meaning, probe: layout.meaning.font(typeSize), lines: layout.meaningLines,
                          mustBeWhole: layout.wholeSentences, chinese: true)
                    .layoutPriority(1)
            }
            // The English explanation, where the meaning was (`value` gives it only with the 英文 setting)
            if layout.meaningLines > 0, let definition = text.value(.definition, in: .small) {
                definitionText(definition).layoutPriority(1)
            }
            if layout.whenLines > 0, let when = text.value(.teaching, in: .small) {
                let shown = Text(verbatim: when)
                    .font(layout.whenSize.font(typeSize))
                    .lineLimit(layout.whenLines)
                    .truncationMode(.tail)
                    .chineseTypesetting()
                wholeText(shown, text: when, probe: layout.whenSize.font(typeSize), lines: layout.whenLines,
                          mustBeWhole: layout.wholeSentences, chinese: true)
            }
            if layout.exampleLines > 0, let example = text.value(layout.exampleIsLock ? .lockExampleEn : .exampleEn, in: .small) {
                let shown = Text(verbatim: example)
                    .font(layout.exampleSize.font(typeSize))
                    .lineLimit(layout.exampleLines)
                    .truncationMode(.tail)
                if layout.wholeSentences {
                    wholeText(shown, text: example, probe: layout.exampleSize.font(typeSize), lines: layout.exampleLines, mustBeWhole: true)
                } else if layout.skipsEchoedExample {
                    let points = WidgetTextSize.caption.points(typeSize)
                    EchoedExampleLayout(echoes: { WidgetLayout.exampleEchoesTitle(example: example, title: titleString, lines: layout.exampleLines, width: $0, points: points) }) {
                        shown
                    }
                } else {
                    shown
                }
            }
            // Keeps the text above the bottom-right button (a full-width row the button's height), so a long
            // example never runs under it
            if WidgetLayout.buttonsWork {
                Color.clear.frame(height: WidgetLayout.buttonSize)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    /// The explanation in `layout.meaning`'s size and `meaningLines` lines. `meaningMustBeWhole`: the same text with and without
    /// the limit, taller without it means it would be cut, so ViewThatFits moves on (WholeTitleLayout).
    @ViewBuilder private func definitionText(_ definition: String) -> some View {
        let shown = Text(verbatim: definition)
            .font(layout.meaning.font(typeSize))
            .lineLimit(layout.meaningLines)
            .truncationMode(.tail)
        wholeText(shown, text: definition, probe: .system(size: layout.meaning.points(typeSize), weight: layout.meaning.weight),
                  lines: layout.meaningLines, mustBeWhole: layout.meaningMustBeWhole)
    }

    @ViewBuilder private var title: some View {
        if layout.allowsCutTitle {
            titleText
        } else {
            // The probes: the title at the smallest size it may draw at, with and without the limit. A word: shrunk
            // to its minimum scale (one line). A pattern: full size, a stricter test than its 0.8 minimum scale
            // (minimumScaleFactor would shrink its lines too), so a layout that counts as fitting draws it unshrunk.
            let probePoints = item.isWord
                ? layout.title.points(typeSize) * layout.titleMinimumScale(isWord: true, typeSize)
                : layout.title.points(typeSize)
            WholeTitleLayout {
                titleText
                probe(points: probePoints, lines: layout.titleLines)
                probe(points: probePoints, lines: nil)
            }
        }
    }

    /// Accentable: on the tinted home screen the title takes the tint color, the rest stays white.
    private var titleText: some View {
        Text(verbatim: titleString)
            .font(layout.title.font(typeSize))
            .lineLimit(layout.titleLines)
            .minimumScaleFactor(layout.titleMinimumScale(isWord: item.isWord, typeSize))
            .truncationMode(.tail)
            .widgetAccentable()
    }

    private func probe(points: CGFloat, lines: Int?) -> some View {
        Text(verbatim: titleString)
            .font(.system(size: points, weight: layout.title.weight))
            .lineLimit(lines)
            .hidden()
            .accessibilityHidden(true)
    }
}

/// Draws the first subview (the title with its line limit). ViewThatFits only sees a Text's height after
/// lineLimit, so a title cut at its limit would still "fit". The second and third subviews are hidden probes:
/// the title at the smallest size it may draw at, with and without the line limit. When the unlimited one is
/// taller the title would be cut, so this reports a height nothing fits in and ViewThatFits moves on.
struct WholeTitleLayout: Layout {
    static let unfittableHeight: CGFloat = 100_000

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let shown = subviews[0].sizeThatFits(proposal)
        // Only judge at a real width: stacks also probe with 0 and infinity, where the comparison means nothing
        guard let width = proposal.width, width > 0, width.isFinite else { return shown }
        let unlimited = ProposedViewSize(width: width, height: nil)
        let cut = subviews[2].sizeThatFits(unlimited).height > subviews[1].sizeThatFits(unlimited).height + 0.5
        return cut ? CGSize(width: shown.width, height: Self.unfittableHeight) : shown
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        for subview in subviews {
            subview.place(at: bounds.origin, anchor: .topLeading,
                          proposal: ProposedViewSize(width: bounds.width, height: bounds.height))
        }
    }
}

/// Draws its first subview (a text). The other subviews are hidden one-line copies of the pieces of that text a line may not break inside: when one is wider
/// than the width offered, a line would have to break inside it, so this reports a height nothing fits in and ViewThatFits moves on (like OneRowLayout).
struct UnbreakablePiecesLayout: Layout {
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let shown = subviews[0].sizeThatFits(proposal)
        guard let width = proposal.width, width > 0, width.isFinite else { return shown }
        let tooWide = subviews.dropFirst().contains { $0.sizeThatFits(.unspecified).width > width + 0.5 }
        return tooWide ? CGSize(width: shown.width, height: WholeTitleLayout.unfittableHeight) : shown
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        for subview in subviews {
            subview.place(at: bounds.origin, anchor: .topLeading, proposal: ProposedViewSize(width: bounds.width, height: bounds.height))
        }
    }
}

/// Draws its one subview (an example). When `echoes(width)` says the example, cut at that width and its line limit, shows
/// no more than the title's opening words, it reports a height nothing fits in, so ViewThatFits moves on (like WholeTitleLayout).
struct EchoedExampleLayout: Layout {
    let echoes: (CGFloat) -> Bool

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let shown = subviews[0].sizeThatFits(proposal)
        guard let width = proposal.width, width > 0, width.isFinite else { return shown }
        return echoes(width) ? CGSize(width: shown.width, height: WholeTitleLayout.unfittableHeight) : shown
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        subviews[0].place(at: bounds.origin, anchor: .topLeading,
                          proposal: ProposedViewSize(width: bounds.width, height: bounds.height))
    }
}

struct MediumView: View {
    let item: WidgetItem
    var explanation: WidgetExplanation = .chinese
    /// nil: MediumView.variants(for: item). render.swift passes one variant to measure it alone.
    var only: MediumVariant? = nil

    var body: some View {
        ViewThatFits(in: .vertical) {
            ForEach(Array((only.map { [$0] } ?? Self.variants(for: item, explanation: explanation)).enumerated()), id: \.offset) { _, v in
                // The buttons are in each variant, not over the card: the speaker says what this variant draws (see WordCardButtons); the frame as in SmallView
                MediumBody(item: item, variant: v, explanation: explanation)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                    .overlay(alignment: .topTrailing) {
                        WordCardButtons(item: item, corner: .topTrailing, drawnExample: v.drawnExample(WidgetText(item, explanation: explanation)))
                    }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(WidgetLayout.selfPadding)
    }

    /// From fullest to barest; ViewThatFits shows the first that fits the height.
    /// Patterns shorten `when` to 1 line, then drop it, so ✓ and the example stay; words drop the
    /// example's Chinese, then shorten the teaching line, then drop it. All of these keep 8pt between
    /// groups; then three fall-backs for small screens and big Dynamic Type follow: the barest layout again with 4pt
    /// between groups, then the 3rd group cut to one line (the example's English, or only ✓ right), then title and
    /// meaning alone.
    /// Without Chinese ("顯示中文" off) there is no meaning, no Chinese example and no `when` / note: a word keeps its
    /// collocations as the teaching line (when it has any), a pattern whose mistake has no Chinese shows ✗ ✓ and then the
    /// English example (`.full`; `.englishOnly` is then ✗ ✓ alone), any other item the English example. The English example
    /// first gets 2 lines, then 1. The collocations line shows both phrases whole (2 lines, then 1), then the first phrase
    /// whole, then the first phrase cut, then no teaching line.
    /// With the English explanation ("解釋" 英文) the fields are the ones without Chinese, and the explanation stands where the
    /// meaning was: up to `mediumDefinitionLines` lines, whole, in every variant of that list; then three more at the end, for
    /// big Dynamic Type, all on the barest variant: the explanation on 2 lines that may be cut, on 1 line that may be cut,
    /// then no explanation (the title alone). The medium title is 1 line and cut by design, so it is not a layer of its own.
    static func variants(for item: WidgetItem, explanation: WidgetExplanation = .chinese) -> [MediumVariant] {
        let showChinese = explanation.showsChinese
        let text = WidgetText(item, explanation: explanation)
        var specs: [MediumVariant] = []
        func add(_ teachingLines: Int, _ example: MediumVariant.Example, english: Int = 1, firstPhraseOnly: Bool = false,
                 whole: Bool = false) {
            specs.append(MediumVariant(teachingLines: teachingLines, example: example, groupSpacing: WidgetLayout.groupSpacing,
                                       englishLines: english, teachingFirstPhraseOnly: firstPhraseOnly, teachingMustBeWhole: whole))
        }
        if !showChinese {
            if text.mistake != nil {
                add(0, .full, english: 2)
                add(0, .full)
                add(0, .englishOnly)
            } else if text.teaching == nil {
                add(0, .englishOnly, english: 2)
                add(0, .englishOnly)
            } else {
                for (lines, first, whole) in [(2, false, true), (1, false, true), (1, true, true), (1, true, false)] {
                    add(lines, .englishOnly, english: 2, firstPhraseOnly: first, whole: whole)
                    add(lines, .englishOnly, firstPhraseOnly: first, whole: whole)
                }
                add(0, .englishOnly, english: 2)
                add(0, .englishOnly)
            }
        } else if item.isWord {
            if text.teaching == nil {
                add(0, .full)
                add(0, .englishOnly)
            } else {
                add(2, .full)
                add(2, .englishOnly)
                add(1, .englishOnly)
                add(0, .englishOnly)
            }
        } else {
            add(2, .full)
            add(1, .full)
            add(0, .full)
        }
        let barest = specs[specs.count - 1]
        func tight(_ v: MediumVariant, teachingLines: Int? = nil, example: MediumVariant.Example? = nil) -> MediumVariant {
            MediumVariant(teachingLines: teachingLines ?? v.teachingLines, example: example ?? v.example,
                          groupSpacing: WidgetLayout.groupSpacingTight, englishLines: example == nil ? v.englishLines : 1,
                          teachingFirstPhraseOnly: v.teachingFirstPhraseOnly, teachingMustBeWhole: v.teachingMustBeWhole)
        }
        let all = specs + [tight(barest), tight(barest, teachingLines: 0, example: .oneLine), tight(barest, teachingLines: 0, example: MediumVariant.Example.none)]
        // Chinese: the whole-sentence ladder first, the older variants (which may cut; big Dynamic Type) after it
        guard explanation == .english else { return showChinese ? wholeSentenceLadder(for: item) + all : all }
        func with(_ v: MediumVariant, definitionLines: Int, whole: Bool) -> MediumVariant {
            var copy = v
            copy.definitionLines = definitionLines
            copy.definitionMustBeWhole = whole
            return copy
        }
        let alone = all[all.count - 1]
        return all.map { with($0, definitionLines: WidgetLayout.mediumDefinitionLines, whole: true) }
            + [with(alone, definitionLines: WidgetLayout.mediumDefinitionLines, whole: false),
               with(alone, definitionLines: 1, whole: false), with(alone, definitionLines: 0, whole: false)]
    }
}

extension MediumView {
    /// The Chinese medium ladder (docs/plans/lockscreen-widget.md, "中文模式的文字不截斷"): every variant shows each of its sentences whole
    /// (WholeTitleLayout) or leaves the line out, so the first one that fits the height is shown and nothing is cut. Outer loop: the
    /// title row (1: title and phonetic on one row; 2: the phonetic dropped; 3: the title one size smaller; 4: that on 2 lines; a pattern has
    /// no phonetic and starts at 2), inner loop: the content layers, fullest first (the title stage comes first: the whole content with a
    /// smaller title beats less content with a big one only when the row did not fit; a later stage can hold more, since stages 3 and 4 shrink the
    /// meaning too, but the title stage still comes first):
    ///   a  teaching (note / `when`) whole + the example whole (+ its Chinese when that fits whole, else without it)
    ///   b  the same with the item's own lock screen example (only items that have one)
    ///   b2 a and b with the teaching and the example one text size smaller (WidgetTextSize.captionSmall), the meaning keeps its size
    ///   c  the example alone (the full one, then the own lock screen one)
    ///   d  the teaching line alone (a word's note / collocations, a pattern's `when`)
    ///   e  the meaning alone (up to 3 lines; a–d keep it to 2)
    /// The title row and the meaning are one group at the top in every layer. In a, b and b2 the note and the example follow at the top;
    /// in c and d (one group under the meaning: WholeSpec.centersContent, decided by what the spec shows, so the layer a spec of an item
    /// without a teaching line (no note and no collocations), which is the example alone, counts too) that group is centered in the height left under the meaning, at least the
    /// groups' spacing away from it (TitleThenCenteredLayout); e has nothing under the meaning and stays at the top. With the title one size down (stage 3 and 4) the meaning is one size down too (WholeSpec.meaningSize).
    /// A pattern with a mistake shows ✗ ✓ where the example is (b and b2 on lock examples do not apply). Layers that would show the same
    /// as an earlier one (an item without a teaching line has a = c) are left out.
    static func wholeSentenceLadder(for item: WidgetItem) -> [MediumVariant] {
        let text = WidgetText(item, explanation: .chinese)
        let hasTeaching = text.teaching != nil
        let hasMistake = text.mistake != nil
        let ownLock = text.hasOwnLockExample && !hasMistake
        typealias Spec = MediumVariant.WholeSpec
        func contents(_ layer: Spec.Layer, teaching: Bool, example: Spec.Example, small: Bool, meaningLines: Int = 2) -> [Spec] {
            // An example with Chinese: the Chinese first when it fits, else without it
            let zhOptions = (example == .full || example == .lock) ? [true, false] : [false]
            return zhOptions.map { Spec(title: .sameRow, layer: layer, teaching: teaching, example: example, showsZh: $0, small: small, meaningLines: meaningLines) }
        }
        let exampleKinds: [Spec.Example] = hasMistake ? [.mistake] : [.full]
        var layers: [Spec] = []
        for kind in exampleKinds { layers += contents(.a, teaching: true, example: kind, small: false) }
        if ownLock { layers += contents(.b, teaching: true, example: .lock, small: false) }
        for kind in exampleKinds { layers += contents(.b2, teaching: true, example: kind, small: true) }
        if ownLock { layers += contents(.b2, teaching: true, example: .lock, small: true) }
        for kind in exampleKinds { layers += contents(.c, teaching: false, example: kind, small: false) }
        if ownLock { layers += contents(.c, teaching: false, example: .lock, small: false) }
        if hasTeaching { layers += contents(.d, teaching: true, example: .none, small: false) }
        layers += contents(.e, teaching: false, example: .none, small: false, meaningLines: 3)
        // Without a teaching line the layers that ask for one are the ones without it
        var seen = Set<String>()
        layers = layers.compactMap { spec in
            var spec = spec
            if !hasTeaching { spec.teaching = false }
            return seen.insert(spec.shows).inserted ? spec : nil
        }
        let hasPhonetic = text.value(.phonetic, in: .medium) != nil
        let titles: [Spec.Title] = (hasPhonetic ? [.sameRow] : []) + [.noPhonetic, .smaller, .twoLines]
        return titles.flatMap { title in
            layers.map { layer in
                var spec = layer
                spec.title = title
                return MediumVariant(teachingLines: 0, example: .none, groupSpacing: WidgetLayout.groupSpacing, whole: spec)
            }
        }
    }
}

struct MediumVariant {
    /// One variant of the Chinese whole-sentence ladder (MediumView.wholeSentenceLadder). It also says how it is drawn (title size and
    /// lines, text sizes, names), so MediumWholeBody and render.swift's checks read the same answer from here.
    struct WholeSpec: Equatable {
        enum Title: Int, CaseIterable {
            case sameRow, noPhonetic, smaller, twoLines
            var name: String {
                switch self {
                case .sameRow: return "標題同列"
                case .noPhonetic: return "拿掉音標"
                case .smaller: return "標題小一階"
                case .twoLines: return "標題 2 行"
                }
            }
            /// The title one size down (`.bodyTitle`, 15pt semibold) from the third stage on.
            var isSmaller: Bool { self == .smaller || self == .twoLines }
            var size: WidgetTextSize { isSmaller ? .bodyTitle : .title }
            var lines: Int { self == .twoLines ? 2 : 1 }
        }
        enum Layer: String {
            case a, b, b2, c, d, e
        }
        enum Example { case none, full, lock, mistake }
        var title: Title
        var layer: Layer
        /// The note / `when` line.
        var teaching: Bool
        var example: Example
        /// The example's Chinese (when `example` is .full / .lock).
        var showsZh: Bool
        /// Teaching and example one text size down (layer b2); the meaning keeps its size.
        var small: Bool
        /// The most lines the meaning may take (2; 3 in layer e).
        var meaningLines: Int

        /// The meaning's size: one step down only with the title (15pt semibold) one step under the 17pt title, so the title stays
        /// one size above the meaning (as small's compactMeaning under compactTitle). Layer b2 shrinks the note and the example only.
        var meaningSize: WidgetTextSize { title.isSmaller ? .bodySmall : .body }
        /// Whether what is under the meaning (the note / `when`, or the example, or ✗ ✓) sits in the middle of the height that is left.
        /// Decided by what the spec shows, not by its layer name: a spec with only one of the two groups (layers c and d, and the layer a / b /
        /// b2 spec that is left once an item without a teaching line (no note, no collocations, no `when`) has had it taken out) is centered; one with both is not.
        /// Layer e has nothing under the meaning, so nothing is centered and the title row and the meaning stay at the top.
        var centersContent: Bool { (teaching || example != .none) && !(teaching && example != .none) }
        /// The size of the note / `when`, the example's English and Chinese and ✗ ✓.
        var captionSize: WidgetTextSize { small ? .captionSmall : .caption }

        /// What it shows apart from the title row: two specs with the same text show the same screen.
        var shows: String { "\(teaching)\(example)\(showsZh)\(small)\(meaningLines)" }
        /// The title stage plus what it shows: the same signature, the same screen.
        var signature: String { "\(title)/\(shows)" }
        var label: String {
            let example: String
            switch self.example {
            case .none: example = ""
            case .full: example = " 例句"
            case .lock: example = " 鎖定例句"
            case .mistake: example = " ✗✓"
            }
            return "整句 \(title.name)／\(layer.rawValue)\(teaching ? " 教學" : "")\(example)\(showsZh ? "＋中文" : "")\(small ? " 小字" : "")"
        }
    }

    enum Example {
        /// English + Chinese, or ✗ wrong 1 line + ✓ right 2 lines; with Chinese hidden and a mistake without Chinese: ✗ ✓
        /// plus the English example (`englishLines` lines)
        case full
        /// English only (a pattern with a mistake still shows ✗ + ✓)
        case englishOnly
        /// One line: the English, or ✓ right alone
        case oneLine
        case none
    }

    let teachingLines: Int
    let example: Example
    let groupSpacing: CGFloat
    /// Chinese whole-sentence variant (when set, the other fields are not used).
    var whole: WholeSpec? = nil
    /// Lines of the English example when it stands alone or follows ✗ ✓ (without Chinese: 2 first, then 1). With Chinese
    /// it is always 1.
    var englishLines = 1
    /// The teaching line is only the first collocation (without Chinese).
    var teachingFirstPhraseOnly = false
    /// The teaching line counts as fitting only when all of it is shown (WholeTitleLayout), so ViewThatFits moves on to
    /// fewer phrases instead of cutting one; the last of them may cut.
    var teachingMustBeWhole = false
    /// With the English explanation: its lines under the title (0: none) and whether it counts as fitting only when all of it
    /// is shown (WholeTitleLayout), so ViewThatFits moves on instead of cutting it; the last variants that cut it are the only ones
    /// with false.
    var definitionLines = 0
    var definitionMustBeWhole = false

    /// The example sentence's English the variant draws (nil: none; ✗ ✓ stand where the example is, except without Chinese: `.full` has the English example under them).
    /// What the speaker says for a pattern without a title that reads as a sentence.
    func drawnExample(_ text: WidgetText) -> WidgetText.SpokenSource? {
        if let whole {
            switch whole.example {
            case .full: return .fullExample
            case .lock: return .ownExample
            case .mistake, .none: return nil
            }
        }
        guard example != .none else { return nil }
        if text.mistake != nil { return !text.showChinese && example == .full ? .fullExample : nil }
        return .fullExample
    }

    /// For render.swift's counts: what the variant shows.
    var label: String {
        if let whole { return whole.label }
        let teaching = teachingLines == 0 ? "無教學行" : "教學 \(teachingLines) 行" + (teachingFirstPhraseOnly ? " 第一個片語" : "")
            + (teachingMustBeWhole ? "" : (teachingFirstPhraseOnly ? " 可截斷" : ""))
        let definition = definitionLines == 0 ? "" : "英文解釋 \(definitionLines) 行" + (definitionMustBeWhole ? "" : "可截斷") + "／"
        return "\(definition)\(teaching)／\(example) 例句 \(englishLines) 行／間距 \(Int(groupSpacing))"
    }
}

struct MediumBody: View {
    let item: WidgetItem
    let variant: MediumVariant
    var explanation: WidgetExplanation = .chinese
    @Environment(\.dynamicTypeSize) private var typeSize

    private var showChinese: Bool { explanation.showsChinese }

    var body: some View {
        if let whole = variant.whole {
            MediumWholeBody(item: item, spec: whole, explanation: explanation)
        } else {
            classic
        }
    }

    private var classic: some View {
        let text = WidgetText(item, explanation: explanation)
        return VStack(alignment: .leading, spacing: variant.groupSpacing) {
            // Group 1: title (+ phonetic) and meaning
            VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                HStack(alignment: .firstTextBaseline, spacing: WidgetLayout.titleSpacing) {
                    Text(verbatim: text.value(.title, in: .medium) ?? "")
                        .font(WidgetTextSize.title.font(typeSize))
                        .lineLimit(1)
                        .truncationMode(.tail)
                        .widgetAccentable()
                        .layoutPriority(1)
                    if let phonetic = text.value(.phonetic, in: .medium) {
                        Text(verbatim: phonetic)
                            .font(caption)
                            .lineLimit(1)
                            .truncationMode(.tail)
                    }
                }
                // The title ends where the button's tap area begins, and the meaning starts below it
                .padding(.trailing, WidgetLayout.wordCardButtonReserve)
                .frame(minHeight: WidgetLayout.buttonsWork ? WidgetLayout.mediumTitleRowMinHeight : 0, alignment: .bottomLeading)
                if let meaning = text.value(.meaning, in: .medium) {
                    Text(verbatim: meaning)
                        .font(WidgetTextSize.body.font(typeSize))
                        .lineLimit(1)
                        .truncationMode(.tail)
                        .chineseTypesetting()
                }
                // The English explanation, where the meaning was (`value` gives it only with the 英文 setting)
                if variant.definitionLines > 0, let definition = text.value(.definition, in: .medium) {
                    let shown = Text(verbatim: definition)
                        .font(WidgetTextSize.body.font(typeSize))
                        .lineLimit(variant.definitionLines)
                        .truncationMode(.tail)
                    wholeText(shown, text: definition, probe: WidgetTextSize.body.font(typeSize), lines: variant.definitionLines,
                              mustBeWhole: variant.definitionMustBeWhole)
                }
            }
            // Group 2: teaching / when
            if variant.teachingLines > 0,
               let teaching = text.value(variant.teachingFirstPhraseOnly ? .teachingFirstPhrase : .teaching, in: .medium) {
                let shown = Text(verbatim: teaching)
                    .font(caption)
                    .lineLimit(variant.teachingLines)
                    .truncationMode(.tail)
                    .chineseTypesetting(showChinese)
                // The same text with and without the line limit: taller without it means it would be cut
                wholeText(shown, text: teaching, probe: caption, lines: variant.teachingLines, mustBeWhole: variant.teachingMustBeWhole)
            }
            // Group 3: the example, or ✗ wrong / ✓ right
            if variant.example != .none {
                VStack(alignment: .leading, spacing: variant.groupSpacing) {
                    if let wrong = text.value(.mistakeWrong, in: .medium), let right = text.value(.mistakeRight, in: .medium) {
                        VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                            if variant.example != .oneLine {
                                MarkedLine(symbol: "xmark", color: WidgetColors.cross, label: "錯誤寫法", text: wrong, lines: 1)
                            }
                            MarkedLine(symbol: "checkmark", color: WidgetColors.check, label: "正確寫法", text: right,
                                       lines: variant.example == .oneLine ? 1 : 2)
                        }
                        // Without Chinese the example's English follows the ✗ ✓ as a group of its own (with Chinese a
                        // mistake replaces the example)
                        if !showChinese, variant.example == .full, let en = text.value(.exampleEn, in: .medium) {
                            englishExample(en)
                        }
                    } else if let en = text.value(.exampleEn, in: .medium) {
                        VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                            englishExample(en)
                            if variant.example == .full, let zh = text.value(.exampleZh, in: .medium) {
                                Text(verbatim: zh)
                                    .font(caption)
                                    .lineLimit(1)
                                    .truncationMode(.tail)
                                    .chineseTypesetting()
                            }
                        }
                    }
                }
            }
        }
    }

    /// The example's English: `variant.englishLines` lines (1, or 2 without Chinese).
    private func englishExample(_ en: String) -> some View {
        Text(verbatim: en)
            .font(caption)
            .lineLimit(variant.englishLines)
            .truncationMode(.tail)
    }

    private var caption: Font { WidgetTextSize.caption.font(typeSize) }
}

/// The Chinese medium's whole-sentence variant (MediumView.wholeSentenceLadder): the same three groups as MediumBody (title and meaning,
/// teaching, example or ✗ ✓), each sentence whole (WholeTitleLayout) or left out, with the title row in the stage the spec says. Layers a, b
/// and b2 start at the top like MediumBody; when only one group is under the meaning (WholeSpec.centersContent: c, d, an item without a
/// teaching line (no note and no collocations) whose layer a / b / b2 is the example alone) the title row and the meaning stay at the top, as in layer a, and that group sits in
/// the middle of the height under the meaning (TitleThenCenteredLayout). Layer e (the meaning alone) stays at the top.
struct MediumWholeBody: View {
    let item: WidgetItem
    let spec: MediumVariant.WholeSpec
    var explanation: WidgetExplanation = .chinese
    /// nil: the spec decides (WholeSpec.centersContent). render.swift's counter-proof draws a centered variant with false, to show
    /// its centering check can fail.
    var centersContent: Bool? = nil
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        let text = WidgetText(item, explanation: explanation)
        if centersContent ?? spec.centersContent {
            // The title row and the meaning (one group, as in layer a) stay at the top; the one group under them is put in the middle
            // of the height that is left, at least the groups' spacing from the meaning
            TitleThenCenteredLayout {
                titleAndMeaning(text)
                VStack(alignment: .leading, spacing: WidgetLayout.groupSpacing) {
                    teachingSentence(text)
                    exampleGroup(text)
                }
            }
        } else {
            VStack(alignment: .leading, spacing: WidgetLayout.groupSpacing) {
                titleAndMeaning(text)
                teachingSentence(text)
                exampleGroup(text)
            }
        }
    }

    /// Group 1: the title row and the meaning.
    private func titleAndMeaning(_ text: WidgetText) -> some View {
        VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
            titleRow(text)
            if let meaning = text.value(.meaning, in: .medium) {
                sentence(meaning, spec.meaningSize, lines: spec.meaningLines)
            }
        }
    }

    @ViewBuilder private func teachingSentence(_ text: WidgetText) -> some View {
        if spec.teaching, let teaching = text.value(.teaching, in: .medium) {
            sentence(teaching, spec.captionSize, lines: 2)
        }
    }

    @ViewBuilder private func exampleGroup(_ text: WidgetText) -> some View {
        switch spec.example {
        case .none:
            EmptyView()
        case .full, .lock:
            VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                if let en = text.value(spec.example == .lock ? .lockExampleEn : .exampleEn, in: .medium) {
                    sentence(en, spec.captionSize, lines: 2, chinese: false)
                }
                if spec.showsZh, let zh = text.value(spec.example == .lock ? .lockExampleZh : .exampleZh, in: .medium) {
                    sentence(zh, spec.captionSize, lines: 2)
                }
            }
        case .mistake:
            if let wrong = text.value(.mistakeWrong, in: .medium), let right = text.value(.mistakeRight, in: .medium) {
                VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                    MarkedLine(symbol: "xmark", color: WidgetColors.cross, label: "錯誤寫法", text: wrong, lines: 2, mustBeWhole: true, size: spec.captionSize)
                    MarkedLine(symbol: "checkmark", color: WidgetColors.check, label: "正確寫法", text: right, lines: 2, mustBeWhole: true, size: spec.captionSize)
                }
            }
        }
    }

    /// One sentence in `size`, up to `lines` lines, shown whole or the variant does not fit.
    private func sentence(_ string: String, _ size: WidgetTextSize, lines: Int, chinese: Bool = true) -> some View {
        let shown = Text(verbatim: string)
            .font(size.font(typeSize))
            .lineLimit(lines)
            .truncationMode(.tail)
            .chineseTypesetting(chinese)
        return wholeText(shown, text: string, probe: size.font(typeSize), lines: lines, mustBeWhole: true, chinese: chinese)
    }

    /// The title row. Title and phonetic on one row only when both fit it whole (OneRowLayout); else the phonetic goes, then the
    /// title shrinks to `bodyTitle` (15pt semibold, the next step down), then takes 2 lines. The title ends where the "換一則" tap area
    /// begins and the meaning starts below it, as in MediumBody.
    @ViewBuilder private func titleRow(_ text: WidgetText) -> some View {
        let title = text.value(.title, in: .medium) ?? ""
        let size = spec.title.size
        Group {
            if spec.title == .sameRow, let phonetic = text.value(.phonetic, in: .medium) {
                OneRowLayout {
                    row(title, phonetic, size)
                    row(title, phonetic, size).fixedSize().hidden().accessibilityHidden(true)
                }
            } else {
                let shown = Text(verbatim: title)
                    .font(size.font(typeSize))
                    .lineLimit(spec.title.lines)
                    .truncationMode(.tail)
                    .widgetAccentable()
                wholeText(shown, text: title, probe: size.font(typeSize), lines: spec.title.lines, mustBeWhole: true)
            }
        }
        .padding(.trailing, WidgetLayout.wordCardButtonReserve)
        .frame(minHeight: WidgetLayout.buttonsWork ? WidgetLayout.mediumTitleRowMinHeight : 0, alignment: .bottomLeading)
    }

    private func row(_ title: String, _ phonetic: String, _ size: WidgetTextSize) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: WidgetLayout.titleSpacing) {
            Text(verbatim: title).font(size.font(typeSize)).lineLimit(1).truncationMode(.tail).widgetAccentable().layoutPriority(1)
            Text(verbatim: phonetic).font(WidgetTextSize.caption.font(typeSize)).lineLimit(1).truncationMode(.tail)
        }
    }
}

/// Two subviews: the first (the title row and the meaning) at the top, the second (the one group under them) in the middle of the height
/// under it. The height asked for is the same as a VStack's with `WidgetLayout.groupSpacing` between them (so what fits is the same as for
/// layer a); with a real height offered, the second is placed so the space above it (first bottom to second top) and below it (second
/// bottom to the bottom edge) are equal, but the space above is never less than `groupSpacing` (a full content is the same screen as in
/// layer a). A proposal of 100000pt or more (render.swift's measuring with an open height) counts as no height.
struct TitleThenCenteredLayout: Layout {
    /// Placement of the last `placeSubviews` call, for render.swift's centering check (Mac renders only; the widget never reads it).
    struct Placement { var head: CGRect, content: CGRect, bounds: CGRect }
    #if !os(iOS)
    static var lastPlacement: Placement?
    #endif

    private func sizes(_ width: CGFloat?, _ subviews: Subviews) -> (head: CGSize, content: CGSize) {
        let proposal = ProposedViewSize(width: width, height: nil)
        return (subviews[0].sizeThatFits(proposal), subviews[1].sizeThatFits(proposal))
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let (head, content) = sizes(proposal.width, subviews)
        let ideal = head.height + (content.height > 0 ? WidgetLayout.groupSpacing : 0) + content.height
        let width = max(head.width, content.width)
        guard let height = proposal.height, height.isFinite, height < WholeTitleLayout.unfittableHeight else {
            return CGSize(width: width, height: ideal)
        }
        return CGSize(width: width, height: max(height, ideal))
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let (head, content) = sizes(bounds.width, subviews)
        let slack = max(bounds.height - head.height - content.height, 0)
        let above = content.height > 0 ? max(slack / 2, WidgetLayout.groupSpacing) : 0
        let contentTop = bounds.minY + head.height + above
        subviews[0].place(at: bounds.origin, anchor: .topLeading, proposal: ProposedViewSize(width: bounds.width, height: head.height))
        subviews[1].place(at: CGPoint(x: bounds.minX, y: contentTop), anchor: .topLeading,
                          proposal: ProposedViewSize(width: bounds.width, height: content.height))
        #if !os(iOS)
        Self.lastPlacement = Placement(head: CGRect(x: bounds.minX, y: bounds.minY, width: bounds.width, height: head.height),
                                       content: CGRect(x: bounds.minX, y: contentTop, width: bounds.width, height: content.height), bounds: bounds)
        #endif
    }
}

/// Draws its first subview (the title and phonetic row). The second is a hidden copy at its ideal width (everything on one line): when
/// that is wider than the width offered, the row would cut its title or phonetic, so this reports a height nothing fits in and ViewThatFits
/// moves on (like WholeTitleLayout).
struct OneRowLayout: Layout {
    /// How much wider than the width offered the row may be and still count as fitting (rounding of floats only, see below). render.swift's cut checks use the same number.
    static let tolerance: CGFloat = 0.1

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let shown = subviews[0].sizeThatFits(proposal)
        guard let width = proposal.width, width > 0, width.isFinite else { return shown }
        let ideal = subviews[1].sizeThatFits(.unspecified).width
        // Almost no tolerance (rounding of floats only): the hidden copy measures 217.5 in the widget and 218 in render.swift's NSHostingController for the
        // same row, so with half a point of slack the two disagree on a row that is 217.5 wide in a 217pt one (the row then draws with its title squeezed
        // out, and ViewThatFits and render.swift pick different variants). A row as wide as the width it reported (TitleThenCenteredLayout places its
        // subviews at the width of its widest one) must still fit, so not exactly 0.
        return ideal > width + Self.tolerance ? CGSize(width: shown.width, height: WholeTitleLayout.unfittableHeight) : shown
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        for subview in subviews {
            subview.place(at: bounds.origin, anchor: .topLeading, proposal: ProposedViewSize(width: bounds.width, height: bounds.height))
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
    /// The sentence counts as fitting only when all of it is shown (WholeTitleLayout), so ViewThatFits moves on instead of cutting it.
    var mustBeWhole = false
    var size: WidgetTextSize = .caption
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.widgetRenderingMode) private var renderingMode

    var body: some View {
        // The symbol and its column grow with the caption text
        let points = size.points(typeSize)
        HStack(alignment: .firstTextBaseline, spacing: WidgetLayout.markSpacing) {
            Image(systemName: symbol)
                .font(.system(size: points, weight: .bold))
                // Tinted / accented home screen: the system strips the colors anyway, so the symbol takes the text
                // color and its shape (✗ / ✓) tells them apart
                .foregroundStyle(renderingMode == .fullColor ? AnyShapeStyle(color) : AnyShapeStyle(.primary))
                .frame(width: WidgetLayout.markColumnWidth(size, typeSize))
                .accessibilityLabel(Text(verbatim: label))
            let shown = Text(verbatim: text)
                .font(size.font(typeSize))
                .lineLimit(lines)
                .truncationMode(.tail)
            wholeText(shown, text: text, probe: size.font(typeSize), lines: lines, mustBeWhole: mustBeWhole)
        }
    }
}

// MARK: - Example and quiz on the home screen (small, medium)

/// What a home screen card draws: the example kind's example (`example`), the quiz's question and answer, and on iOS 16, where the buttons do
/// not work, the question with the answer under it (`both`).
enum HomeCard: Equatable {
    case example, question, answer, both

    /// The buttons the card has (iOS 17+), the corner one first and the speaker inside it: 換一則 and the speaker on the example, 看答案 on the question (the answer is
    /// not on the screen yet), 下一題 and the speaker on the answer; `both` (iOS 16) none. `text`: what the speaker says ("" where only the geometry matters).
    func cornerButtons(speaking text: String) -> [CornerButtonKind] {
        switch self {
        case .example: return [.nextItem, .speak(text)]
        case .question: return [.reveal]
        case .answer: return [.nextQuestion, .speak(text)]
        case .both: return []
        }
    }
}

/// The two home screen families the cards come in.
enum HomeFamily: Equatable {
    case small, medium
}

/// One layer of a home screen card: which lines it draws and at what size. ViewThatFits shows the first that fits the height, so a layer is
/// shown only when everything it draws is whole (a line limit, where there is one, is checked with WholeTitleLayout), except the last resorts
/// (`maxLines`: the main text cut), which only big Dynamic Type sizes reach. docs/plans/lockscreen-widget.md, "多種樣式".
struct HomeLayer: Equatable {
    enum Source: Equatable { case full, lock }
    var label: String
    /// The example sentence the layer draws (example card; the example under the answer). `.lock`: the item's own shorter one.
    var source: Source = .full
    /// Everything one text size down.
    var small = false
    /// Question: the meaning at 17pt (`.title`), one step up from the normal 15pt; only the first layer of the question has it, and it counts as fitting only
    /// when every unbreakable piece of the meaning is no wider than the card (`UnbreakablePiecesLayout`).
    var large = false
    /// Example card: the label above (the word / pattern practised).
    var showsLabel = true
    /// Example card: the Chinese translation (only when it fits whole).
    var showsZh = false
    /// Question (and `both`): "英文怎麼說？".
    var showsHint = false
    /// Question: a pattern's `when` in small text under the meaning (whole or the layer does not fit).
    var showsWhen = false
    /// `both` (iOS 16): the answer under the question; false in the last layers, which are the question alone (a tap opens the app).
    var showsAnswer = true
    /// Answer: the phonetic (words only).
    var showsPhonetic = false
    /// Answer and `both`: the example sentence.
    var showsExample = false
    /// A last resort: the main text (the English example, the prompt, the answer's title) cut at this many lines.
    var maxLines: Int? = nil

    var allowsCut: Bool { maxLines != nil }

    /// What the speaker says on the example card: the sentence this layer draws.
    var spokenSource: WidgetText.SpokenSource { source == .lock ? .ownExample : .fullExample }

    /// Which of the item's example sentences the layer draws (the full one, or its own shorter `lockExample`): the English and its Chinese.
    var exampleEnField: WidgetField { source == .lock ? .lockExampleEn : .exampleEn }
    var exampleZhField: WidgetField { source == .lock ? .lockExampleZh : .exampleZh }

    /// The main text of the example card and the question: 15pt semibold, 14pt one step down; the question's first layer 17pt (`large`).
    var mainSize: WidgetTextSize { large ? .title : (small ? .bodyTitleSmall : .bodyTitle) }
    /// The iOS 16 face's answer title under the question: 13pt semibold, 12pt one step down (the example under it is `secondarySize`, regular).
    var bothTitleSize: WidgetTextSize { small ? .captionTitleSmall : .captionTitle }
    /// The Chinese translation, the hint and the phonetic, and the iOS 16 answer's example under the question: 13pt regular, 12pt one step down.
    var secondarySize: WidgetTextSize { small ? .captionSmall : .caption }
    /// The answer's title: 17pt semibold, 15pt one step down.
    var answerTitleSize: WidgetTextSize { small ? .bodyTitle : .title }
    /// The example under the answer's title: 15pt, 14pt one step down.
    var answerExampleSize: WidgetTextSize { small ? .bodySmall : .body }

    /// From fullest to barest. The checks in render.swift hold their own copy of this order (homeReferenceLayers); a change here
    /// needs the same change there.
    /// - example: Chinese shown whole first, over the sentence in turn (the full one, the item's own shorter one `hasOwnLock`, each at the
    ///   normal size, then one step down); only when none fits with it, the same without the Chinese; then the same again without the label above
    ///   (the word or pattern practised), Chinese first; then the last resorts (cut);
    /// - question: first the meaning (a pattern: with its `when`) with the hint at 17pt, when no unbreakable piece of the meaning is wider than the card; then the meaning (a pattern: with its `when` under it in
    ///   small text, whole or not at all) with the hint, at 15pt and one step down; then the meaning alone with the hint, at the normal size and one step down (the `when` goes first); then without the hint;
    ///   then the last resorts;
    /// - answer: title, phonetic (`hasPhonetic`) and the example whole, the own shorter example, then without the phonetic, then everything
    ///   one step down, then one step down with the phonetic and no example (words), then the title alone one step down; then the last resorts;
    /// - both (iOS 16): the meaning, the hint and the answer (the English title 13pt semibold: `bothTitleSize`; the example 13pt regular: `secondarySize`) under it; then the same with the own shorter example (`lockExample`) when the item has one; then the answer's title alone,
    ///   without the hint, everything one step down; then the question alone (with the hint, then without it: a tap opens the app); then the last
    ///   resorts, which are the question alone too, cut at 6 lines down to 1 (never the answer's title: the answer is not shown where the buttons do not work).
    static func layers(card: HomeCard, hasOwnLock: Bool, showsChinese: Bool, hasPhonetic: Bool, hasWhen: Bool = false) -> [HomeLayer] {
        let sources: [Source] = hasOwnLock ? [.full, .lock] : [.full]
        func name(_ small: Bool, _ source: Source, _ extra: String = "") -> String {
            (small ? "小一階 " : "") + (source == .lock ? "鎖定例句" : "全文") + extra
        }
        switch card {
        case .example:
            // With the label above (the word or pattern practised) first; then without it, in the same order: Chinese first
            var out: [HomeLayer] = []
            for showsLabel in [true, false] {
                for zh in showsChinese ? [true, false] : [false] {
                    for small in [false, true] {
                        for source in sources {
                            out.append(HomeLayer(label: "例句 " + (showsLabel ? "" : "無標籤 ") + name(small, source, zh ? "＋中文" : ""), source: source, small: small,
                                                 showsLabel: showsLabel, showsZh: zh))
                        }
                    }
                }
            }
            let last = sources[sources.count - 1]
            return out + [4, 3, 2, 1].map {
                HomeLayer(label: "例句 退路 \($0) 行", source: last, small: true, showsLabel: false, maxLines: $0)
            }
        case .question:
            // The meaning (a pattern: and its `when` under it, whole or not at all), full size, one step down; then the meaning alone, full size,
            // one step down; then without the hint
            // The first layer is the fullest one (the meaning with its `when` when there is one, and the hint) with the meaning at 17pt; only when
            // that does not fit does the 15pt list below start
            let steps: [(small: Bool, hint: Bool, when: Bool)] = (hasWhen ? [(false, true, true), (true, true, true)] : [])
                + [(false, true, false), (true, true, false), (true, false, false)]
            let large = HomeLayer(label: "題目" + (hasWhen ? " 含 when" : "") + " 17pt", large: true, showsHint: true, showsWhen: hasWhen)
            return [large] + steps.map {
                HomeLayer(label: "題目" + ($0.when ? " 含 when" : "") + ($0.small ? " 小一階" : "") + ($0.hint ? "" : " 無提示"), small: $0.small,
                          showsHint: $0.hint, showsWhen: $0.when)
            }
                + [6, 5, 4, 3, 2, 1].map { HomeLayer(label: "題目 退路 \($0) 行", small: true, maxLines: $0) }
        case .answer:
            var out: [HomeLayer] = []
            let stages: [(small: Bool, phonetic: Bool)] = (hasPhonetic ? [(false, true)] : []) + [(false, false), (true, false)]
            for stage in stages {
                for source in sources {
                    out.append(HomeLayer(label: "答案 " + (stage.phonetic ? "音標＋" : "") + name(stage.small, source), source: source, small: stage.small,
                                         showsPhonetic: stage.phonetic, showsExample: true))
                }
            }
            // One step down with the phonetic but no example: a word whose example does not fit keeps its phonetic when title and phonetic fit
            if hasPhonetic { out.append(HomeLayer(label: "答案 小一階 音標 無例句", small: true, showsPhonetic: true)) }
            out.append(HomeLayer(label: "答案 小一階 無例句", small: true))
            return out + [3, 2, 1].map { HomeLayer(label: "答案 退路 標題 \($0) 行", small: true, maxLines: $0) }
        case .both:
            var out: [HomeLayer] = []
            for small in [false, true] {
                for source in sources {
                    out.append(HomeLayer(label: "題目＋答案 " + name(small, source), source: source, small: small, showsHint: true, showsExample: true))
                }
                out.append(HomeLayer(label: "題目＋答案標題" + (small ? " 小一階" : ""), small: small, showsHint: true))
                out.append(HomeLayer(label: "題目＋答案標題 無提示" + (small ? " 小一階" : ""), small: small))
            }
            // The question alone (a tap opens the app), then, for the biggest text sizes, the question alone cut: the last resort has no answer in it
            out.append(HomeLayer(label: "只有題目", small: true, showsHint: true, showsAnswer: false))
            out.append(HomeLayer(label: "只有題目 無提示", small: true, showsAnswer: false))
            return out + [6, 5, 4, 3, 2, 1].map { HomeLayer(label: "只有題目 退路 \($0) 行", small: true, showsAnswer: false, maxLines: $0) }
        }
    }
}

/// The home screen cards: the example kind (small, medium), and the quiz kind's two faces. One view, the layer decides what it draws.
struct HomeCardView: View {
    let item: WidgetItem
    let card: HomeCard
    let family: HomeFamily
    var explanation: WidgetExplanation = .chinese
    /// The buttons work (iOS 17+). Off, the quiz is `both` (the caller picks the card) and no button is drawn.
    var interactive: Bool = WidgetLayout.buttonsWork
    /// nil: HomeLayer.layers for the card. render.swift passes one layer to measure it alone.
    var only: HomeLayer? = nil
    /// The quiz question's slot, which the 看答案 button carries (nil in previews and on the Mac renders: the button then sends "0|", which reads back as nothing revealed).
    var quizSlot: QuizSlot? = nil

    var body: some View {
        ViewThatFits(in: .vertical) {
            ForEach(Array((only.map { [$0] } ?? Self.layers(item: item, card: card, family: family, explanation: explanation)).enumerated()), id: \.offset) { _, layer in
                // The buttons are in each layer, not over the card: the speaker says the sentence this layer draws (the full example or the item's own shorter one).
                // The frame makes the layer as big as the card (its height to ViewThatFits is still its own), so the buttons sit in the card's corner
                HomeBody(item: item, card: card, family: family, layer: layer, explanation: explanation, interactive: interactive)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                    .overlay(alignment: family == .small ? .bottomTrailing : .topTrailing) { buttons(for: layer) }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(WidgetLayout.selfPadding)
    }

    /// The layers of a card for an item, fullest first (HomeLayer.layers with what the item has).
    static func layers(item: WidgetItem, card: HomeCard, family: HomeFamily, explanation: WidgetExplanation) -> [HomeLayer] {
        let text = WidgetText(item, explanation: Self.explanation(for: card, explanation))
        return HomeLayer.layers(card: card, hasOwnLock: text.hasOwnLockExample, showsChinese: text.showChinese,
                                hasPhonetic: text.value(.phonetic, in: size(card, family)) != nil,
                                hasWhen: text.value(.quizWhen, in: size(card, family)) != nil)
    }

    /// The quiz has no "解釋" setting: it is read with Chinese; the example kind's "顯示中文" reads as chinese / hidden.
    static func explanation(for card: HomeCard, _ explanation: WidgetExplanation) -> WidgetExplanation {
        card == .example ? explanation.forExampleWidget : .chinese
    }

    /// Every (card, family) written out: a card or family added later must be placed here.
    static func size(_ card: HomeCard, _ family: HomeFamily) -> WidgetSize {
        switch (card, family) {
        case (.example, .small): return .exampleSmall
        case (.example, .medium): return .exampleMedium
        case (.question, .small), (.answer, .small), (.both, .small): return .quizSmall
        case (.question, .medium), (.answer, .medium), (.both, .medium): return .quizMedium
        }
    }

    /// What the speaker says for a layer: the example card says the sentence the layer draws; the answer says the title (a word's, a pattern's short one) and, for a
    /// pattern without a short title, the example the layer draws.
    static func spokenText(_ item: WidgetItem, card: HomeCard, layer: HomeLayer) -> String {
        let text = WidgetText(item)
        switch card {
        case .example: return text.spokenText(for: layer.spokenSource, drawnExample: nil)
        default: return text.spokenText(for: .title, drawnExample: layer.showsExample ? layer.spokenSource : nil)
        }
    }

    @ViewBuilder private func buttons(for layer: HomeLayer) -> some View {
        let kinds = card.cornerButtons(speaking: Self.spokenText(item, card: card, layer: layer))
        if interactive, !kinds.isEmpty {
            CornerButtons(kinds, corner: family == .small ? .bottomTrailing : .topTrailing, quizSlot: quizSlot)
        }
    }
}

struct HomeBody: View {
    let item: WidgetItem
    let card: HomeCard
    let family: HomeFamily
    let layer: HomeLayer
    var explanation: WidgetExplanation = .chinese
    var interactive: Bool = WidgetLayout.buttonsWork
    @Environment(\.dynamicTypeSize) private var typeSize

    private var size: WidgetSize { HomeCardView.size(card, family) }
    private var text: WidgetText { WidgetText(item, explanation: HomeCardView.explanation(for: card, explanation)) }

    var body: some View {
        VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
            switch card {
            case .example: exampleLines
            case .question: questionLines
            case .answer: answerLines
            case .both: bothLines
            }
            // Small: keeps the text above the buttons (a full-width row the buttons' height)
            if family == .small, interactive {
                Color.clear.frame(height: WidgetLayout.buttonSize)
            }
        }
        // The body is drawn at the height it was measured with (ViewThatFits chose this layer by that height): offered no height, every text takes its own.
        // Without it the stack shared the card's height among its flexible texts and drew some of them cut, a pattern's two-line title or an example at one
        // line, a layer that "fits" and yet loses text (render.swift's `homeDrawnLineProblems` compares what is drawn with what was measured)
        .fixedSize(horizontal: false, vertical: true)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    // MARK: Lines

    /// Medium's top row: ends where the innermost button's tap area begins (`WidgetLayout.homeButtonReserve`: the speaker's, or the 看答案 pill's) and is as tall
    /// as the button, so what is under it starts below the button (the word card's title row). Its content is centered in that height, so a small
    /// line (the label, the hint) sits level with the button's middle. Small has no such row: its content simply starts at the top.
    @ViewBuilder private func topRow<Content: View>(@ViewBuilder _ content: () -> Content) -> some View {
        if family == .medium && interactive {
            content()
                .padding(.trailing, WidgetLayout.homeButtonReserve(card))
                .frame(maxWidth: .infinity, minHeight: WidgetLayout.mediumTitleRowMinHeight, alignment: .leading)
        } else {
            content()
        }
    }

    @ViewBuilder private var exampleLines: some View {
        let label = layer.showsLabel ? text.value(.lockTitle, in: size) : nil
        let sentence = text.value(layer.exampleEnField, in: size)
        // The label and the sentence with its Chinese are two groups: `groupSpacing` between them, `spacing` inside the second (nested stacks, so each gap is
        // one spacing value). Without a label the medium row is only there for the button, and what is under it keeps `spacing` from it, as before.
        VStack(alignment: .leading, spacing: label != nil ? WidgetLayout.groupSpacing : WidgetLayout.spacing) {
            // The label is the top row on medium (it ends before the button); with no label the row is still there for the button
            if family == .medium && interactive || label != nil {
                topRow {
                    if let label {
                        homeText(label, .accessory, lines: WidgetLayout.homeLabelLines(family: family),
                                 whole: true, chinese: false, accentable: true)
                            .foregroundStyle(.primary)
                    }
                }
            }
            VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                if let sentence {
                    homeText(sentence, layer.mainSize, lines: layer.maxLines, whole: !layer.allowsCut, chinese: false)
                }
                if layer.showsZh, let zh = text.value(layer.exampleZhField, in: size) {
                    homeText(zh, layer.secondarySize, lines: nil, whole: true, chinese: true)
                }
            }
        }
    }

    @ViewBuilder private var questionLines: some View {
        topRow {
            if layer.showsHint { hint }
        }
        // Small has no top row: the hint sits above the prompt only when the layer has one, and the row is left out without it
        if let prompt = text.value(.quizPrompt, in: size) {
            if layer.large {
                // The 17pt layer counts as fitting only when every piece that may not be broken (the data glues short runs and closing marks together) goes
                // into the width, each measured as a hidden one-line copy: else a line breaks inside a piece and a closing mark can start a line, and the 15pt
                // layers are tried
                UnbreakablePiecesLayout {
                    homeText(prompt, layer.mainSize, lines: layer.maxLines, whole: !layer.allowsCut, chinese: true)
                    ForEach(Array(WidgetLayout.unbreakablePieces(prompt).enumerated()), id: \.offset) { _, piece in
                        Text(verbatim: WidgetLayout.measuredPiece(piece)).font(layer.mainSize.font(typeSize)).lineLimit(1).chineseTypesetting().fixedSize().hidden().accessibilityHidden(true)
                    }
                }
            } else {
                homeText(prompt, layer.mainSize, lines: layer.maxLines, whole: !layer.allowsCut, chinese: true)
            }
        }
        if layer.showsWhen, let when = text.value(.quizWhen, in: size) {
            homeText(when, layer.secondarySize, lines: nil, whole: true, chinese: true)
        }
    }

    @ViewBuilder private var answerLines: some View {
        let title = text.value(.title, in: size) ?? ""
        let phonetic = layer.showsPhonetic ? text.value(.phonetic, in: size) : nil
        // The title (with its phonetic) and the example are two groups: `groupSpacing` between them, `spacing` inside the first (nested stacks, see exampleLines)
        VStack(alignment: .leading, spacing: WidgetLayout.groupSpacing) {
            VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                topRow {
                    if family == .medium, let phonetic {
                        // Title and phonetic on one row only when both fit it whole (OneRowLayout)
                        OneRowLayout {
                            answerRow(title, phonetic)
                            answerRow(title, phonetic).fixedSize().hidden().accessibilityHidden(true)
                        }
                    } else {
                        answerTitle(title)
                    }
                }
                if family == .small, let phonetic {
                    homeText(phonetic, layer.secondarySize, lines: 1, whole: true, chinese: false)
                }
            }
            if layer.showsExample, let example = text.value(layer.exampleEnField, in: size) {
                homeText(example, layer.answerExampleSize, lines: nil, whole: true, chinese: false)
            }
        }
    }

    @ViewBuilder private var bothLines: some View {
        // The question, and under it the answer (the English title semibold at `bothTitleSize`, the example in small regular text), with more room between the two groups than between the
        // lines of a group (nested stacks, see exampleLines)
        VStack(alignment: .leading, spacing: WidgetLayout.groupSpacing) {
            VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                if layer.showsHint { hint }
                if let prompt = text.value(.quizPrompt, in: size) {
                    homeText(prompt, layer.mainSize, lines: layer.maxLines, whole: !layer.allowsCut, chinese: true)
                }
            }
            if layer.showsAnswer {
                VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                    if let title = text.value(.title, in: size) {
                        homeText(title, layer.bothTitleSize, lines: nil, whole: true, chinese: false, accentable: true)
                    }
                    if layer.showsExample, let example = text.value(layer.exampleEnField, in: size) {
                        homeText(example, layer.secondarySize, lines: nil, whole: true, chinese: false)
                    }
                }
            }
        }
    }

    /// 「英文怎麼說？」 above the question: the secondary size, one line, the primary color (hierarchy by size and weight only).
    private var hint: some View {
        Text(verbatim: "英文怎麼說？").font(layer.secondarySize.font(typeSize)).foregroundStyle(.primary).lineLimit(1).chineseTypesetting()
    }

    private func answerRow(_ title: String, _ phonetic: String) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: WidgetLayout.titleSpacing) {
            Text(verbatim: title).font(layer.answerTitleSize.font(typeSize)).lineLimit(1).truncationMode(.tail).widgetAccentable().layoutPriority(1)
            Text(verbatim: phonetic).font(layer.secondarySize.font(typeSize)).lineLimit(1).truncationMode(.tail)
        }
    }

    /// The answer's title: a word is 1 line and may shrink to the word card's minimum scale (small), a pattern wraps (up to
    /// `WidgetLayout.answerTitleLines`); whole, or the layer does not fit. A last resort cuts it at `maxLines`.
    @ViewBuilder private func answerTitle(_ title: String) -> some View {
        let isWord = item.isWord
        let lines = layer.maxLines ?? WidgetLayout.answerTitleLines(isWord: isWord, family: family)
        let scale = isWord ? WidgetLayout.minimumScale(WidgetLayout.wordTitleMinScale, at: layer.answerTitleSize.points(typeSize)) : 1
        let points = layer.answerTitleSize.points(typeSize)
        let shown = Text(verbatim: title).font(layer.answerTitleSize.font(typeSize)).lineLimit(lines).minimumScaleFactor(scale)
            .truncationMode(.tail).widgetAccentable()
        wholeText(shown, text: title, probe: .system(size: points * scale, weight: layer.answerTitleSize.weight), lines: lines, mustBeWhole: !layer.allowsCut)
    }

    /// One text: `lines` (nil: as many as it needs) in `size`; `whole` (with a limit) means the layer fits only when all of it shows.
    @ViewBuilder private func homeText(_ string: String, _ size: WidgetTextSize, lines: Int?, whole: Bool, chinese: Bool,
                                       accentable: Bool = false) -> some View {
        let shown = Text(verbatim: string).font(size.font(typeSize)).lineLimit(lines).truncationMode(.tail).chineseTypesetting(chinese)
        if let lines {
            wholeText(shown, text: string, probe: size.font(typeSize), lines: lines, mustBeWhole: whole, chinese: chinese)
        } else {
            shown
        }
    }
}

// MARK: - Corner buttons

/// Which corner of the widget the corner button sits in (bottom-right on small, top-right on medium).
enum ButtonCorner: Equatable {
    case bottomTrailing, topTrailing
}

/// The buttons (iOS 17+): "換一則" (the example kind's and the word card's, an icon), "看答案" (the quiz question's, a pill), "下一題" (the quiz answer's, an icon)
/// and the speaker (inside "換一則" / "下一題"). `CornerButton` draws all of them (and picks each one's intent); the width, content and VoiceOver label come from here.
enum CornerButtonKind: Equatable {
    case nextItem, reveal, nextQuestion
    /// The speaker, with the English text it says (`WidgetText.spokenText(for:drawnExample:)`): a button that says nothing cannot be built, so the text is not optional. The
    /// layout (width, tap area) does not depend on it.
    case speak(String)

    enum Content: Equatable {
        case symbol(String)
        case text(String)
    }

    /// The visible width of the button (its height is `WidgetLayout.buttonSize`); fixed, does not grow with Dynamic Type.
    var width: CGFloat {
        if case .reveal = self { return WidgetLayout.revealWidth }
        return WidgetLayout.buttonSize
    }

    var content: Content {
        switch self {
        case .nextItem: return .symbol("arrow.clockwise")
        case .reveal: return .text("看答案")
        case .nextQuestion: return .symbol("arrow.right")
        case .speak: return .symbol("speaker.wave.2")
        }
    }

    /// What VoiceOver reads (and the intent's title).
    var label: String {
        switch self {
        case .nextItem: return "換一則"
        case .reveal: return "看答案"
        case .nextQuestion: return "下一題"
        case .speak: return "聽發音"
        }
    }
}

#if !os(iOS)
/// Mac renders only: where each button's tap area really is on the screen (render.swift reads it with `.onPreferenceChange` and holds it against
/// `WidgetLayout.buttonTapRects`). The coordinates are those of the named space the caller puts around the buttons' box.
enum ButtonTapSpace {
    static let name = "widgetButtonBox"
}

struct ButtonTapFrames: PreferenceKey {
    static var defaultValue: [Int: CGRect] = [:]
    static func reduce(value: inout [Int: CGRect], nextValue: () -> [Int: CGRect]) {
        value.merge(nextValue()) { _, new in new }
    }
}
#endif

/// A card's buttons in a row from its corner: the corner button (換一則, 看答案, 下一題) and, inside it, the speaker. Each is a `CornerButton` shifted in by its
/// `WidgetLayout.buttonDistance`; the row is bottom-right on small and top-right on medium (the caller's overlay alignment, which is also `corner`).
struct CornerButtons: View {
    let kinds: [CornerButtonKind]
    let corner: ButtonCorner
    let quizSlot: QuizSlot?

    init(_ kinds: [CornerButtonKind], corner: ButtonCorner, quizSlot: QuizSlot? = nil) {
        self.kinds = kinds
        self.corner = corner
        self.quizSlot = quizSlot
    }

    var body: some View {
        ZStack(alignment: corner == .bottomTrailing ? .bottomTrailing : .topTrailing) {
            ForEach(Array(kinds.enumerated()), id: \.offset) { index, kind in
                CornerButton(kind, corner: corner, quizSlot: quizSlot, index: index,
                             distance: WidgetLayout.buttonDistance(kinds, index: index))
            }
        }
    }
}

/// A button of a card: a 24pt circle (or a pill for "看答案") with a 44pt-tall tap area (Apple HIG's minimum hit target) hanging past it by negative padding, so
/// nothing grows. How far the area reaches each way is `WidgetLayout.tapTowardEdge` / `tapAwayFromEdge` (the same numbers `buttonTapRects` uses): the corner button
/// (index 0) stays in the corner, its area grows toward the widget's edges as far as the system margin (16pt, so the whole area stays inside the widget) and the other
/// 4pt inward; a pill's area is wider by the same 20pt. The others (the speaker) sit `distance` in from the corner, `WidgetLayout.buttonGap` clear of the one before,
/// and grow 2pt toward the corner and 18pt away from it. Small: the inward 4pt lands in the 4pt gap above the button row, never on the text. Medium: the top row ends where the innermost tap
/// area begins (`WidgetLayout.homeButtonReserve` and, for the word card, `wordCardButtonReserve`) and what is under it starts below the buttons. Mac renders draw the
/// same buttons without the intents.
private struct CornerButton: View {
    /// Its width, content and VoiceOver label are the kind's (`CornerButtonKind`).
    let kind: CornerButtonKind
    let corner: ButtonCorner
    /// The 看答案 button: the question on the screen it is drawn on, which its intent turns over. Without one (previews, the Mac renders) it sends the slot "0|" (position 0,
    /// no item id), which reads back as nothing revealed, so nothing turns over.
    let quizSlot: QuizSlot?
    /// 0: the corner button; more: further in, along the row.
    let index: Int
    /// From the widget's edge to this button's circle (`WidgetLayout.buttonDistance`).
    let distance: CGFloat

    init(_ kind: CornerButtonKind, corner: ButtonCorner, quizSlot: QuizSlot? = nil, index: Int = 0, distance: CGFloat = 0) {
        self.kind = kind
        self.corner = corner
        self.quizSlot = quizSlot
        self.index = index
        self.distance = distance
    }

    var body: some View {
        #if os(iOS)
        if #available(iOS 17, *) {
            switch kind {
            case .nextItem: pressable(NextItemIntent())
            case .reveal: pressable(RevealQuizIntent(slot: quizSlot ?? QuizSlot(position: 0, itemId: "")))
            case .nextQuestion: pressable(NextQuizIntent())
            case .speak(let text): pressable(SpeakTextIntent(text: text))
            }
        }
        #else
        placed(tapArea.background(
            GeometryReader { proxy in
                Color.clear.preference(key: ButtonTapFrames.self, value: [index: proxy.frame(in: .named(ButtonTapSpace.name))])
            }
        ))
        #endif
    }

    #if os(iOS)
    @available(iOS 17, *)
    private func pressable(_ intent: some AppIntent) -> some View {
        placed(Button(intent: intent) { tapArea }.buttonStyle(.plain))
    }
    #endif

    /// Hangs the tap area past its circle by negative padding and shifts it in along the row.
    private func placed(_ area: some View) -> some View {
        area.padding(insets).padding(.trailing, distance)
    }

    private var insets: EdgeInsets {
        let toward = WidgetLayout.tapTowardEdge(index: index), away = WidgetLayout.tapAwayFromEdge(index: index)
        switch corner {
        case .bottomTrailing:
            return EdgeInsets(top: -WidgetLayout.buttonInward, leading: -away, bottom: -WidgetLayout.buttonOutward, trailing: -toward)
        case .topTrailing:
            return EdgeInsets(top: -WidgetLayout.buttonOutward, leading: -away, bottom: -WidgetLayout.buttonInward, trailing: -toward)
        }
    }

    /// The face sits `tapAwayFromEdge` from the tap area's inner side.
    private var tapArea: some View {
        CornerFace(kind: kind)
            .padding(corner == .bottomTrailing ? .top : .bottom, WidgetLayout.buttonInward)
            .padding(.leading, WidgetLayout.tapAwayFromEdge(index: index))
            .frame(width: WidgetLayout.tapWidth(kind, index: index), height: WidgetLayout.buttonTapSize,
                   alignment: corner == .bottomTrailing ? .topLeading : .bottomLeading)
            .contentShape(Rectangle())
    }
}

/// .primary on the .quaternary circle or pill: well above 3:1 in light and dark mode (.secondary was not).
/// Tinted home screen (rendering mode .accented): the button is accentable, so it takes the tint color
/// instead of fading into the other white-ish content. The icon circles get a stronger fill (a shape needs 3:1). The "看答案" pill has text on it
/// (4.5:1): with the same `.tertiary` fill in the same accent group its text and its fill came out 2.3:1 to 3.4:1 apart, so in that mode the fill is a
/// dark one that does not take part in the accent (the text and a 1pt outline do), which darkens what is behind the text (render.swift's
/// `revealContrastProblems` measures it).
private struct CornerFace: View {
    let kind: CornerButtonKind
    @Environment(\.widgetRenderingMode) private var renderingMode

    private var fill: AnyShapeStyle { renderingMode == .fullColor ? AnyShapeStyle(.quaternary) : AnyShapeStyle(.tertiary) }

    var body: some View {
        Group {
            switch kind.content {
            case .symbol(let name):
                Image(systemName: name)
                    .font(.system(size: WidgetLayout.buttonIconSize, weight: .semibold))
                    .foregroundStyle(.primary)
                    .frame(width: kind.width, height: WidgetLayout.buttonSize)
                    .background(Circle().fill(fill))
                    .widgetAccentable()
            case .text(let string):
                Text(verbatim: string)
                    .font(.system(size: WidgetLayout.revealTextSize, weight: .semibold))
                    .foregroundStyle(.primary)
                    .widgetAccentable()
                    .frame(width: kind.width, height: WidgetLayout.buttonSize)
                    .background { pillBackground }
            }
        }
        .accessibilityLabel(Text(verbatim: kind.label))
    }

    /// Full color: the .quaternary fill. Tinted / vibrant: a dark fill (not accentable) with a 1pt outline (accentable), see above.
    @ViewBuilder private var pillBackground: some View {
        if renderingMode == .fullColor {
            Capsule().fill(fill)
        } else {
            Capsule().fill(Color.black.opacity(0.3))
                .overlay(Capsule().strokeBorder(.primary, lineWidth: 1).widgetAccentable())
        }
    }
}

/// The rectangular lock screen widget is one big "換一則" button on iOS 17+ (VoiceOver hint 「點一下換一則」);
/// on iOS 16 a tap opens the app, so no hint there.
private struct NextItemTapArea<Content: View>: View {
    @ViewBuilder let content: () -> Content

    var body: some View {
        #if os(iOS)
        if #available(iOS 17, *) {
            Button(intent: NextItemIntent()) { content() }
                .buttonStyle(.plain)
                .accessibilityHint(Text(verbatim: "點一下換一則"))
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
    /// Lock screen sizes get a clear container background: the system adds no padding there, so the rectangular
    /// kinds draw their own AccessoryWidgetBackground inside the view with an inset (RectangularBackdrop), and
    /// inline cannot have one.
    @ViewBuilder func widgetBackground(_ size: WidgetSize) -> some View {
        #if os(iOS)
        if #available(iOS 17, *) {
            if size.isHomeScreen {
                containerBackground(for: .widget) { Color(uiColor: .systemBackground) }
            } else {
                containerBackground(for: .widget) { Color.clear }
            }
        } else {
            if size.isHomeScreen {
                background(Color(uiColor: .systemBackground))
            } else {
                self
            }
        }
        #else
        // Mac renders: stand-in for the system background of small / medium
        if size.isHomeScreen {
            modifier(MacSystemBackground())
        } else {
            self
        }
        #endif
    }
}

#if !os(iOS)
/// Mac renders: white in light mode, black in dark mode, like iOS systemBackground. None in the tinted /
/// vibrant looks, where the system replaces the background (render.swift draws its own plate there).
private struct MacSystemBackground: ViewModifier {
    @Environment(\.widgetRenderingMode) private var renderingMode
    private static let color = Color(NSColor(name: nil) { appearance in
        appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua ? .black : .white
    })

    func body(content: Content) -> some View {
        content.background(renderingMode == .fullColor ? Self.color : Color.clear)
    }
}
#endif
