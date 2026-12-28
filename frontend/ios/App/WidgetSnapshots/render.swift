// Renders the widget views to PNG on a Mac (docs/plans/lockscreen-widget.md §4) and checks every layout.
// Not part of any Xcode target. Paths can be absolute or relative to the current folder (run from frontend/ios/App):
//   swiftc -parse-as-library ChatMateWidget/WidgetItem.swift ChatMateWidget/WidgetViews.swift WidgetSnapshots/render.swift -o <dir>/render
//   <dir>/render <output folder> <path/to/ChatMateWidget/widget-data.json> [--write-lock-screen-excluded WidgetSnapshots/lock-screen-excluded.json] [--zh-only]
//   <dir>/render <output folder> <path/to/ChatMateWidget/widget-data.json> --home-only
//   <dir>/render <output folder> <path/to/ChatMateWidget/widget-data.json> --home-sheet <sheet.png>
// (The data path may be left out only when the binary was built from absolute source paths.)
// `--zh-only` runs only the Chinese small / medium default-size checks and counter-proofs (a quick loop; the full run is what counts).
// `--home-only` runs only the example and quiz home screen checks and their counter-proofs (checkHomeCards, checkHomeCounterProofs) and, with them, the lock screen's
// line-start checks (checkLockLineStarts, checkLineStartCounterProofs); exit 1 on any problem. `--home-sheet <png>` writes one sheet of the example and quiz cards (short,
// middle and long items, both devices, the quiz's tinted faces too) to <png> and stops: a look at the real data, not a check.
// The buttons' tap areas (checkButtonTapAreas, also in --home-only): the word card, the example, the quiz question and the quiz answer, small and medium, on SE and 17 Pro: the rectangles
// WidgetLayout.buttonTapRects gives for the 換一則 / 看答案 / 下一題 button and the speaker, and the tap areas the views really draw (measured from the Mac stand-in's
// preference, ButtonTapFrames), are at least 44pt, do not overlap, are at least WidgetLayout.buttonGap apart, stay in the widget and are not over the title
// row (medium: it ends at WidgetLayout.buttonReserve; small: the text ends above the button row), the two agree, with counter-proofs for each rule.
// What the speaker says (checkSpeakerTexts, also in --home-only): every layer of the example card, the quiz answer and the word card says its title or the sentence the layer draws.
// Also the "中文關" screens (WidgetText, the "顯示中文" setting off): zhoff- samples, -zhoff check folders and a no-CJK check; content-*.png: the three "內容" settings.
// Chinese hidden also gets threshold checks at the default size on SE and 17 Pro (checkZhOffSmallMedium): small patterns keep an example (>= 90%,
// an example in any number of lines never shows only the title's opening words or fewer than 2 new ones, second opinion from TextKit), medium patterns with English ✗ ✓ keep the English example, and the
// 2-line example is used; the per-layout counts are printed as zhoff-small / zhoff-medium lines.
// Writes 30 PNGs per device (rectangular 2, example 2, small 4, medium 4, the example's home screen sizes 2 + 2, the quiz's small 7 + medium 7: question
// and answer faces and the iOS 16 look) at the default text size: one ordinary item
// per size plus the items most likely to be truncated in that size. Devices: 17 Pro light, SE light, and 17 Pro dark
// (file prefix 17pro-dark-). Then samples at bigger Dynamic Type sizes (prefix 17pro-xxxLarge-, se-accessibility3- …)
// and the tinted / vibrant looks (17pro-tinted-, 17pro-vibrant-…; the tinted ones include the quiz's question and answer faces).
// Text is measured with NSFont at the views' own points and weights (WidgetTextSize: regular, semibold, bold).
// Checks, each printed per item with a summary, at the default size, xxxLarge and accessibility3:
//   - SE small, every item (PNGs in se-small-all[-<size>]/): its layout, whether its title is cut, and whether
//     ViewThatFits drew the same layout;
//   - SE medium, every item: its variant and whether ViewThatFits drew the same one. The medium title is one line
//     and may be cut by design (tail truncation) with the English explanation and with Chinese hidden, so those two are not checked for cuts
//     here; the Chinese mode's title, phonetic and sentences are (checkChineseDefaults, below);
//   - rectangular (word / pattern) on 17 Pro and SE, every item (lock-rect-all-<device>[-<size>]/): layout, cut
//     lines, ViewThatFits;
//   - example widget on 17 Pro and SE, every item (lock-example-all-<device>[-<size>]/): layout, cut lines,
//     ViewThatFits;
//   - inline (estimate): the title WidgetInline picks for every lock screen item, at 15pt semibold.
// Lock screen exclusions (WidgetSnapshots/lock-screen-excluded.json): `left` = cut in the rectangular widget on 17 Pro
// or SE at the default size even in the short versions; `right` = the example widget fits none of its layouts on SE
// (the narrowest) at the default size. --write-lock-screen-excluded rewrites the file from these measurements.
// Exits 1 when, at any checked size:
//   - a small title is cut outside the last resort, a rectangular or example line is cut outside its last resort, or
//     even the last layout / variant does not fit;
//   - ViewThatFits (small, medium, rectangular, example) draws a different layout from the one measured here;
// and at the default size when:
//   - a lock screen item (not excluded) has a cut line in the rectangular or example widget;
//   - the committed exclusion lists differ from the measurements, or the data's lockScreen flags differ from the
//     lists (both skipped with --write-lock-screen-excluded: then the new lists count as the exclusions);
//   - the inline title WidgetInline picks is wider than the estimate (214pt);
//   - an example or quiz home screen card (checkHomeCards, on SE and 17 Pro, small and medium, the example with Chinese shown and hidden, the quiz's question,
//     answer and iOS 16 face) uses a layer that may cut, cuts a line it draws (label, sentence, translation, hint, prompt, title, phonetic), leaves room unused
//     (the reference lists in this file, held to be the views' lists), is drawn by ViewThatFits as another layer, or draws a text in other lines than that text
//     is measured in on its own (homeDrawnLineProblems: the lines and glyphs SwiftUI draws against the measure, for every text of the card); a quiz question
//     without Chinese, an answer with it, a question `when` with a Latin letter (checked on the strings the question draws apart from its prompt, and on the `when` the
//     chosen layer draws); the 看答案 text in the tinted look under 4.5:1 against its pill (revealContrastProblems: SE and 17 Pro, small and medium, a light and a dark wallpaper);
//   - an exception file (zh-default-exceptions.json, home-default-exceptions.json: read, checked and reported by the same functions) is broken, names a
//     device or a size it does not allow (the home file: SE and example-small only), has an id that is not in the data, or (the home file) has an entry that
//     is not cut in the run; a counter-proof of the home checks, the exception lists, the line starts or the other checks does not hold;
//   - a closing mark starts a line of Chinese text on a card or on the lock screen (checkLockLineStarts and the home and Chinese checks: meaning, `when`,
//     example translation, ✗ ✓ lines);
//   - the plan's stop condition is exceeded: the example widget's own exclusions over 10% of the left widget's pool,
//     or either kind keeping under 80% of its items (also with --write-lock-screen-excluded, after writing the file);
// and, with the Chinese explanation at the default size on SE and 17 Pro, small and medium (docs/plans/lockscreen-widget.md, "中文模式的文字不截斷";
// checkChineseDefaults, checkChineseCounterProofs): no layout that may cut is used, and none of the lines the chosen layout draws (title, phonetic, meaning,
// note / when, the example's English and Chinese, ✗ ✓) is cut, measured line by line apart from WholeTitleLayout; no room is left unused (a layer of the
// reference lists, zhReferenceSmallLayouts / zhReferenceMediumVariants, written in this file apart from the views' own lists and held to be the same
// list, that fits before the chosen one is a problem); on medium the title row and the meaning stay at the top, and what is under the meaning (the note / `when`, the example or ✗ ✓) is
// centered in the height left only when just one of the two groups is shown (judged by what the layer shows, not by its name; the meaning alone,
// layer e, stays at the top; the gap under the meaning at least the groups' spacing, the two gaps within 2pt unless that floor holds, measured
// from the placement the drawing made); the ids that land on layers b2, c, d, e are printed, and of the centered ones the count, the largest difference and the smallest gap. The ids in
// WidgetSnapshots/zh-default-exceptions.json ({"exceptions": [{id, device, size, reason}]}; no file = none) are the id, device and size combinations
// the owner has agreed to leave out (an id not in the data, a broken file, a device other than se / 17pro or a size other than small / medium fails the
// run; an exception that is not cut any more only prints a note); counter-proofs make the length, room, centering and list checks fail on purpose, so
// they are known to work;
// and, with the English explanation (docs/plans/lockscreen-widget.md, "英文放不下時的規則"; checkEnglishDefaults, checkEnglishFallbacks,
// checkEnglishCounterProofs):
//   - (a) at the default size on 17 Pro and SE, a layer that may cut a line or has no explanation is used by any item: the lock screen
//     pool (rectangular), every small item, every medium item (the small and medium titles that are cut by design are not counted);
//   - (b) at large, xxxLarge and accessibility3 on both devices, the chosen layout cuts the explanation or has none and the same layer
//     with one more line of explanation fits (or, with none, a later layer with one fits): room left unused. Rectangular: the lock
//     screen pool; small and medium: every item. xLarge and xxLarge are not checked (not guaranteed);
//   - (c) a rectangular or small layer that needs the title whole shows it cut (and, the small explanation, a layer that needs it whole);
//   - (d) a counter-proof does not hold: each of (b) and (c) is run on a synthetic item against a list with one layer left out (or a
//     title expectation the layer does not meet) and must report at least one problem; the complete list must choose that layer first;
//   - the English rectangular title is drawn smaller than the explanation under it (measured on the heights of the lines SwiftUI draws).
import AppKit
import SwiftUI
import WidgetKit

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
/// accessoryInline widths, assumed (not in the HIG table, not measured): about the clock's width on each screen.
let inlineWidths: [(String, CGFloat)] = [("17pro", 234), ("se", 214)]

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
    /// Tinted home screen look: the glass plate the system puts behind the widget (approximate).
    static let tintedPlate = Color(red: 0.25, green: 0.35, blue: 0.55).opacity(0.85)
    /// Vibrant lock screen looks: a light (beige) and a dark wallpaper.
    static let wallpaperLight = Color(red: 0.93, green: 0.90, blue: 0.84)
    static let wallpaperDark = Color(white: 0.15)
}

/// Dynamic Type sizes checked, with the label used in file and folder names.
let checkedTypeSizes: [(size: DynamicTypeSize, label: String)] = [
    (.large, "large"), (.xxxLarge, "xxxLarge"), (.accessibility3, "accessibility3"),
]

// MARK: - Measuring (same point sizes as WidgetTextSize)

func nsFont(_ size: WidgetTextSize, _ typeSize: DynamicTypeSize = .large) -> NSFont {
    let weight: NSFont.Weight
    switch size.weight {
    case .bold: weight = .bold
    case .semibold: weight = .semibold
    default: weight = .regular
    }
    return NSFont.systemFont(ofSize: size.points(typeSize), weight: weight)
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
    /// The "解釋" setting the shot is drawn with.
    var explanation: WidgetExplanation = .chinese
    /// Quiz sizes: the answer face.
    var quizShowsAnswer = false
    /// false: the iOS 16 look (no working buttons; the quiz is the question with the answer under it).
    var interactive = true
}

extension WidgetExplanation {
    /// Added to the names of the check folders and sample PNGs: nothing for Chinese (the original screens), "-zhoff" / "-en".
    var folderSuffix: String { self == .chinese ? "" : "-" + slug }
}

/// `.english`: the "中文關" samples with the English explanation on the shots, plus the shots that pick an item by its explanation
/// (the longest in rectangular, the tallest in small, the widest in medium).
/// `.hidden`: the "中文關" samples. The labels that pick an item by its Chinese (widest meaning, longest
/// teaching / when) are left out; added instead: the longest lock screen title (the only text left in rectangular) and
/// a pattern whose ✗ ✓ lines are Chinese (medium drops them).
@MainActor
func shots(for data: WidgetData, device: DeviceSizes, explanation: WidgetExplanation = .chinese) -> [Shot] {
    let all = shotsWithChinese(for: data, device: device) + homeCardShots(for: data, device: device)
    guard explanation != .chinese else { return all }
    let chineseOnly: Set<String> = ["widest-meaning", "longest-teaching-word", "longest-when-pattern"]
    let patterns = data.patterns.map(WidgetItem.pattern)
    let lockPool = data.forLockScreen.words.map(WidgetItem.word) + data.forLockScreen.patterns.map(WidgetItem.pattern)
    // The example widget has no English setting, so English gets no example shots (ContentSheet shows it beside 英文)
    // The quiz has no "解釋" setting: only the Chinese run draws it
    var kept = all.filter { !chineseOnly.contains($0.label) && !(explanation == .english && $0.size.isExample) && !$0.size.isQuiz }
    kept.append(Shot(size: .rectangular, label: "widest-title",
                     item: maxBy(lockPool) { lineWidth($0.lockTitle, nsFont(.accessoryTitle)) }))
    kept.append(Shot(size: .rectangular, label: "longest-title",
                     item: maxBy(lockPool) { lineWidth($0.title, nsFont(.accessoryTitle)) }))
    // What fills small and medium instead of the Chinese: the English example (small), the collocations (medium word)
    let smallWidth = device.small.width - WidgetLayout.systemPadding * 2
    let caption = nsFont(.caption)
    kept.append(Shot(size: .small, label: "tallest-example-word",
                     item: maxBy(data.words.map(WidgetItem.word)) { wrappedHeight($0.example.en, caption, width: smallWidth) }))
    kept.append(Shot(size: .small, label: "tallest-example-pattern",
                     item: maxBy(patterns) { wrappedHeight($0.example.en, caption, width: smallWidth) }))
    kept.append(Shot(size: .medium, label: "longest-collocations-word",
                     item: maxBy(data.words.map(WidgetItem.word)) { lineWidth($0.collocationsLine(skippingCJK: true) ?? "", caption) }))
    if let cjk = patterns.first(where: { WidgetText($0).mistake != nil && WidgetText($0, explanation: .hidden).mistake == nil }) {
        kept.append(Shot(size: .medium, label: "chinese-mistake-pattern", item: cjk))
    }
    if explanation == .english {
        let body = nsFont(.body), accessory = nsFont(.accessory)
        let everything = data.words.map(WidgetItem.word) + patterns
        kept.append(Shot(size: .rectangular, label: "longest-definition",
                         item: maxBy(lockPool) { lineWidth($0.definition ?? "", accessory) }))
        kept.append(Shot(size: .small, label: "tallest-definition-word",
                         item: maxBy(data.words.map(WidgetItem.word)) { wrappedHeight($0.definition ?? "", body, width: smallWidth) }))
        kept.append(Shot(size: .small, label: "tallest-definition-pattern",
                         item: maxBy(patterns) { wrappedHeight($0.title, nsFont(.title), width: smallWidth) + wrappedHeight($0.definition ?? "", body, width: smallWidth) }))
        kept.append(Shot(size: .medium, label: "longest-definition",
                         item: maxBy(everything) { lineWidth($0.definition ?? "", body) }))
    }
    return kept.map { Shot(size: $0.size, label: $0.label, item: $0.item, explanation: explanation) }
}

/// The example kind's and the quiz's home screen samples: an ordinary item and the longest example (and, for the quiz, the longest `when`).
@MainActor
func homeCardShots(for data: WidgetData, device: DeviceSizes) -> [Shot] {
    let words = data.words.map(WidgetItem.word), patterns = data.patterns.map(WidgetItem.pattern), all = words + patterns
    let ordinary = all.first { $0.id == ordinaryId } ?? .word(WidgetContent.builtIn)
    let width = contentSize(device.small).width
    let longestExample = maxBy(all) { wrappedHeight($0.example.en, nsFont(.bodyTitle), width: width) }
    let longestTitle = maxBy(patterns) { wrappedHeight($0.title, nsFont(.title), width: width) }
    var out: [Shot] = []
    for size in [WidgetSize.exampleSmall, .exampleMedium] {
        out.append(Shot(size: size, label: "ordinary", item: ordinary))
        out.append(Shot(size: size, label: "longest-example", item: longestExample))
    }
    for size in [WidgetSize.quizSmall, .quizMedium] {
        out.append(Shot(size: size, label: "question-ordinary", item: ordinary))
        // The longest `when` the question face really draws: no Latin letter (else it is never shown) and on the layer the card picks here, measured at the
        // size the face draws it in (`.caption`, the question's secondary text)
        let homeFamily: HomeFamily = size == .quizSmall ? .small : .medium
        let drawsWhen = patterns.filter { item in
            guard let when = item.quizWhen, !when.containsLatinLetter else { return false }
            let layers = HomeCardView.layers(item: item, card: .question, family: homeFamily, explanation: .chinese)
            return layers[homeFit(item, questionHomeCase, homeFamily, device, .large, layers: layers).index].showsWhen
        }
        let whenWidth = homeContent(device, homeFamily).width
        let longestWhen = drawsWhen.isEmpty ? nil : maxBy(drawsWhen) { wrappedHeight($0.quizWhen ?? "", nsFont(.caption), width: whenWidth) }
        if longestWhen == nil { print("NOTE: no pattern draws its `when` on the \(homeFamily) question face: the question-longest-when sample is left out") }
        if let longestWhen { out.append(Shot(size: size, label: "question-longest-when", item: longestWhen)) }
        out.append(Shot(size: size, label: "answer-ordinary", item: ordinary, quizShowsAnswer: true))
        out.append(Shot(size: size, label: "answer-longest-example", item: longestExample, quizShowsAnswer: true))
        out.append(Shot(size: size, label: "answer-longest-title", item: longestTitle, quizShowsAnswer: true))
        out.append(Shot(size: size, label: "ios16-ordinary", item: ordinary, interactive: false))
        out.append(Shot(size: size, label: "ios16-longest-example", item: longestExample, interactive: false))
    }
    return out
}

func shotsWithChinese(for data: WidgetData, device: DeviceSizes) -> [Shot] {
    let words = data.words.map(WidgetItem.word)
    let patterns = data.patterns.map(WidgetItem.pattern)
    let all = words + patterns
    let lockPool = data.forLockScreen.words.map(WidgetItem.word) + data.forLockScreen.patterns.map(WidgetItem.pattern)
    let ordinary = all.first { $0.id == ordinaryId } ?? .word(WidgetContent.builtIn)
    let pad = WidgetLayout.systemPadding
    let smallWidth = device.small.width - pad * 2
    let accessoryWidth = device.rectangular.width - WidgetLayout.accessoryInsetH * 2

    let title = nsFont(.title), body = nsFont(.body)
    let caption = nsFont(.caption), accessory = nsFont(.accessory)
    let exampleEn = nsFont(.exampleEn(ExampleLayout.candidates[0].english))
    let exampleZh = nsFont(.exampleZh(ExampleLayout.candidates[0].chinese))

    return [
        Shot(size: .rectangular, label: "ordinary", item: ordinary),
        Shot(size: .rectangular, label: "widest-meaning",
             item: maxBy(all) { lineWidth($0.meaning, accessory) }),

        Shot(size: .example, label: "ordinary", item: ordinary),
        // The lock screen item whose example (and Chinese) wraps tallest at layout ①'s sizes
        Shot(size: .example, label: "tallest-example",
             item: maxBy(lockPool) {
                 wrappedHeight($0.lockExample.en, exampleEn, width: accessoryWidth)
                     + wrappedHeight($0.lockExample.zh, exampleZh, width: accessoryWidth)
             }),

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
        // A pattern shows `when` below the meaning
        Shot(size: .small, label: "tallest-pattern",
             item: maxBy(patterns) {
                 wrappedHeight($0.title, title, width: smallWidth) + wrappedHeight($0.meaning, body, width: smallWidth)
                     + wrappedHeight($0.teaching ?? "", caption, width: smallWidth)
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
func smallWordTitlePoints(_ title: String, width: CGFloat, _ typeSize: DynamicTypeSize = .large) -> CGFloat {
    let available = width - WidgetLayout.systemPadding * 2
    let points = WidgetTextSize.title.points(typeSize)
    let scale = min(1, available / lineWidth(title, nsFont(.title, typeSize)))
    return points * max(scale, WidgetLayout.minimumScale(WidgetLayout.wordTitleMinScale, at: points))
}

// MARK: - Layout checks (same candidates and order as the views' ViewThatFits)

func contentSize(_ size: CGSize) -> CGSize {
    CGSize(width: size.width - WidgetLayout.systemPadding * 2, height: size.height - WidgetLayout.systemPadding * 2)
}

/// Ideal size of a SwiftUI view at `width`, the height left open (what ViewThatFits compares).
@MainActor
func idealSize<V: View>(_ view: V, width: CGFloat, _ typeSize: DynamicTypeSize) -> CGSize {
    // A pool per measurement: main() never returns to the run loop, and every hosting view kept until the end adds to
    // SwiftUI's attribute graph, whose table has a fixed size (the process aborted in it once the checks grew)
    autoreleasepool {
        NSHostingController(rootView: view.environment(\.dynamicTypeSize, typeSize))
            .sizeThatFits(in: CGSize(width: width, height: .greatestFiniteMagnitude))
    }
}

struct SmallFit {
    let index: Int
    let layout: SmallLayout
    let titleCut: Bool
    /// The English explanation is cut in the chosen layout (measured apart from WholeTitleLayout; false without one).
    var definitionCut = false
    let fitsSomewhere: Bool
}

/// The first SmallLayout whose SmallBody fits the small content area (WholeTitleLayout makes a cut title
/// not fit), else the last one, like ViewThatFits. `titleCut` is measured apart from WholeTitleLayout:
/// a pattern title needs more lines than its limit at its size; a word title does not fit one line even
/// at its smallest scale.
@MainActor
func smallFit(_ item: WidgetItem, size: CGSize, _ typeSize: DynamicTypeSize, explanation: WidgetExplanation = .chinese,
              layouts: [SmallLayout]? = nil) -> SmallFit {
    let content = contentSize(size)
    let candidates = layouts ?? SmallLayout.candidates(for: item, explanation: explanation)
    let fitting = candidates.firstIndex {
        idealSize(SmallBody(item: item, layout: $0, explanation: explanation), width: content.width, typeSize).height <= content.height + 0.5
    }
    let index = fitting ?? candidates.count - 1
    let layout = candidates[index]
    let points = layout.title.points(typeSize) * (item.isWord ? layout.titleMinimumScale(isWord: true, typeSize) : 1)
    func titleHeight(_ lines: Int?) -> CGFloat {
        idealSize(Text(verbatim: item.title).font(.system(size: points, weight: layout.title.weight)).lineLimit(lines),
                  width: content.width, typeSize).height
    }
    let cut = titleHeight(nil) > titleHeight(layout.titleLines) + 0.5
    var definitionCut = false
    if explanation == .english, layout.meaningLines > 0, let definition = item.definition {
        definitionCut = isLineCut(definition, layout.meaning, lines: layout.meaningLines, chinese: false, minScale: 1,
                                  width: content.width, typeSize)
    }
    return SmallFit(index: index, layout: layout, titleCut: cut, definitionCut: definitionCut, fitsSomewhere: fitting != nil)
}

/// Pixels of a view at `size` (white background, light mode).
@MainActor
func pixels<V: View>(_ view: V, size: CGSize, _ typeSize: DynamicTypeSize) -> Data? {
    let renderer = ImageRenderer(content: view
        .frame(width: size.width, height: size.height).background(Color.white)
        .environment(\.colorScheme, .light).environment(\.dynamicTypeSize, typeSize))
    renderer.scale = RenderStyle.scale
    guard let image = renderer.cgImage, let data = image.dataProvider?.data else { return nil }
    return data as Data
}

/// Pixels of `view` once its renders have settled: the first renders of a process can differ from later ones by a
/// pixel or two (cold glyph / layout caches: the same view, rendered six times in a fresh process, gave 2 or 3
/// different images, the first ones apart from the rest), so it is rendered again until two renders in a row agree.
@MainActor
func settledPixels<V: View>(_ view: V, size: CGSize, _ typeSize: DynamicTypeSize) -> Data? {
    var last = pixels(view, size: size, typeSize)
    for _ in 0..<8 {
        guard let before = last, let next = pixels(view, size: size, typeSize) else { return nil }
        if before == next { return next }
        last = next
    }
    return last
}

/// Whether ViewThatFits's drawing (`all`) and the one layout it should have chosen (`one`) are the same picture. Equal
/// pixels at the first try is enough; else both are compared again once their renders have settled (settledPixels), so
/// a cold first render is not mistaken for a different layout, while two layouts that really differ still do.
@MainActor
func samePicture<A: View, B: View>(_ all: A, _ one: B, size: CGSize, _ typeSize: DynamicTypeSize) -> Bool {
    guard let a = pixels(all, size: size, typeSize), let b = pixels(one, size: size, typeSize) else { return false }
    if a == b { return true }
    guard let a2 = settledPixels(all, size: size, typeSize), let b2 = settledPixels(one, size: size, typeSize) else { return false }
    return a2 == b2
}

/// The small view as ViewThatFits draws it, and with only `layout` offered: equal pixels means
/// ViewThatFits chose the same layout as smallFit.
@MainActor
func sameAsViewThatFits(_ item: WidgetItem, layout: SmallLayout, size: CGSize, _ typeSize: DynamicTypeSize,
                        explanation: WidgetExplanation = .chinese) -> Bool {
    samePicture(SmallView(item: item, explanation: explanation), SmallView(item: item, explanation: explanation, layouts: [layout]),
                size: size, typeSize)
}

/// Same for the medium view and mediumFit (nil: none fits, so ViewThatFits shows the last variant).
@MainActor
func sameAsViewThatFits(_ item: WidgetItem, mediumVariant index: Int?, size: CGSize, _ typeSize: DynamicTypeSize,
                        explanation: WidgetExplanation = .chinese) -> Bool {
    let variants = MediumView.variants(for: item, explanation: explanation)
    return samePicture(MediumView(item: item, explanation: explanation),
                MediumView(item: item, explanation: explanation, only: variants[index ?? variants.count - 1]), size: size, typeSize)
}

/// Same for the example view and exampleFit.
@MainActor
func sameAsViewThatFits(_ item: WidgetItem, layout: ExampleLayout, size: CGSize, _ typeSize: DynamicTypeSize,
                        explanation: WidgetExplanation = .chinese) -> Bool {
    samePicture(ExampleView(item: item, explanation: explanation), ExampleView(item: item, explanation: explanation, only: layout),
                size: size, typeSize)
}

/// Same for the rectangular view and rectangularFit.
@MainActor
func sameAsViewThatFits(_ item: WidgetItem, layout: RectangularLayout, size: CGSize, _ typeSize: DynamicTypeSize,
                        explanation: WidgetExplanation = .chinese) -> Bool {
    samePicture(RectangularView(item: item, explanation: explanation), RectangularView(item: item, explanation: explanation, only: layout),
                size: size, typeSize)
}

/// Index of the first medium variant that fits, nil when none does.
@MainActor
func mediumFit(_ item: WidgetItem, size: CGSize, _ typeSize: DynamicTypeSize, explanation: WidgetExplanation = .chinese,
               variants: [MediumVariant]? = nil) -> Int? {
    let content = contentSize(size)
    return (variants ?? MediumView.variants(for: item, explanation: explanation)).firstIndex {
        idealSize(MediumBody(item: item, variant: $0, explanation: explanation), width: content.width, typeSize).height <= content.height + 0.5
    }
}

/// With the English explanation: whether the medium variant's explanation needs more lines than the variant gives it
/// (measured apart from WholeTitleLayout, like `smallFit`'s `definitionCut`); false without one.
@MainActor
func mediumDefinitionCut(_ item: WidgetItem, variant: MediumVariant, size: CGSize, _ typeSize: DynamicTypeSize) -> Bool {
    guard variant.definitionLines > 0, let definition = item.definition else { return false }
    return isLineCut(definition, .body, lines: variant.definitionLines, chinese: false, minScale: 1,
                     width: contentSize(size).width, typeSize)
}

struct RectangularFit {
    let index: Int
    let layout: RectangularLayout
    /// The title is cut in the chosen layout (allowed only where `allowsCutTitle`)
    let titleCut: Bool
    /// The second line (the Chinese meaning or the English explanation) is cut in the chosen layout (allowed only where `allowsCutMeaning`)
    let meaningCut: Bool
    let fitsSomewhere: Bool

    /// A line is cut (the title or the second line)
    var cut: Bool { titleCut || meaningCut }
}

/// Whether a lock screen line needs more lines than `lines` at `minScale` of its size (AccessoryLine's probe).
@MainActor
func isLineCut(_ text: String, _ textSize: WidgetTextSize, lines: Int, chinese: Bool, minScale: CGFloat,
               width: CGFloat, _ typeSize: DynamicTypeSize) -> Bool {
    guard lines > 0 else { return false }
    let points = textSize.points(typeSize)
    let probe = points * WidgetLayout.minimumScale(minScale, at: points)
    func height(_ limit: Int?) -> CGFloat {
        idealSize(Text(verbatim: text).font(.system(size: probe, weight: textSize.weight))
                    .lineLimit(limit).chineseTypesetting(chinese),
                  width: width, typeSize).height
    }
    return height(nil) > height(lines) + 0.5
}

/// The rectangular layout ViewThatFits shows (first that fits, else the last), and whether any of its lines is
/// cut, measured apart from WholeTitleLayout: a line needs more lines than its limit even at its minimum scale. The title and
/// the second line are measured apart (the English last resorts may cut one and not the other).
/// No system margin on the lock screen; the backdrop inset is inside the view. `layouts`: another candidate list than the
/// view's own (the counter-proofs of `checkEnglishFallbacks`).
@MainActor
func rectangularFit(_ item: WidgetItem, size: CGSize, _ typeSize: DynamicTypeSize, explanation: WidgetExplanation = .chinese,
                    layouts: [RectangularLayout]? = nil) -> RectangularFit {
    let candidates = layouts ?? RectangularLayout.candidates(for: item, explanation: explanation)
    let width = size.width - WidgetLayout.accessoryInsetH * 2
    let height = size.height - WidgetLayout.accessoryInsetV * 2
    let fitting = candidates.firstIndex {
        idealSize(RectangularBody(item: item, layout: $0, explanation: explanation), width: width, typeSize).height <= height + 0.5
    }
    let index = fitting ?? candidates.count - 1
    let layout = candidates[index]
    func isCut(_ text: String, _ textSize: WidgetTextSize, lines: Int, chinese: Bool, minScale: CGFloat = WidgetLayout.accessoryMinScale) -> Bool {
        isLineCut(text, textSize, lines: lines, chinese: chinese, minScale: minScale, width: width, typeSize)
    }
    // With the English explanation under it the title may not shrink below the explanation's size (RectangularBody)
    let title = layout.short ? item.lockTitle : item.title
    let underExplanation = explanation == .english && layout.meaningLines > 0 && item.definition != nil
    let titleScale = underExplanation
        ? WidgetLayout.minimumScale(WidgetLayout.accessoryMinScale, notBelow: layout.secondLine, of: .accessoryTitle, typeSize)
        : WidgetLayout.accessoryMinScale
    // Without Chinese the second line is the English explanation (English) or has no lines (hidden)
    let second = explanation == .english ? (item.definition ?? "") : (layout.short ? item.lockMeaning : item.meaning)
    let titleCut = isCut(title, .accessoryTitle, lines: layout.titleLines, chinese: false, minScale: titleScale)
    let meaningCut = isCut(second, layout.secondLine, lines: layout.meaningLines, chinese: explanation != .english)
    return RectangularFit(index: index, layout: layout, titleCut: titleCut, meaningCut: meaningCut, fitsSomewhere: fitting != nil)
}

struct ExampleFit {
    let index: Int
    let layout: ExampleLayout
    /// The English or the Chinese is cut in the chosen layout (allowed only in the last resort)
    let cut: Bool
    let fitsSomewhere: Bool
}

/// The example layout ViewThatFits shows, and whether a sentence is cut there (at the layout's own size: the
/// example widget never shrinks).
@MainActor
func exampleFit(_ item: WidgetItem, size: CGSize, _ typeSize: DynamicTypeSize, explanation: WidgetExplanation = .chinese) -> ExampleFit {
    let candidates = ExampleLayout.candidates(explanation: explanation)
    let width = size.width - WidgetLayout.accessoryInsetH * 2
    let height = size.height - WidgetLayout.accessoryInsetV * 2
    let fitting = candidates.firstIndex {
        idealSize(ExampleBody(item: item, layout: $0, explanation: explanation), width: width, typeSize).height <= height + 0.5
    }
    let index = fitting ?? candidates.count - 1
    let layout = candidates[index]
    let cut = isLineCut(item.lockExample.en, .exampleEn(layout.english), lines: layout.englishLines, chinese: false,
                        minScale: 1, width: width, typeSize)
        || isLineCut(item.lockExample.zh, .exampleZh(layout.chinese), lines: layout.chineseLines, chinese: true,
                     minScale: 1, width: width, typeSize)
    return ExampleFit(index: index, layout: layout, cut: cut, fitsSomewhere: fitting != nil)
}

// MARK: - Rendering

struct Frame: View {
    let shot: Shot
    let size: CGSize
    let colorScheme: ColorScheme
    let typeSize: DynamicTypeSize

    var body: some View {
        let isSystem = shot.size.isHomeScreen
        WidgetContentView(item: shot.item, size: shot.size, explanation: shot.explanation, quizShowsAnswer: shot.quizShowsAnswer, interactive: shot.interactive)
            .frame(width: size.width, height: size.height)
            .clipShape(RoundedRectangle(cornerRadius: isSystem ? RenderStyle.systemCornerRadius : 0, style: .continuous))
            .padding(RenderStyle.backdropPadding)
            .background(colorScheme == .dark ? RenderStyle.backdropDark : RenderStyle.backdropLight)
            .environment(\.colorScheme, colorScheme)
            .environment(\.dynamicTypeSize, typeSize)
    }
}

@MainActor
func render(_ shot: Shot, size: CGSize, colorScheme: ColorScheme, typeSize: DynamicTypeSize = .large, to url: URL) throws {
    // Dynamic NSColors (WidgetColors, the stand-in background) resolve against the current appearance
    let appearance = NSAppearance(named: colorScheme == .dark ? .darkAqua : .aqua)!
    var result: Result<Void, Error> = .success(())
    appearance.performAsCurrentDrawingAppearance {
        result = Result { try renderPNG(Frame(shot: shot, size: size, colorScheme: colorScheme, typeSize: typeSize), to: url) }
    }
    try result.get()
}

/// Approximations of the system's other looks (the system effects themselves only exist on a device):
/// - tinted home screen (rendering mode .accented): dark appearance, everything desaturated, on a tinted glass
///   plate. The tint the system gives accentable parts (title, "換一則") is not drawn.
/// - lock screen (rendering mode .vibrant): dark appearance, desaturated, on a light or a dark wallpaper.
enum Look: String, CaseIterable {
    case tinted, vibrantLightWallpaper = "vibrant-light-wallpaper", vibrantDarkWallpaper = "vibrant-dark-wallpaper"
}

struct LookFrame: View {
    let shot: Shot
    let size: CGSize
    let look: Look

    var body: some View {
        let isSystem = shot.size.isHomeScreen
        WidgetContentView(item: shot.item, size: shot.size, explanation: shot.explanation, quizShowsAnswer: shot.quizShowsAnswer, interactive: shot.interactive)
            .frame(width: size.width, height: size.height)
            .background(look == .tinted ? RenderStyle.tintedPlate : Color.clear)
            .clipShape(RoundedRectangle(cornerRadius: isSystem ? RenderStyle.systemCornerRadius : 0, style: .continuous))
            .grayscale(1)
            .environment(\.widgetRenderingMode, look == .tinted ? .accented : .vibrant)
            .environment(\.colorScheme, .dark)
            .padding(RenderStyle.backdropPadding)
            .background(look == .vibrantDarkWallpaper ? RenderStyle.wallpaperDark : RenderStyle.wallpaperLight)
    }
}

@MainActor
func renderLook(_ shot: Shot, size: CGSize, look: Look, to url: URL) throws {
    var result: Result<Void, Error> = .success(())
    NSAppearance(named: .darkAqua)!.performAsCurrentDrawingAppearance {
        result = Result {
            let renderer = ImageRenderer(content: LookFrame(shot: shot, size: size, look: look))
            renderer.scale = RenderStyle.scale
            guard let cgImage = renderer.cgImage,
                  let png = NSBitmapImageRep(cgImage: cgImage).representation(using: .png, properties: [:]) else {
                throw NSError(domain: "render", code: 1, userInfo: [NSLocalizedDescriptionKey: "could not render \(url.lastPathComponent)"])
            }
            try png.write(to: url)
        }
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

func size(of shot: Shot, on device: DeviceSizes) -> CGSize? {
    size(of: shot.size, on: device)
}

/// The widget's size on a device (nil for inline, which has none to draw).
func size(of size: WidgetSize, on device: DeviceSizes) -> CGSize? {
    switch size {
    case .rectangular, .example: return device.rectangular
    case .small, .exampleSmall, .quizSmall: return device.small
    case .medium, .exampleMedium, .quizMedium: return device.medium
    case .inline: return nil
    }
}

/// Every item in the SE small size at one Dynamic Type size: PNGs, one line each, a summary.
/// Returns the problems found (empty when all is well).
@MainActor
func checkSmallAll(_ items: [WidgetItem], _ typeSize: DynamicTypeSize, label: String, into outDir: URL,
                   explanation: WidgetExplanation = .chinese) throws -> [String] {
    let folder = (label == "large" ? "se-small-all" : "se-small-all-\(label)") + explanation.folderSuffix
    let dir = outDir.appendingPathComponent(folder, isDirectory: true)
    try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
    var perLayout: [String: Int] = [:]
    var cutTotal = 0, definitionCutTotal = 0, problems: [String] = []
    var counts = (cutOutside: 0, differs: 0, overflow: 0)
    for (n, item) in items.enumerated() {
        let fit = smallFit(item, size: iPhoneSE.small, typeSize, explanation: explanation)
        let same = sameAsViewThatFits(item, layout: fit.layout, size: iPhoneSE.small, typeSize, explanation: explanation)
        let name = String(format: "%03d-", n + 1) + item.id.replacingOccurrences(of: ":", with: "_") + ".png"
        try render(Shot(size: .small, label: "all", item: item, explanation: explanation), size: iPhoneSE.small, colorScheme: .light,
                   typeSize: typeSize, to: dir.appendingPathComponent(name))
        let kind = item.isWord ? "word" : "pattern"
        perLayout["\(kind) \(fit.layout.label)", default: 0] += 1
        if fit.titleCut { cutTotal += 1 }
        if fit.titleCut && !fit.layout.allowsCutTitle {
            counts.cutOutside += 1
            problems.append("\(folder)/\(name): title cut in \(fit.layout.label), not the last resort")
        }
        if fit.definitionCut && fit.layout.meaningMustBeWhole {
            problems.append("\(folder)/\(name): explanation cut in \(fit.layout.label), which needs it whole")
        }
        if fit.definitionCut { definitionCutTotal += 1 }
        if !same {
            counts.differs += 1
            problems.append("\(folder)/\(name): ViewThatFits drew a different layout from \(fit.layout.label)")
        }
        if !fit.fitsSomewhere {
            counts.overflow += 1
            problems.append("\(folder)/\(name): not even the last layout fits")
        }
        if explanation != .chinese, !item.isWord, fit.layout.exampleLines >= 1,
           exampleEchoesTitleByTextKit(example: item.example.en, title: item.title, lines: fit.layout.exampleLines,
                                       width: contentSize(iPhoneSE.small).width, typeSize) {
            problems.append("\(folder)/\(name): the example shows no more than the title's opening words in \(fit.layout.label)")
        }
        print("\(folder)/\(name)\tlayout \(fit.index + 1)/\(SmallLayout.candidates(for: item, explanation: explanation).count) \(fit.layout.label)"
              + "\ttitle \(fit.titleCut ? "CUT" : "whole")\tViewThatFits \(same ? "same" : "DIFFERENT")"
              + (fit.fitsSomewhere ? "" : "\tOVERFLOW"))
    }
    // The order is the union over all items (first seen), so layers only some items have (an own lock screen example) are counted too.
    var order: [String] = []
    for kind in [false, true] {
        for item in items where item.isWord == kind {
            for l in SmallLayout.candidates(for: item, explanation: explanation) {
                let key = (kind ? "word " : "pattern ") + l.label
                if !order.contains(key) { order.append(key) }
            }
        }
    }
    let patternOrder = order.filter { $0.hasPrefix("pattern ") }, wordOrder = order.filter { $0.hasPrefix("word ") }
    print("\(folder): " + (patternOrder + wordOrder).map { "\($0) \(perLayout[$0] ?? 0)" }.joined(separator: ", "))
    print("\(folder): \(items.filter { !$0.isWord }.count) patterns + \(items.filter(\.isWord).count) words, "
          + "title cut \(cutTotal) (outside the last resort \(counts.cutOutside)), "
          + (explanation == .english ? "explanation cut \(definitionCutTotal), " : "")
          + "ViewThatFits differs \(counts.differs), nothing fits \(counts.overflow)")
    return problems
}

/// Every item in the SE medium size at one Dynamic Type size: which variant fits, and whether ViewThatFits drew
/// the same one. (The medium title is one line and may be cut by design, so cut titles are not counted.)
@MainActor
func checkMedium(_ items: [WidgetItem], _ typeSize: DynamicTypeSize, label shortLabel: String, explanation: WidgetExplanation = .chinese) -> [String] {
    let label = shortLabel + explanation.folderSuffix
    var medium: [Int: Int] = [:], problems: [String] = [], differs = 0, definitionCut = 0
    for item in items {
        let fit = mediumFit(item, size: iPhoneSE.medium, typeSize, explanation: explanation)
        if let i = fit {
            medium[i, default: 0] += 1
            // The English explanation is cut only in the variants that allow it
            let variant = MediumView.variants(for: item, explanation: explanation)[i]
            if mediumDefinitionCut(item, variant: variant, size: iPhoneSE.medium, typeSize) {
                definitionCut += 1
                if variant.definitionMustBeWhole {
                    problems.append("se medium \(label) \(item.id): explanation cut in a variant that needs it whole (\(variant.label))")
                }
            }
        } else {
            problems.append("se medium \(label) \(item.id): not even the last variant fits")
        }
        if !sameAsViewThatFits(item, mediumVariant: fit, size: iPhoneSE.medium, typeSize, explanation: explanation) {
            differs += 1
            problems.append("se medium \(label) \(item.id): ViewThatFits drew a different variant from \((fit ?? -1) + 1)")
        }
    }
    print("se-medium-\(label): variant (1 = fullest) " + medium.keys.sorted().map { "\($0 + 1): \(medium[$0]!)" }.joined(separator: ", ")
          + "; ViewThatFits differs \(differs)" + (explanation == .english ? "; explanation cut \(definitionCut)" : ""))
    return problems
}

/// The height of the first line of every Text SwiftUI draws (hidden views are not drawn). SwiftUI draws each Text more than once and
/// the draws carry no position or identity, so the result is only a list of heights (not in any known order): measure one Text at a
/// time (see `titleOnly`).
final class DrawnLines { var heights: [CGFloat] = [] }
struct LineHeightRenderer: TextRenderer {
    let box: DrawnLines
    func draw(layout: Text.Layout, in ctx: inout GraphicsContext) {
        if let first = layout.first { box.heights.append(first.typographicBounds.ascent + first.typographicBounds.descent) }
        for line in layout { ctx.draw(line) }
    }
}

/// The height of the first line of the Text `view` actually draws at `width`: the font size it ends up at after minimumScaleFactor
/// decides the height, so a title drawn smaller has the smaller height. nil unless `view` draws exactly one Text (however often SwiftUI
/// draws it).
@MainActor
func drawnLineHeight<V: View>(_ view: V, width: CGFloat, _ typeSize: DynamicTypeSize) -> CGFloat? {
    let box = DrawnLines()
    let framed = view.textRenderer(LineHeightRenderer(box: box))
        .frame(width: width, alignment: .leading)
        .fixedSize(horizontal: false, vertical: true)
        .environment(\.dynamicTypeSize, typeSize)
    _ = ImageRenderer(content: framed).nsImage
    guard let first = box.heights.first, box.heights.allSatisfy({ abs($0 - first) < 0.01 }) else { return nil }
    return first
}

/// The item with an empty explanation: the explanation line draws nothing (an empty Text has no line), so the rectangular body draws the
/// title alone, with the limits it has under an explanation (RectangularBody tells that by `definition != nil`).
func titleOnly(_ item: WidgetItem) -> WidgetItem {
    switch item {
    case .word(var w): w.definition = ""; return .word(w)
    case .pattern(var p): p.definition = ""; return .pattern(p)
    }
}

/// Every item in the rectangular lock screen size of 17 Pro and SE at one Dynamic Type size (PNGs in
/// lock-rect-all-<device>[-<size>]/). Only the last resorts may cut (at the default size, main() also fails a cut
/// item that is not excluded): the title only where `allowsCutTitle`, the second line only where `allowsCutMeaning`.
/// Returns the ids cut at this size on either device.
@MainActor
func checkRectangular(_ items: [WidgetItem], _ typeSize: DynamicTypeSize, label: String, into outDir: URL,
                      explanation: WidgetExplanation = .chinese) throws
    -> (problems: [String], cut: Set<String>) {
    var problems: [String] = [], allCut: Set<String> = []
    for device in [iPhone17Pro, iPhoneSE] {
        let folder = "lock-rect-all-\(device.name)" + (label == "large" ? "" : "-\(label)") + explanation.folderSuffix
        let dir = outDir.appendingPathComponent(folder, isDirectory: true)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        var perLayout: [String: Int] = [:], cutIds: [String] = []
        var titleSmaller = 0, titleShrunk = 0, bothShown = 0
        let width = device.rectangular.width - WidgetLayout.accessoryInsetH * 2
        // The title's normal height, to tell a shrunk title from an unshrunk one
        let normalTitle = drawnLineHeight(Text(verbatim: "Ag").font(WidgetTextSize.accessoryTitle.font(typeSize)), width: width, typeSize) ?? 0
        for (n, item) in items.enumerated() {
            let fit = rectangularFit(item, size: device.rectangular, typeSize, explanation: explanation)
            perLayout[fit.layout.label, default: 0] += 1
            let name = String(format: "%03d-", n + 1) + item.id.replacingOccurrences(of: ":", with: "_") + ".png"
            try render(Shot(size: .rectangular, label: "all", item: item, explanation: explanation), size: device.rectangular, colorScheme: .dark,
                       typeSize: typeSize, to: dir.appendingPathComponent(name))
            if fit.cut { cutIds.append(item.id) }
            let same = sameAsViewThatFits(item, layout: fit.layout, size: device.rectangular, typeSize, explanation: explanation)
            if !same { problems.append("\(folder)/\(name): ViewThatFits drew a different layout from \(fit.layout.label)") }
            if fit.cut { allCut.insert(item.id) }
            problems += rectangularCutProblems(fit, where: "\(folder)/\(name)", expectsWholeTitle: !fit.layout.allowsCutTitle,
                                               expectsWholeMeaning: !fit.layout.allowsCutMeaning)
            if !fit.fitsSomewhere { problems.append("\(folder)/\(name): not even the last layout fits") }
            // With the English explanation the title is never drawn smaller than the explanation under it: measured on what the
            // layout draws (the height of the title's line as SwiftUI draws it after shrinking), not on the limit the view is given.
            // The title must be at least as tall as a bold line at the explanation's own size (what the title may shrink to)
            var sizes = ""
            if explanation == .english, fit.layout.meaningLines > 0, item.definition != nil {
                let drawn = drawnLineHeight(RectangularBody(item: titleOnly(item), layout: fit.layout, explanation: explanation), width: width, typeSize)
                let floor = drawnLineHeight(Text(verbatim: "Ag").font(.system(size: fit.layout.secondLine.points(typeSize), weight: .bold)),
                                            width: width, typeSize)
                if let drawn, let floor {
                    bothShown += 1
                    if drawn < normalTitle - 0.01 { titleShrunk += 1 }
                    if drawn + 0.01 < floor {
                        titleSmaller += 1
                        problems.append("\(folder)/\(name): the title is drawn smaller than the explanation: its line is \(String(format: "%.0f", drawn)) high, "
                                        + "a title at the explanation's size \(String(format: "%.0f", floor)) (\(fit.layout.label))")
                    }
                    sizes = String(format: "\ttitle line %.0f (at the explanation's size %.0f)", drawn, floor)
                } else {
                    problems.append("\(folder)/\(name): could not measure the title's line in \(fit.layout.label)")
                }
            }
            print("\(folder)/\(name)\t\(fit.layout.label)\t\(fit.cut ? "CUT" : "whole")\tViewThatFits \(same ? "same" : "DIFFERENT")"
                  + (fit.fitsSomewhere ? "" : "\tOVERFLOW") + sizes)
        }
        let order = items.flatMap { RectangularLayout.candidates(for: $0, explanation: explanation).map(\.label) }
            .reduce(into: [String]()) { if !$0.contains($1) { $0.append($1) } }
        print("\(folder): " + order.map { "\($0) \(perLayout[$0] ?? 0)" }.joined(separator: ", ")
              + "; cut \(cutIds.count)" + (cutIds.isEmpty ? "" : " (\(cutIds.joined(separator: ", ")))"))
        if explanation == .english {
            print("\(folder): title and explanation both shown \(bothShown), title shrunk \(titleShrunk), "
                  + "title drawn smaller than the explanation \(titleSmaller)")
        }
    }
    return (problems, allCut)
}

/// The problems of one rectangular fit's cuts: the title cut where it was expected whole, the second line cut where it was expected
/// whole. The expectations come from the layout's own flags (`allowsCutTitle`, `allowsCutMeaning`) in the real checks;
/// the counter-proof of `checkEnglishFallbacks` passes others to see that the check can fail.
func rectangularCutProblems(_ fit: RectangularFit, where place: String, expectsWholeTitle: Bool, expectsWholeMeaning: Bool) -> [String] {
    var problems: [String] = []
    if fit.titleCut && expectsWholeTitle { problems.append("\(place): title cut in \(fit.layout.label), which needs it whole") }
    if fit.meaningCut && expectsWholeMeaning { problems.append("\(place): second line cut in \(fit.layout.label), which needs it whole") }
    return problems
}

/// Every item in the example widget of 17 Pro and SE at one Dynamic Type size (PNGs in
/// lock-example-all-<device>[-<size>]/). Only the last resort may cut. Returns the ids cut on SE (the narrowest),
/// the measurement behind the `right` exclusions.
@MainActor
func checkExample(_ items: [WidgetItem], _ typeSize: DynamicTypeSize, label: String, into outDir: URL,
                  explanation: WidgetExplanation = .chinese) throws
    -> (problems: [String], cutOnSE: Set<String>) {
    var problems: [String] = [], cutOnSE: Set<String> = []
    for device in [iPhone17Pro, iPhoneSE] {
        let folder = "lock-example-all-\(device.name)" + (label == "large" ? "" : "-\(label)") + explanation.folderSuffix
        let dir = outDir.appendingPathComponent(folder, isDirectory: true)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        var perLayout: [String: Int] = [:], cutIds: [String] = []
        for (n, item) in items.enumerated() {
            let fit = exampleFit(item, size: device.rectangular, typeSize, explanation: explanation)
            perLayout[fit.layout.label, default: 0] += 1
            let name = String(format: "%03d-", n + 1) + item.id.replacingOccurrences(of: ":", with: "_") + ".png"
            try render(Shot(size: .example, label: "all", item: item, explanation: explanation), size: device.rectangular, colorScheme: .dark,
                       typeSize: typeSize, to: dir.appendingPathComponent(name))
            let same = sameAsViewThatFits(item, layout: fit.layout, size: device.rectangular, typeSize, explanation: explanation)
            if !same { problems.append("\(folder)/\(name): ViewThatFits drew a different layout from \(fit.layout.label)") }
            if fit.cut {
                cutIds.append(item.id)
                if device.name == iPhoneSE.name { cutOnSE.insert(item.id) }
                if !fit.layout.allowsCut { problems.append("\(folder)/\(name): cut in \(fit.layout.label), not the last resort") }
            }
            if !fit.fitsSomewhere { problems.append("\(folder)/\(name): not even the last layout fits") }
            print("\(folder)/\(name)\t\(fit.layout.label)\t\(fit.cut ? "CUT" : "whole")\tViewThatFits \(same ? "same" : "DIFFERENT")"
                  + (fit.fitsSomewhere ? "" : "\tNO LAYOUT FITS") + "\t\(item.lockExample.en)")
        }
        print("\(folder): " + ExampleLayout.candidates(explanation: explanation).map { "\($0.label) \(perLayout[$0.label] ?? 0)" }.joined(separator: ", ")
              + "; cut \(cutIds.count)" + (cutIds.isEmpty ? "" : " (\(cutIds.joined(separator: ", ")))"))
    }
    return (problems, cutOnSE)
}

/// accessoryInline (an estimate: the system picks the font and width): the title WidgetInline picks for each lock
/// screen item, measured like the widget does (15pt semibold against 214pt), and printed against both assumed widths
/// (`inlineWidths`). Returns a problem for any title still wider than the widget's estimate.
func checkInline(_ items: [WidgetItem]) -> [String] {
    var problems: [String] = []
    let picked = items.map { (item: $0, title: WidgetInline.title(for: $0, fits: WidgetLayout.inlineFits)) }
    let shortened = picked.filter { $0.title != $0.item.lockTitle }
    print("inline: \(shortened.count) use a shorter title" + (shortened.isEmpty ? "" : ": "
          + shortened.map { "\($0.item.id) \"\($0.title)\"" }.joined(separator: ", ")))
    for (name, width) in inlineWidths {
        let over = picked.filter { WidgetLayout.inlineWidth($0.title) > width }
        print("inline-\(name) (estimate, \(Int(width))pt): \(over.count) over"
              + (over.isEmpty ? "" : ": " + over.map { "\($0.item.id) \(Int(WidgetLayout.inlineWidth($0.title)))pt" }.joined(separator: ", ")))
    }
    for p in picked where !WidgetLayout.inlineFits(p.title) {
        problems.append("inline \(p.item.id): \"\(p.title)\" is \(Int(WidgetLayout.inlineWidth(p.title)))pt, wider than the "
                        + "\(Int(WidgetLayout.inlineEstimateWidth))pt estimate even in its shortest cut")
    }
    return problems
}

/// Lines a Chinese text breaks into at `width` (TextKit, zh-Hant typesetting language like chineseTypesetting()).
/// The paragraph uses the `.standard` line break strategy, as SwiftUI's Text does (TextKit's default is none, which
/// breaks greedily: 「很好笑。」 would end a line with 2 characters where SwiftUI moves more down).
func chineseLines(_ text: String, _ textSize: WidgetTextSize, width: CGFloat, _ typeSize: DynamicTypeSize = .large) -> [String] {
    let paragraph = NSMutableParagraphStyle()
    paragraph.lineBreakStrategy = .standard
    let storage = NSTextStorage(string: text, attributes: [
        .font: nsFont(textSize, typeSize),
        NSAttributedString.Key(kCTLanguageAttributeName as String): "zh-Hant",
        .paragraphStyle: paragraph,
    ])
    let layoutManager = NSLayoutManager()
    storage.addLayoutManager(layoutManager)
    let container = NSTextContainer(size: CGSize(width: width, height: .greatestFiniteMagnitude))
    container.lineFragmentPadding = 0
    layoutManager.addTextContainer(container)
    layoutManager.ensureLayout(for: container)
    var lines: [String] = [], glyph = 0
    while glyph < layoutManager.numberOfGlyphs {
        var range = NSRange()
        layoutManager.lineFragmentRect(forGlyphAt: glyph, effectiveRange: &range)
        let chars = layoutManager.characterRange(forGlyphRange: range, actualGlyphRange: nil)
        lines.append((text as NSString).substring(with: chars))
        glyph = NSMaxRange(range)
    }
    return lines
}

/// Collects SwiftUI's own lines while it draws: per line, the glyphs with a width (joiners have none).
final class SwiftUILines { var counts: [Int] = [] }
struct LineCountRenderer: TextRenderer {
    let box: SwiftUILines
    func draw(layout: Text.Layout, in ctx: inout GraphicsContext) {
        box.counts = layout.map { line in line.reduce(0) { n, run in n + run.filter { $0.typographicBounds.width > 0.01 }.count } }
        for line in layout { ctx.draw(line) }
    }
}

/// Where SwiftUI breaks the text at `width`: characters per line (no joiners), drawn with ImageRenderer.
@MainActor
func swiftUILineCounts(_ text: String, _ textSize: WidgetTextSize, width: CGFloat, _ typeSize: DynamicTypeSize) -> [Int] {
    let box = SwiftUILines()
    let view = Text(verbatim: text).font(.system(size: textSize.points(typeSize), weight: textSize.weight))
        .textRenderer(LineCountRenderer(box: box))
        .chineseTypesetting()
        .frame(width: width, alignment: .leading)
        .fixedSize(horizontal: false, vertical: true)
        .environment(\.dynamicTypeSize, typeSize)
    _ = ImageRenderer(content: view).nsImage
    return box.counts
}

/// Characters per line of TextKit's lines, counted like swiftUILineCounts (no joiners)
func lineCounts(_ lines: [String]) -> [Int] {
    lines.map { $0.replacingOccurrences(of: "\u{2060}", with: "").count }
}

// MARK: Line starts: a closing mark never starts a line

/// The marks that must not be the first character of a line of Chinese text: 「，。；：？！、」 and the full-width closing brackets and quotes and the ellipsis "…"
/// (the data keeps them with the character before them by U+2060, scripts/build-widget-data.mjs `keepClosingPunctuation`).
let closingMarks: Set<Character> = Set("，。；：？！、）」』”’】》〉〕］｝…")

/// The first character of every line after the first that SwiftUI breaks `text` into at `width` (the lines from `swiftUILineCounts`, which counts
/// the glyphs with a width, so the joiners are taken out of the text first). nil when the counts do not add up to the text (then the lines cannot be read).
@MainActor
func swiftUILineStarts(_ text: String, _ textSize: WidgetTextSize, width: CGFloat, _ typeSize: DynamicTypeSize) -> [Character]? {
    let characters = Array(text.replacingOccurrences(of: "\u{2060}", with: ""))
    let counts = swiftUILineCounts(text, textSize, width: width, typeSize)
    guard counts.reduce(0, +) == characters.count else { return nil }
    var starts: [Character] = [], index = 0
    for count in counts { if index > 0, index < characters.count { starts.append(characters[index]) }; index += count }
    return starts
}

/// The Chinese texts a card draws, each at its own size and width: the problems where one of them has a closing mark at the start of a line
/// (`place` first). A text whose lines cannot be read is a problem too.
@MainActor
func lineStartProblems(_ texts: [(name: String, text: String, size: WidgetTextSize)], width: CGFloat, _ typeSize: DynamicTypeSize, place: String) -> [String] {
    var problems: [String] = []
    for (name, text, size) in texts where text.contains(where: closingMarks.contains) {
        guard let starts = swiftUILineStarts(text, size, width: width, typeSize) else {
            problems.append("\(place): line start: the lines of \(name) cannot be read")
            continue
        }
        for mark in starts where closingMarks.contains(mark) { problems.append("\(place): line start: \(name) has a line starting with \"\(mark)\"") }
    }
    return problems
}

/// The lock screen's Chinese (the rectangular widget's meaning, the example widget's translation) at the width of its text area on both devices, in every
/// size its layouts use (the default size only): no line starts with a closing mark. Every item, not only the lock screen pool: it is the same text.
@MainActor
func checkLockLineStarts(_ items: [WidgetItem]) -> [String] {
    var problems: [String] = []
    let typeSize = DynamicTypeSize.large
    var sizes: [WidgetTextSize] = []
    for layout in ExampleLayout.candidates where layout.chineseLines > 0 && !sizes.contains(.exampleZh(layout.chinese)) { sizes.append(.exampleZh(layout.chinese)) }
    for device in [iPhone17Pro, iPhoneSE] {
        let width = device.rectangular.width - WidgetLayout.accessoryInsetH * 2
        for item in items {
            let place = "lock \(device.name) \(item.id)"
            var texts: [(name: String, text: String, size: WidgetTextSize)] = [("意思", item.meaning, .accessory), ("意思 小字", item.meaning, .accessoryCompact)]
            if item.lockMeaning != item.meaning {
                texts += [("短意思", item.lockMeaning, .accessory), ("短意思 小字", item.lockMeaning, .accessoryCompact)]
            }
            texts += sizes.map { ("例句中文", item.lockExample.zh, $0) }
            problems += lineStartProblems(texts, width: width, typeSize, place: place)
        }
    }
    print("line starts: lock screen meaning and example Chinese of \(items.count) items on 2 devices: \(problems.count) problem(s)")
    return problems
}

/// The line-start check can fail: (1) a Chinese text built as the data was before the closing marks were glued (a joiner between the characters of its runs, none
/// in front of the 「，」) has a line that starts with 「，」 at some widths of the small widget's text area and the card above it, and the text as the data has it now
/// (`keepClosingPunctuation`: the joiner in front of the comma, a long run cut once at a word boundary in front of the ellipsis) at none; (2) a synthetic pattern whose meaning
/// breaks before the 「，」 at SE fails the home quiz card checks and the Chinese small and medium checks, and the same text glued passes them;
/// (3) the ellipsis in front of a line break: "我換個方式說……" with the ellipsis not glued has a line that starts with "…", the glued text none.
@MainActor
func checkLineStartCounterProofs() -> [String] {
    var problems: [String] = []
    func report(_ name: String, _ detail: String, ok: Bool) {
        print("line-start-counterproof \(name): \(detail) " + (ok ? "(as intended)" : "(PROOF FAILED)"))
        if !ok { problems.append("line-start-counterproof \(name): \(detail)") }
    }
    let typeSize = DynamicTypeSize.large
    let joiner = "\u{2060}"
    func joined(_ characters: String) -> String { Array(characters).map(String.init).joined(separator: joiner) }
    // The old data: the run "目前我們已經" joined whole, the ellipsis and the comma not glued. The new data: the comma glued and the run cut once at a word boundary (here 目前我們｜已經, as the segmenter gives it).
    let oldData = joined("目前我們已經") + "……，" + joined("下一步是") + "……"
    let ellipsis = joiner + "…" + joiner + "…"   // the data glues each "…" to what is before it
    let newData = joined("目前我們") + joined("已經") + ellipsis + joiner + "，" + joined("下一步是") + ellipsis
    func violations(_ text: String) -> [Int] {
        stride(from: 100, through: 320, by: 1).filter { width in
            (swiftUILineStarts(text, .bodyTitle, width: CGFloat(width), typeSize) ?? []).contains(where: closingMarks.contains)
        }
    }
    // (3) the ellipsis itself: "我換個方式說……" before the data glued it (the colon glued, the ellipsis not) has a line that starts with "…"; as the data has it now, none
    // (no closing mark in these texts: only the ellipsis can start a line, so the check must read it from `closingMarks`)
    let oldEllipsis = joined("我換個方式說") + "……好好"
    let newEllipsis = joined("我換個方式") + joined("說") + ellipsis + "好好"
    func ellipsisStarts(_ text: String) -> [Int] {
        // through the same line-start check the cards use (`lineStartProblems`, which reads `closingMarks`)
        stride(from: 100, through: 320, by: 1).filter { width in
            !lineStartProblems([("meaning", text, .bodyTitle)], width: CGFloat(width), typeSize, place: "proof").isEmpty
        }
    }
    let ellipsisWithout = ellipsisStarts(oldEllipsis), ellipsisWith = ellipsisStarts(newEllipsis)
    report("(3) the text before the ellipsis was glued", "a line starts with the ellipsis at \(ellipsisWithout.count) of 221 widths (e.g. \(ellipsisWithout.first.map { "\($0)pt" } ?? "none"))", ok: !ellipsisWithout.isEmpty)
    report("(3) the text as the data has it now", "\(ellipsisWith.count) of 221 widths", ok: ellipsisWith.isEmpty)
    let without = violations(oldData), with = violations(newData)
    report("(1) the text before the closing marks were glued", "a line starts with a closing mark at \(without.count) of 221 widths from 100pt (e.g. \(without.first.map { "\($0)pt" } ?? "none"))", ok: !without.isEmpty)
    report("(1) the text as the data has it now", "\(with.count) of 221 widths", ok: with.isEmpty)
    // (2) the card checks: a meaning that puts a closing mark or the ellipsis at the start of a line at the widths of SE small
    let device = iPhoneSE
    func pattern(_ meaning: String) -> WidgetItem {
        .pattern(PatternEntry(id: "synthetic:line-start", pattern: "So far we've ... The next step is ...", meaning: meaning, when: "報告進度時",
                              example: WidgetExample(en: "So far we've finished the design.", zh: "目前設計已經完成。"), mistake: nil))
    }
    // meanings of 1 to 30 filler characters before "……，": one of them ends a line with the ellipsis, so the comma would start the next. `old` joins the filler
    // whole (as the data did), `new` is what the data has now: the comma glued and, for 5 or more characters, the run cut once at a word boundary (the filler counts as words of two
    // characters: the last word is the piece in front of the ellipsis, 2 + the ellipsis + the comma = 5 characters).
    let sizes = Array(1...30)
    func old(_ n: Int) -> String { joined(String(repeating: "好", count: n)) + "……，下一步" }
    func new(_ n: Int) -> String {
        n >= 5 ? joined(String(repeating: "好", count: n - 2)) + joined("好好") + ellipsis + joiner + "，下一步" : joined(String(repeating: "好", count: n)) + ellipsis + joiner + "，下一步"
    }
    func lineStartCount(_ problems: [String]) -> Int { problems.filter { $0.contains("line start") }.count }
    // the same for a run in front of "……" with no closing mark ("我換個方式說……"): `old` has the ellipsis not glued, `new` is the data now (each "…" glued,
    // the run cut once at a word boundary, the last word of two characters in front of the ellipsis); the ellipsis alone starts a line there
    func oldColon(_ n: Int) -> String { joined(String(repeating: "好", count: n)) + "……好好" }
    func newColon(_ n: Int) -> String {
        n >= 5 ? joined(String(repeating: "好", count: n - 2)) + joined("好好") + ellipsis + "好好" : joined(String(repeating: "好", count: n)) + ellipsis + "好好"
    }
    func prove(_ name: String, before: ((Int) -> String)? = nil, after: ((Int) -> String)? = nil, _ run: (String) -> [String]) {
        let old = before ?? old, new = after ?? new
        guard let n = sizes.first(where: { lineStartCount(run(old($0))) > 0 }) else {
            report("(2) \(name)", "no meaning of 1 to 30 filler characters starts a line with a closing mark or the ellipsis", ok: false)
            return
        }
        report("(2) \(name)", "the meaning of \(n) filler characters: \(lineStartCount(run(old(n)))) line-start problem(s); glued \(lineStartCount(run(new(n))))",
               ok: lineStartCount(run(new(n))) == 0)
    }
    for (homeCase, family) in [(questionHomeCase, HomeFamily.small), (questionHomeCase, .medium), (iOS16HomeCase, .small)] {
        prove("ellipsis, home \(homeCase.name) \(family)", before: oldColon, after: newColon) { homeChecks([pattern($0)], homeCase, family, device: device, comparesDrawing: false).problems }
        prove("home \(homeCase.name) \(family)") { homeChecks([pattern($0)], homeCase, family, device: device, comparesDrawing: false).problems }
    }
    prove("the Chinese small widget") { zhSmallChecks([pattern($0)], device: device, typeSize).problems }
    prove("the Chinese medium widget") { zhMediumChecks([pattern($0)], device: device, typeSize).problems }
    return problems
}

/// Warnings only (never a problem): the example widget's Chinese on SE at the default size, in the layout it uses
/// (lines, characters per line and the last line's length, from SwiftUI's own breaks, with TextKit's where they differ; a last line
/// under 4 characters reads badly, plan §2.3 C). `lockItems`: the lock screen pool (the example widget's items). The small home screen widget's
/// `when` is not warned about any more: with the Chinese explanation it is shown whole or left out (checkChineseDefaults).
@MainActor
func printTypesettingWarnings(lockItems items: [WidgetItem]) {
    let typeSize = DynamicTypeSize.large
    let width = iPhoneSE.rectangular.width - WidgetLayout.accessoryInsetH * 2
    var shortLast: [String] = [], breakMismatch: [String] = []
    for item in items {
        let fit = exampleFit(item, size: iPhoneSE.rectangular, typeSize)
        guard fit.layout.chineseLines > 0 else { continue }
        let zh = item.lockExample.zh
        let size = WidgetTextSize.exampleZh(fit.layout.chinese)
        // SwiftUI's own breaks (characters per line) decide the lines and the last line's length; TextKit's lines
        // are only compared with them, to show where the two disagree
        let swiftCounts = swiftUILineCounts(zh, size, width: width, typeSize)
        let textKitCounts = lineCounts(chineseLines(zh, size, width: width, typeSize))
        let last = swiftCounts.last ?? 0
        if swiftCounts != textKitCounts { breakMismatch.append(item.id) }
        print("example-zh se\t\(item.id)\t\(fit.layout.label)\t\(swiftCounts.count) 行\t最後一行 \(last) 字"
              + "\t每行 \(swiftCounts.map(String.init).joined(separator: "/")) 字"
              + (swiftCounts == textKitCounts ? "" : "\t(TextKit 斷行不同：每行 \(textKitCounts.map(String.init).joined(separator: "/")) 字)")
              + "\t\(zh.replacingOccurrences(of: "\u{2060}", with: ""))")
        if swiftCounts.count >= 2 && last < 4 { shortLast.append("\(item.id) 最後一行 \(last) 字") }
    }
    print("WARN example-zh se: \(shortLast.count) 則例句中文最後一行少於 4 字" + (shortLast.isEmpty ? "" : "：" + shortLast.joined(separator: "、")))
    print("example-zh se: TextKit 與 SwiftUI 斷行位置不同的 \(breakMismatch.count) 則" + (breakMismatch.isEmpty ? "" : "：" + breakMismatch.joined(separator: "、")))
}

/// Lines of `text` as TextKit breaks them at `width` (caption, regular, word wrapping).
func textKitLines(_ text: String, width: CGFloat, _ typeSize: DynamicTypeSize) -> [String] {
    let paragraph = NSMutableParagraphStyle()
    paragraph.lineBreakMode = .byWordWrapping
    let storage = NSTextStorage(string: text, attributes: [.font: nsFont(.caption, typeSize), .paragraphStyle: paragraph])
    let layoutManager = NSLayoutManager()
    storage.addLayoutManager(layoutManager)
    let container = NSTextContainer(size: CGSize(width: width, height: .greatestFiniteMagnitude))
    container.lineFragmentPadding = 0
    layoutManager.addTextContainer(container)
    layoutManager.ensureLayout(for: container)
    var lines: [String] = []
    var glyph = 0
    while glyph < layoutManager.numberOfGlyphs {
        var range = NSRange()
        layoutManager.lineFragmentRect(forGlyphAt: glyph, effectiveRange: &range)
        let chars = layoutManager.characterRange(forGlyphRange: range, actualGlyphRange: nil)
        lines.append((text as NSString).substring(with: chars))
        glyph = NSMaxRange(range)
    }
    return lines
}

/// Second opinion on `WidgetLayout.exampleEchoesTitle` (small, Chinese hidden), with TextKit's line breaks instead of the
/// widget's own greedy wrapping: an example that fits `lines` lines whole is only an echo when it is the title; a cut one
/// keeps its first `lines - 1` lines as TextKit breaks them at `width`, and its last line is laid out again from where that
/// line starts, `"…"`-wide narrower (the "…" takes room there, so TextKit's last line never shows more than the widget's, and
/// a broken check cannot pass by showing more); the text that stays must have `WidgetEcho.minimumNewWords` new words.
/// Division of work with the 90% threshold: this check is about what a layout shows (any example layout, every item);
/// the threshold is about how many patterns keep an example at all.
func exampleEchoesTitleByTextKit(example: String, title: String, lines: Int, width: CGFloat, _ typeSize: DynamicTypeSize) -> Bool {
    let all = textKitLines(example, width: width, typeSize)
    if all.count <= lines { return WidgetEcho.isEcho(shown: example, title: title, cut: false) }
    let head = all.prefix(lines - 1).joined()
    let rest = String(example.dropFirst(head.count))
    let ellipsis = ("…" as NSString).size(withAttributes: [.font: nsFont(.caption, typeSize)]).width
    let last = textKitLines(rest, width: width - ellipsis, typeSize).first ?? ""
    return WidgetEcho.isEcho(shown: head + last, title: title, cut: true)
}

/// What the Chinese-hidden small and medium sizes choose at the default text size on SE and 17 Pro (with the numbers the
/// checks below hold to), per layout / variant:
///  - small patterns: at least 90% get a layout with their example (the share of patterns that keep an example); none of the examples
///    shown is only the title's opening words (the example's content: `exampleEchoesTitleByTextKit`);
///  - medium: every pattern with English ✗ ✓ gets a variant with the English example too; the 2-line example is used at least once.
/// Returns the problems.
@MainActor
func checkZhOffSmallMedium(_ items: [WidgetItem]) -> [String] {
    var problems: [String] = []
    let typeSize = DynamicTypeSize.large
    for device in [iPhone17Pro, iPhoneSE] {
        let patterns = items.filter { !$0.isWord }
        var small: [String: Int] = [:], withExample = 0, echoed: [String] = [], oneLineShown = 0
        for item in patterns {
            let fit = smallFit(item, size: device.small, typeSize, explanation: .hidden)
            small[fit.layout.label, default: 0] += 1
            if fit.layout.exampleLines > 0 { withExample += 1 }
            if fit.layout.exampleLines == 1 { oneLineShown += 1 }
            if fit.layout.exampleLines >= 1,
               exampleEchoesTitleByTextKit(example: item.example.en, title: item.title, lines: fit.layout.exampleLines,
                                           width: contentSize(device.small).width, typeSize) {
                echoed.append(item.id)
            }
        }
        let share = Double(withExample) / Double(max(patterns.count, 1))
        print("zhoff-small \(device.name) patterns: " + (patterns.first.map { SmallLayout.candidates(for: $0, explanation: .hidden) } ?? []).map { "\($0.label) \(small[$0.label] ?? 0)" }
              .joined(separator: ", ") + String(format: "; with an example %d of %d (%.0f%%), 1-line example %d, title-only example %d",
                                               withExample, patterns.count, share * 100, oneLineShown, echoed.count))
        if share < 0.9 { problems.append("zhoff-small \(device.name): only \(withExample) of \(patterns.count) patterns keep an example (under 90%)") }
        for id in echoed { problems.append("zhoff-small \(device.name) \(id): the example shows no more than the title's opening words") }

        var medium: [String: Int] = [:], twoLine = 0, oneLine = 0, mistakeWithout: [String] = [], mistakes = 0
        var wordsWithTeaching = 0, wordsWholeTeaching = 0
        for item in items {
            let variants = MediumView.variants(for: item, explanation: .hidden)
            guard let i = mediumFit(item, size: device.medium, typeSize, explanation: .hidden) else {
                problems.append("zhoff-medium \(device.name) \(item.id): not even the last variant fits")
                continue
            }
            let v = variants[i]
            medium[(item.isWord ? "單字 " : "句型 ") + v.label, default: 0] += 1
            if v.example != .oneLine && v.example != .none {
                if v.englishLines == 2 { twoLine += 1 } else { oneLine += 1 }
            }
            if WidgetText(item, explanation: .hidden).mistake != nil {
                mistakes += 1
                if v.example != .full { mistakeWithout.append(item.id) }
            }
            if item.isWord, WidgetText(item, explanation: .hidden).teaching != nil {
                wordsWithTeaching += 1
                if v.teachingLines > 0 && !v.teachingFirstPhraseOnly { wordsWholeTeaching += 1 }
            }
        }
        print("zhoff-medium \(device.name): " + medium.keys.sorted().map { "\($0) \(medium[$0]!)" }.joined(separator: ", "))
        print("zhoff-medium \(device.name): example 2 lines \(twoLine), 1 line \(oneLine); patterns with English ✗ ✓ \(mistakes), "
              + "of them without the example \(mistakeWithout.count)\(mistakeWithout.isEmpty ? "" : " [" + mistakeWithout.joined(separator: ", ") + "]"); "
              + "words with collocations \(wordsWithTeaching), both phrases shown \(wordsWholeTeaching)")
        for id in mistakeWithout { problems.append("zhoff-medium \(device.name) \(id): ✗ ✓ without the English example") }
        if twoLine == 0 { problems.append("zhoff-medium \(device.name): no item uses the 2-line example") }
    }
    return problems
}

// MARK: - Chinese small / medium: nothing cut at the default size (docs/plans/lockscreen-widget.md, "中文模式的文字不截斷")

/// One exception the owner agreed to: this id may stay cut at the default size in this one device and size (and nothing else). Both exception files
/// are read into this type.
struct DefaultSizeException: Hashable {
    let id: String, device: String, size: String
}

/// One exception file: its name, the devices and the sizes an entry may name, and what an entry that is not cut in the run is (a problem, or only a
/// note). The two files (zh-default-exceptions.json, home-default-exceptions.json) are read, checked and reported by the same functions
/// (`readExceptions`, `parseDefaultSizeExceptions`, `exceptionListProblems`), and every message names its file.
struct ExceptionFile {
    let name: String
    let devices: [String]
    let sizes: [String]
    let unusedEntryFails: Bool
}

/// The size an entry of the home file names for a card and a family: "example-small" is the example card, small. The list of the sizes the file allows
/// and the check that decides whether a card is excepted both build it with this function.
func homeExceptionSize(_ card: HomeCard, _ family: HomeFamily) -> String {
    switch (card, family) {
    case (.example, .small): return "example-small"
    case (.example, .medium): return "example-medium"
    case (.question, .small): return "question-small"
    case (.question, .medium): return "question-medium"
    case (.answer, .small): return "answer-small"
    case (.answer, .medium): return "answer-medium"
    case (.both, .small): return "both-small"
    case (.both, .medium): return "both-medium"
    }
}

/// Chinese small / medium (the word / pattern widget): both devices, both sizes; an entry that is no longer cut only prints a note.
let zhExceptionFile = ExceptionFile(name: "zh-default-exceptions.json", devices: ["se", "17pro"], sizes: ["small", "medium"], unusedEntryFails: false)
/// The home cards: only SE and only the example card's small size (the owner's decision of 2026-12-28); the quiz cards, medium and 17 Pro are not allowed. An entry that is
/// no longer cut fails the run: the list must not keep dead entries.
let homeExceptionFile = ExceptionFile(name: "home-default-exceptions.json", devices: ["se"], sizes: [homeExceptionSize(.example, .small)], unusedEntryFails: true)

/// The problems of an exception list against the run: an id that is not in the data (renamed or removed), and an entry that is not cut in the run
/// (`hit`: the exceptions that were; a problem or a note, as the file says). `notes` are printed, not failed on.
func exceptionListProblems(_ file: ExceptionFile, _ exceptions: [DefaultSizeException], known: Set<String>,
                           hit: Set<DefaultSizeException>) -> (problems: [String], notes: [String]) {
    var problems: [String] = [], notes: [String] = []
    for e in exceptions {
        if !known.contains(e.id) {
            problems.append("\(file.name): \(e.id) is not in the data any more (renamed or removed): update the list")
        } else if !hit.contains(e) {
            if file.unusedEntryFails {
                problems.append("\(file.name): \(e.id) on \(e.device) \(e.size) is not cut in this run: remove the entry")
            } else {
                notes.append("\(file.name): NOTE \(e.id) on \(e.device) \(e.size) is not cut in this run: the entry can be removed")
            }
        }
    }
    return (problems, notes)
}

/// Where WidgetSnapshots/zh-default-exceptions.json is: next to render.swift when it was compiled from an absolute path, else (a relative
/// compile path) next to the data file's ../WidgetSnapshots, as the data file's own default is found. Not the working directory.
func zhExceptionsURL(dataURL: URL) -> URL {
    let folder = #filePath.hasPrefix("/")
        ? URL(fileURLWithPath: #filePath).deletingLastPathComponent()
        : dataURL.deletingLastPathComponent().appendingPathComponent("../WidgetSnapshots").standardizedFileURL
    return folder.appendingPathComponent(zhExceptionFile.name)
}

/// WidgetSnapshots/home-default-exceptions.json: the same place as the zh one.
func homeExceptionsURL(dataURL: URL) -> URL {
    zhExceptionsURL(dataURL: dataURL).deletingLastPathComponent().appendingPathComponent(homeExceptionFile.name)
}

/// An exception file's content: `{"exceptions": [{"id": "...", "device": "se", "size": "small", "reason": "..."}]}`; `device` and `size` are among the
/// file's own (`ExceptionFile.devices`, `.sizes`). A file that is not that JSON, or an entry with a missing id, device or size, another device or another
/// size, is a problem (a typo would otherwise leave the exception without effect and the check red for a reason nobody sees, or worse, the list silently empty).
func parseDefaultSizeExceptions(_ raw: Data, file: ExceptionFile) -> (list: [DefaultSizeException], problems: [String]) {
    guard let json = try? JSONSerialization.jsonObject(with: raw) as? [String: Any], let entries = json["exceptions"] as? [[String: Any]] else {
        return ([], ["\(file.name): not JSON of the form {\"exceptions\": [{id, device, size, reason}]}"])
    }
    var list: [DefaultSizeException] = [], problems: [String] = []
    for (n, entry) in entries.enumerated() {
        guard let id = entry["id"] as? String, let device = entry["device"] as? String, let size = entry["size"] as? String else {
            problems.append("\(file.name): entry \(n + 1) needs id, device and size (strings)")
            continue
        }
        if !file.devices.contains(device) { problems.append("\(file.name): \(id): device \"\(device)\" is not one of \(file.devices.joined(separator: ", "))") }
        if !file.sizes.contains(size) { problems.append("\(file.name): \(id): size \"\(size)\" is not one of \(file.sizes.joined(separator: ", "))") }
        list.append(DefaultSizeException(id: id, device: device, size: size))
    }
    return (list, problems)
}

/// No file means no exceptions; a file that cannot be read or parsed is a problem.
func readExceptions(_ file: ExceptionFile, at url: URL) -> (list: [DefaultSizeException], problems: [String]) {
    guard FileManager.default.fileExists(atPath: url.path) else { return ([], []) }
    guard let raw = try? Data(contentsOf: url) else { return ([], ["\(file.name): \(url.path) cannot be read"]) }
    return parseDefaultSizeExceptions(raw, file: file)
}

/// What one Chinese check run found: the problems, how often each layout / variant was used, and the ids per layer (for the printed lists).
struct ZhCheckResult {
    var problems: [String] = []
    var used: [String: Int] = [:]
    var layerIds: [String: [String]] = [:]
    var titleStages: [String: Int] = [:]
    var withoutZh = 0
    var excepted: [String] = []
    /// The exceptions that were cut in this run (an exception not in it is not cut any more)
    var exceptionsHit: Set<DefaultSizeException> = []
    /// Items drawn on a layout / variant that may cut (the older ones after the whole-sentence layers), apart from the excepted ones
    var mayCut = 0
    var mayCutExcepted = 0
    /// Medium items whose spec centers its content (`WholeSpec.centersContent`: one group under the meaning, whatever the layer's name; never
    /// layer e): the gap under the meaning and the gap above the bottom edge, per item that was measured
    var centered: [(id: String, layer: String, top: CGFloat, bottom: CGFloat)] = []
}

/// The lines the chosen small layout cuts, each measured on its own at the size the layout draws it (not through WholeTitleLayout, which is
/// what makes the layout fit only when whole): an empty list means every line it draws is whole. A layout that may cut (not
/// `wholeSentences`) is itself reported.
@MainActor
func zhSmallCutLines(_ item: WidgetItem, fit: SmallFit, device: DeviceSizes, _ typeSize: DynamicTypeSize) -> [String] {
    let l = fit.layout, width = contentSize(device.small).width
    var cut: [String] = []
    if !l.wholeSentences { cut.append("可截斷的版面") }
    if fit.titleCut { cut.append("標題") }
    if l.meaningLines > 0, isLineCut(item.meaning, l.meaning, lines: l.meaningLines, chinese: true, minScale: 1, width: width, typeSize) { cut.append("意思") }
    if l.whenLines > 0, let when = item.teaching, isLineCut(when, l.whenSize, lines: l.whenLines, chinese: true, minScale: 1, width: width, typeSize) {
        cut.append("when")
    }
    if l.exampleLines > 0,
       isLineCut(l.exampleIsLock ? item.lockExample.en : item.example.en, l.exampleSize, lines: l.exampleLines, chinese: false, minScale: 1,
                 width: width, typeSize) {
        cut.append("例句")
    }
    return cut
}

/// The same for the chosen medium variant: title, phonetic, meaning, note / when, the example's English and Chinese, ✗ ✓. The sizes and
/// lines are the variant's own (`WholeSpec`), so what is measured is what the view draws.
@MainActor
func zhMediumCutLines(_ item: WidgetItem, variant: MediumVariant, device: DeviceSizes, _ typeSize: DynamicTypeSize) -> [String] {
    guard let spec = variant.whole else { return ["可截斷的版本"] }
    let width = contentSize(device.medium).width
    let titleWidth = width - WidgetLayout.wordCardButtonReserve
    var cut: [String] = []
    if spec.title == .sameRow, case .word(let word) = item {
        let title = lineWidth(item.title, nsFont(spec.title.size, typeSize)), phonetic = lineWidth(word.phonetic, nsFont(.caption, typeSize))
        if title > titleWidth + OneRowLayout.tolerance { cut.append("標題") } else if title + WidgetLayout.titleSpacing + phonetic > titleWidth + OneRowLayout.tolerance { cut.append("音標") }
    } else if isLineCut(item.title, spec.title.size, lines: spec.title.lines, chinese: false, minScale: 1, width: titleWidth, typeSize) {
        cut.append("標題")
    }
    if isLineCut(item.meaning, spec.meaningSize, lines: spec.meaningLines, chinese: true, minScale: 1, width: width, typeSize) { cut.append("意思") }
    if spec.teaching, let teaching = item.teaching,
       isLineCut(teaching, spec.captionSize, lines: 2, chinese: true, minScale: 1, width: width, typeSize) { cut.append("note／when") }
    switch spec.example {
    case .none: break
    case .full, .lock:
        let example = spec.example == .lock ? item.lockExample : item.example
        if isLineCut(example.en, spec.captionSize, lines: 2, chinese: false, minScale: 1, width: width, typeSize) { cut.append("例句英文") }
        if spec.showsZh, isLineCut(example.zh, spec.captionSize, lines: 2, chinese: true, minScale: 1, width: width, typeSize) { cut.append("例句中文") }
    case .mistake:
        let sentenceWidth = WidgetLayout.markedSentenceWidth(total: width, size: spec.captionSize, typeSize)
        if let m = item.mistake {
            if isLineCut(m.wrong, spec.captionSize, lines: 2, chinese: false, minScale: 1, width: sentenceWidth, typeSize) { cut.append("✗") }
            if isLineCut(m.right, spec.captionSize, lines: 2, chinese: false, minScale: 1, width: sentenceWidth, typeSize) { cut.append("✓") }
        }
    }
    return cut
}

// MARK: The reference lists
// Written here again from docs/plans/lockscreen-widget.md ("中文模式的文字不截斷") and the acceptance order, without calling
// `SmallLayout.wholeWordLayouts`, `SmallLayout.wholePatternLayouts` or `MediumView.wholeSentenceLadder`: the room check below measures these,
// so a layer the views lose does not take the reference with it. `zhListDifference` checks the two stay the same list.

/// What a small layout draws, not its label: two layouts with the same key are the same screen (the size of a line that is not drawn does not count).
func zhSmallKey(_ l: SmallLayout) -> String {
    let when = l.whenLines > 0 ? "\(l.whenLines)x\(l.whenSize)" : "-"
    let example = l.exampleLines > 0 ? "\(l.exampleLines)x\(l.exampleSize)\(l.exampleIsLock ? " lock" : "")" : "-"
    return "\(l.title)/\(l.titleLines)/\(l.meaning)/\(l.meaningLines)/when \(when)/example \(example)/\(l.wholeSentences)"
}

/// The whole-sentence small layouts of `item`, fullest first. A word: the meaning whole on 2 lines (3 lines one size down, 14pt); the example
/// the full sentence, then the item's own shorter one (when it has one), at the normal size, then with the example one size down (12pt; the meaning
/// keeps its size), then with the meaning one size down too (14pt, 3 lines); only then no example (normal size, then one size down). A pattern (never an example on small): the title sizes 17pt x 3 lines, 15pt x 4, 13.6pt x 4 (meaning 3
/// lines, `when` one size down), each with `when` (up to 3 lines) first, then without it.
func zhReferenceSmallLayouts(_ item: WidgetItem) -> [SmallLayout] {
    func layout(_ label: String, title: WidgetTextSize, titleLines: Int, meaning: WidgetTextSize, meaningLines: Int,
                when: (lines: Int, size: WidgetTextSize) = (0, .caption), example: (lines: Int, lock: Bool, size: WidgetTextSize) = (0, false, .caption)) -> SmallLayout {
        SmallLayout(label: "參照 " + label, title: title, titleLines: titleLines, meaning: meaning, meaningLines: meaningLines, whenLines: when.lines,
                    exampleLines: example.lines, wholeSentences: true, exampleIsLock: example.lock, exampleSize: example.size, whenSize: when.size)
    }
    var out: [SmallLayout] = []
    if item.isWord {
        let hasOwnLock = WidgetText(item, explanation: .chinese).hasOwnLockExample
        // example kind: false = the full one, true = the own lock screen one, nil = none
        // steps: the normal size; the example one size down (the meaning keeps its size); the meaning one size down too (3 lines)
        let steps: [(name: String, example: WidgetTextSize, meaning: WidgetTextSize, meaningLines: Int)] = [
            ("", .caption, .body, 2), ("小字 ", .captionSmall, .body, 2), ("意思小一階 ", .captionSmall, .bodySmall, 3),
        ]
        for step in steps {
            for kind in hasOwnLock ? [false, true] : [false] {
                out.append(layout("單字 \(step.name)\(kind ? "鎖定例句" : "例句")", title: .title, titleLines: 1, meaning: step.meaning,
                                  meaningLines: step.meaningLines, example: (3, kind, step.example)))
            }
        }
        out.append(layout("單字 無例句", title: .title, titleLines: 1, meaning: .body, meaningLines: 2))
        out.append(layout("單字 意思小一階 無例句", title: .title, titleLines: 1, meaning: .bodySmall, meaningLines: 3))
        return out
    }
    let tiers: [(String, WidgetTextSize, Int, WidgetTextSize, Int, WidgetTextSize)] = [
        ("①", .title, 3, .body, 2, .caption), ("②", .bodyTitle, 4, .body, 2, .caption), ("③", .compactTitle, 4, .compactMeaning, 3, .captionSmall),
    ]
    for whenLines in [3, 0] {
        for t in tiers {
            out.append(layout("句型 \(t.0) \(whenLines > 0 ? "含 when" : "無 when")", title: t.1, titleLines: t.2, meaning: t.3, meaningLines: t.4,
                              when: (whenLines, t.5)))
        }
    }
    return out
}

/// The whole-sentence medium variants of `item`, fullest first: the title row in 4 stages (title and phonetic on one row, phonetic dropped,
/// the title one size down, the title on 2 lines; a pattern has no phonetic and starts at the second) outside, the content layers inside:
/// a the note / `when` + the example (+ its Chinese when that fits whole, else without it); b the same with the own lock screen example;
/// b2 a and b with the note and the example one text size down (the meaning keeps its size); c the example alone (the full one, then the own lock screen one); d the note / `when` alone; e the meaning
/// alone (3 lines; the others 2). A pattern with a mistake shows ✗ ✓ where the example is. Layers that show the same as an earlier one
/// are left out.
func zhReferenceMediumVariants(_ item: WidgetItem) -> [MediumVariant] {
    typealias Spec = MediumVariant.WholeSpec
    let text = WidgetText(item, explanation: .chinese)
    let hasNote = text.teaching != nil, hasMistake = text.mistake != nil
    let hasOwnLock = text.hasOwnLockExample && !hasMistake
    let full: Spec.Example = hasMistake ? .mistake : .full
    var layers: [(layer: Spec.Layer, note: Bool, examples: [Spec.Example], small: Bool, meaningLines: Int)] = [(.a, true, [full], false, 2)]
    if hasOwnLock { layers.append((.b, true, [.lock], false, 2)) }
    layers.append((.b2, true, [full] + (hasOwnLock ? [.lock] : []), true, 2))
    layers.append((.c, false, [full] + (hasOwnLock ? [.lock] : []), false, 2))
    if hasNote { layers.append((.d, true, [.none], false, 2)) }
    layers.append((.e, false, [.none], false, 3))
    var specs: [Spec] = []
    var seen = Set<String>()
    for l in layers {
        for example in l.examples {
            for zh in (example == .full || example == .lock) ? [true, false] : [false] {
                let spec = Spec(title: .sameRow, layer: l.layer, teaching: l.note && hasNote, example: example, showsZh: zh, small: l.small,
                                meaningLines: l.meaningLines)
                if seen.insert(spec.shows).inserted { specs.append(spec) }
            }
        }
    }
    let hasPhonetic = text.value(.phonetic, in: .medium) != nil
    let stages = Spec.Title.allCases.filter { hasPhonetic || $0 != .sameRow }
    return stages.flatMap { stage in
        specs.map { spec in
            var s = spec
            s.title = stage
            return MediumVariant(teachingLines: 0, example: .none, groupSpacing: WidgetLayout.groupSpacing, whole: s)
        }
    }
}

/// nil when the two lists are the same, else where they differ (the reference and the view's own list drifting apart would let the room
/// check measure a ladder that is not the one drawn).
func zhListDifference(reference: [String], production: [String]) -> String? {
    if reference == production { return nil }
    if reference.count != production.count { return "the reference has \(reference.count) layers, the view's list \(production.count)" }
    let k = reference.indices.first { reference[$0] != production[$0] } ?? 0
    return "the layers differ from the \(k + 1). on: reference \(reference[k]), view \(production[k])"
}

/// A reference layout (or variant) before the chosen one that fits the height: the room check. Measured as the views are
/// (idealSize of SmallBody / MediumBody against the content height), the same as `smallFit` / `mediumFit` do.
@MainActor
func zhSmallRoomProblem(_ item: WidgetItem, chosen: SmallLayout, device: DeviceSizes, _ typeSize: DynamicTypeSize) -> String? {
    let reference = zhReferenceSmallLayouts(item), content = contentSize(device.small)
    let at = reference.firstIndex { zhSmallKey($0) == zhSmallKey(chosen) } ?? reference.count
    for layout in reference.prefix(at)
    where idealSize(SmallBody(item: item, layout: layout), width: content.width, typeSize).height <= content.height + 0.5 {
        return "room left: the reference's \(layout.label) fits but \(chosen.label) was chosen"
    }
    return nil
}

@MainActor
func zhMediumRoomProblem(_ item: WidgetItem, chosen: MediumVariant, device: DeviceSizes, _ typeSize: DynamicTypeSize) -> String? {
    let reference = zhReferenceMediumVariants(item), content = contentSize(device.medium)
    let at = chosen.whole.flatMap { whole in reference.firstIndex { $0.whole?.signature == whole.signature } } ?? reference.count
    for variant in reference.prefix(at)
    where idealSize(MediumBody(item: item, variant: variant), width: content.width, typeSize).height <= content.height + 0.5 {
        return "room left: the reference's \(variant.label) fits but \(chosen.label) was chosen"
    }
    return nil
}

/// Chinese small, one device, one Dynamic Type size: nothing cut (`zhSmallCutLines`), and no room unused: the reference list
/// (`zhReferenceSmallLayouts`, apart from the view's own) is measured up to the chosen layout, and one that fits is a problem. `production`:
/// another list than the view's own (the counter-proofs leave a layout out of it).
@MainActor
func zhSmallChecks(_ items: [WidgetItem], device: DeviceSizes, _ typeSize: DynamicTypeSize, exceptions: [DefaultSizeException] = [],
                   production: ((WidgetItem) -> [SmallLayout])? = nil) -> ZhCheckResult {
    var result = ZhCheckResult()
    for item in items {
        let list = production?(item) ?? SmallLayout.candidates(for: item)
        let fit = smallFit(item, size: device.small, typeSize, layouts: list)
        let place = "zh-small \(device.name) \(item.id)"
        result.used["\(item.isWord ? "單字" : "句型") \(fit.layout.label)", default: 0] += 1
        let exception = DefaultSizeException(id: item.id, device: device.name, size: "small")
        let cuts = zhSmallCutLines(item, fit: fit, device: device, typeSize)
        if fit.layout.wholeSentences { result.layerIds[fit.layout.label, default: []].append(item.id) } else if exceptions.contains(exception) {
            result.mayCutExcepted += 1
        } else { result.mayCut += 1 }
        if !cuts.isEmpty {
            if exceptions.contains(exception) { result.excepted.append(item.id); result.exceptionsHit.insert(exception) } else {
                result.problems.append("\(place): \(cuts.joined(separator: "、")) cut in \(fit.layout.label)\(fit.fitsSomewhere ? "" : " (no layout fits)")")
            }
        }
        if let room = zhSmallRoomProblem(item, chosen: fit.layout, device: device, typeSize) { result.problems.append("\(place): \(room)") }
        var texts: [(name: String, text: String, size: WidgetTextSize)] = []
        if fit.layout.meaningLines > 0 { texts.append(("意思", item.meaning, fit.layout.meaning)) }
        if fit.layout.whenLines > 0, let when = item.teaching { texts.append(("when", when, fit.layout.whenSize)) }
        result.problems += lineStartProblems(texts, width: contentSize(device.small).width, typeSize, place: place)
        if production == nil, !sameAsViewThatFits(item, layout: fit.layout, size: device.small, typeSize) {
            result.problems.append("\(place): ViewThatFits drew a different layout from \(fit.layout.label)")
        }
    }
    return result
}

/// Where the centered layers put their content, measured from the placement the drawing made (`TitleThenCenteredLayout.lastPlacement`):
/// the gap from the bottom of the title row and the meaning (the head, kept at the top) to the content's top, and from the content's bottom
/// to the bottom edge. nil: no centered layout was drawn (a top-aligned layer), or the layout was not given the height of the content area.
struct ZhCentering {
    let top: CGFloat, bottom: CGFloat, boundsHeight: CGFloat
    var difference: CGFloat { abs(top - bottom) }
}

@MainActor
func zhCenterGaps<V: View>(_ view: V, size: CGSize, _ typeSize: DynamicTypeSize) -> ZhCentering? {
    TitleThenCenteredLayout.lastPlacement = nil
    _ = pixels(view, size: size, typeSize)
    guard let p = TitleThenCenteredLayout.lastPlacement else { return nil }
    return ZhCentering(top: p.content.minY - p.head.maxY, bottom: p.bounds.maxY - p.content.maxY, boundsHeight: p.bounds.height)
}

/// The largest difference between the two gaps allowed (pt)
let zhCenteringTolerance: CGFloat = 2

/// What is wrong with the centering of a medium spec drawn: one that centers (WholeSpec.centersContent: one group under the meaning) must
/// have drawn a centered layout that got the whole content height, whose gap under the meaning is at least the groups' spacing (layer a's)
/// and whose two gaps are within `zhCenteringTolerance`, or, when half the free height is less than the groups' spacing, whose gap under the
/// meaning is exactly the groups' spacing (the screen of layer a); one that does not (a, b, b2 with both groups, e) must not have drawn one
/// (the title row, the meaning and what follows start at the top).
func zhCenteringProblem(spec: MediumVariant.WholeSpec, measured: ZhCentering?, expectedHeight: CGFloat) -> String? {
    let name = "layer \(spec.layer.rawValue) (\(spec.label))"
    guard spec.centersContent else { return measured == nil ? nil : "\(name) was drawn centered (it starts at the top)" }
    guard let m = measured else { return "\(name) was not drawn centered" }
    if abs(m.boundsHeight - expectedHeight) > 0.5 { return "\(name): the layout got \(m.boundsHeight)pt of height, not \(expectedHeight)" }
    let groups = WidgetLayout.groupSpacing
    if m.top < groups - 0.5 { return String(format: "%@: only %.1fpt under the meaning, less than the %.0fpt between groups", name, m.top, groups) }
    let floored = abs(m.top - groups) <= 0.5 && m.bottom <= m.top
    if m.difference > zhCenteringTolerance && !floored {
        return String(format: "%@ is not centered: %.1fpt under the meaning, %.1fpt above the bottom edge", name, m.top, m.bottom)
    }
    return nil
}

/// Same for the Chinese medium variants (the ladder `MediumView.wholeSentenceLadder` and the older ones after it), and the centering:
/// every item whose spec centers its content (`WholeSpec.centersContent`, judged by what it shows, not by the layer's name) is drawn once and
/// measured centered; of every other layer (e included) the first item only, measured at the top.
@MainActor
func zhMediumChecks(_ items: [WidgetItem], device: DeviceSizes, _ typeSize: DynamicTypeSize, exceptions: [DefaultSizeException] = [],
                    production: ((WidgetItem) -> [MediumVariant])? = nil, measuresCentering: Bool = false) -> ZhCheckResult {
    var result = ZhCheckResult()
    var topAlignedChecked = Set<String>()
    for item in items {
        let list = production?(item) ?? MediumView.variants(for: item)
        let place = "zh-medium \(device.name) \(item.id)"
        guard let i = mediumFit(item, size: device.medium, typeSize, variants: list) else {
            result.problems.append("\(place): not even the last variant fits")
            continue
        }
        let variant = list[i]
        let cuts = zhMediumCutLines(item, variant: variant, device: device, typeSize)
        let exception = DefaultSizeException(id: item.id, device: device.name, size: "medium")
        if let spec = variant.whole {
            result.used[spec.layer.rawValue, default: 0] += 1
            result.layerIds[spec.layer.rawValue, default: []].append(item.id)
            result.titleStages[spec.title.name, default: 0] += 1
            if (spec.example == .full || spec.example == .lock) && !spec.showsZh { result.withoutZh += 1 }
            // every item that centers is measured; of the ones that start at the top, the first of each layer
            if measuresCentering, spec.centersContent || !topAlignedChecked.contains(spec.layer.rawValue) {
                if !spec.centersContent { topAlignedChecked.insert(spec.layer.rawValue) }
                let measured = zhCenterGaps(MediumView(item: item, only: variant), size: device.medium, typeSize)
                if let problem = zhCenteringProblem(spec: spec, measured: measured, expectedHeight: contentSize(device.medium).height) {
                    result.problems.append("\(place): \(problem)")
                }
                if spec.centersContent, let m = measured { result.centered.append((item.id, spec.layer.rawValue, m.top, m.bottom)) }
            }
        } else {
            result.used["可截斷", default: 0] += 1
            if exceptions.contains(exception) { result.mayCutExcepted += 1 } else { result.mayCut += 1 }
        }
        if !cuts.isEmpty {
            if exceptions.contains(exception) { result.excepted.append(item.id); result.exceptionsHit.insert(exception) } else {
                result.problems.append("\(place): \(cuts.joined(separator: "、")) cut in \(variant.label)")
            }
        }
        if let room = zhMediumRoomProblem(item, chosen: variant, device: device, typeSize) { result.problems.append("\(place): \(room)") }
        if let spec = variant.whole {
            var texts: [(name: String, text: String, size: WidgetTextSize)] = [("意思", item.meaning, spec.meaningSize)]
            if spec.teaching, let teaching = item.teaching { texts.append(("note／when", teaching, spec.captionSize)) }
            if (spec.example == .full || spec.example == .lock) && spec.showsZh { texts.append(("例句中文", (spec.example == .lock ? item.lockExample : item.example).zh, spec.captionSize)) }
            result.problems += lineStartProblems(texts, width: contentSize(device.medium).width, typeSize, place: place)
            // the ✗ ✓ lines, in the width that is left of the row beside the symbol's column
            if spec.example == .mistake, let m = item.mistake {
                result.problems += lineStartProblems([("✗", m.wrong, spec.captionSize), ("✓", m.right, spec.captionSize)],
                                                     width: WidgetLayout.markedSentenceWidth(total: contentSize(device.medium).width, size: spec.captionSize, typeSize),
                                                     typeSize, place: place)
            }
        }
        if production == nil, !sameAsViewThatFits(item, mediumVariant: i, size: device.medium, typeSize) {
            result.problems.append("\(place): ViewThatFits drew a different variant from \(variant.label)")
        }
    }
    return result
}

/// The Chinese explanation at the default text size on SE and 17 Pro, small and medium, every item: no layout that may cut is used and no drawn
/// line is cut (a list of the ones that fail, apart from the owner's agreed exceptions, makes the run fail), no room is left unused (against the
/// reference lists, which are also held to be the same list as the views'), and on medium what is under the meaning is centered when only one of the note / example groups is shown (the title row and the meaning stay at the top).
/// Prints each layer's use and the ids that land on layers b2, c, d, e (medium) and on the smaller layouts (small).
@MainActor
func checkChineseDefaults(_ items: [WidgetItem], exceptionsURL: URL) -> [String] {
    var problems: [String] = []
    let typeSize = DynamicTypeSize.large
    let (exceptions, exceptionProblems) = readExceptions(zhExceptionFile, at: exceptionsURL)
    problems += exceptionProblems
    let known = Set(items.map(\.id))
    for e in exceptions {
        print("\(zhExceptionFile.name): \(e.id) on \(e.device) \(e.size) is skipped")
    }
    var hit: Set<DefaultSizeException> = []
    // The reference lists and the views' lists are the same lists
    var listDifferences = 0
    for item in items {
        let small = zhListDifference(reference: zhReferenceSmallLayouts(item).map(zhSmallKey),
                                     production: SmallLayout.candidates(for: item).filter(\.wholeSentences).map(zhSmallKey))
        let medium = zhListDifference(reference: zhReferenceMediumVariants(item).compactMap { $0.whole?.signature },
                                      production: MediumView.variants(for: item).compactMap { $0.whole?.signature })
        for (size, difference) in [("small", small), ("medium", medium)] {
            if let difference { listDifferences += 1; problems.append("zh-reference \(size) \(item.id): \(difference)") }
        }
    }
    print("zh-reference: \(items.count) items, the reference small and medium lists equal the views' whole-sentence lists in \(items.count * 2 - listDifferences) of \(items.count * 2)")
    for device in [iPhone17Pro, iPhoneSE] {
        let small = zhSmallChecks(items, device: device, typeSize, exceptions: exceptions)
        problems += small.problems
        var smallOrder: [String] = []
        for kind in ["單字", "句型"] {
            let order = items.filter { $0.isWord == (kind == "單字") }.flatMap { SmallLayout.candidates(for: $0).filter(\.wholeSentences).map(\.label) }
                .reduce(into: [String]()) { if !$0.contains($1) { $0.append($1) } }
            smallOrder += order
            print("zh-small \(device.name) \(kind): " + order.map { "\($0) \(small.used["\(kind) \($0)"] ?? 0)" }.joined(separator: ", "))
        }
        print("zh-small \(device.name): layouts that may cut used \(small.mayCut) (need 0; \(small.mayCutExcepted) more by the exception list)")
        let medium = zhMediumChecks(items, device: device, typeSize, exceptions: exceptions, measuresCentering: true)
        problems += medium.problems
        let layers = ["a", "b", "b2", "c", "d", "e", "可截斷"]
        print("zh-medium \(device.name): variants that may cut used \(medium.mayCut) (need 0; \(medium.mayCutExcepted) more by the exception list)")
        print("zh-medium \(device.name): layer " + layers.map { "\($0) \(medium.used[$0] ?? 0)" }.joined(separator: ", ")
              + "; title " + MediumVariant.WholeSpec.Title.allCases.map { "\($0.name) \(medium.titleStages[$0.name] ?? 0)" }.joined(separator: ", ")
              + "; example without its Chinese \(medium.withoutZh); excepted \(medium.excepted.count)")
        for layer in ["b2", "c", "d", "e"] {
            let ids = medium.layerIds[layer] ?? []
            print("zh-medium \(device.name) layer \(layer) (\(ids.count)): \(ids.joined(separator: ", "))")
        }
        let groups = WidgetLayout.groupSpacing
        let floored = medium.centered.filter { abs($0.top - groups) <= 0.5 && $0.bottom <= $0.top && abs($0.top - $0.bottom) > zhCenteringTolerance }
        let balanced = medium.centered.filter { abs($0.top - $0.bottom) <= zhCenteringTolerance }
        let worst = balanced.max { abs($0.top - $0.bottom) < abs($1.top - $1.bottom) }
        let leastTop = medium.centered.min { $0.top < $1.top }
        print("zh-medium \(device.name) centering: \(medium.centered.count) items with one group under the meaning measured; the group sits under the title row and the meaning (kept at the top)"
              + " with the same space above and below it: \(balanced.count) items, largest difference "
              + (worst.map { String(format: "%.2fpt (%@: %.1f above / %.1f below)", abs($0.top - $0.bottom), $0.id, $0.top, $0.bottom) } ?? "-")
              + " (tolerance \(Int(zhCenteringTolerance))pt); the space above kept at the \(Int(groups))pt between groups where half the free height is less: \(floored.count) items"
              + (floored.isEmpty ? "" : " (" + floored.map { String(format: "%@: %.1f above / %.1f below", $0.id, $0.top, $0.bottom) }.joined(separator: ", ") + ")")
              + "; least space under the meaning " + (leastTop.map { String(format: "%.1fpt (%@)", $0.top, $0.id) } ?? "-")
              + " (need >= \(Int(groups))pt)")
        // The ids on every small layout after the first of each kind (the first, "整句 例句" and "整句 ① 含 when", is the fullest)
        for label in smallOrder where label != "整句 例句" && label != "整句 ① 含 when" {
            let ids = small.layerIds[label] ?? []
            print("zh-small \(device.name) layout \(label) (\(ids.count)): \(ids.joined(separator: ", "))")
        }
        hit.formUnion(small.exceptionsHit)
        hit.formUnion(medium.exceptionsHit)
    }
    // An id that is not in the data is a problem; an exception that is not cut any more can go (a reminder, not a failure)
    let listed = exceptionListProblems(zhExceptionFile, exceptions, known: known, hit: hit)
    problems += listed.problems
    listed.notes.forEach { print($0) }
    if !problems.isEmpty {
        print("zh-default: \(problems.count) problem(s) (the ids to show the owner):")
        problems.forEach { print("  " + $0) }
    }
    return problems
}

// MARK: - The Chinese checks can fail (counter-proofs)

func zhSyntheticWord(title: String, phonetic: String = "/x/", meaning: String, note: String?, en: String, zh: String, lock: WidgetExample? = nil) -> WidgetItem {
    var word = WordEntry(id: "synthetic:zh-word", word: title, phonetic: phonetic, meaning: meaning, example: WidgetExample(en: en, zh: zh),
                         note: note, collocations: nil)
    word.lockExample = lock
    return .word(word)
}

/// `base` repeated and cut one character at a time until it is `width` wide at `size` (a phrase, so it wraps at its spaces).
func zhPhrase(_ base: String, width: CGFloat, size: WidgetTextSize) -> String {
    var out = ""
    let chars = Array(base)
    var i = 0
    while lineWidth(out, nsFont(size)) < width { out.append(chars[i % chars.count]); i += 1 }
    return out.trimmingCharacters(in: .whitespaces)
}

/// A sentence of `size` that takes `lines` lines at `width` (words of `base` added until it wraps onto the last line, then a little more).
func zhSentence(lines: Int, base: String, size: WidgetTextSize, width: CGFloat) -> String {
    let oneLine = wrappedHeight("Ag", nsFont(size), width: width)
    let tokens = base.contains(" ") ? base.split(separator: " ").map { String($0) + " " } : base.map(String.init)
    guard !tokens.isEmpty else { return "" }
    var out = "", i = 0, extra = 0
    while true {
        let candidate = out + tokens[i % tokens.count]
        let n = Int((wrappedHeight(candidate, nsFont(size), width: width) / oneLine).rounded())
        if n > lines { break }
        out = candidate; i += 1
        if n == lines { extra += 1; if extra > 3 { break } }
    }
    return out.trimmingCharacters(in: .whitespaces)
}

/// The counter-proofs of `checkChineseDefaults`, each on a synthetic item (not a real id): (1) the title row steps down as the title grows
/// (phonetic dropped, one size smaller, 2 lines) and nothing is cut; (2) a 3-line meaning lands on layer e, not a cut layer; (3) a long note and
/// example land on the layer that holds them whole; (4) the room check fails on a reduced list: with layer b2 left out, an item whose complete
/// list chooses b2 must report a problem (the same for a small word layout), and the reference and the view's lists are shown to differ then;
/// (5) the cut check fails when a sentence is too long for the layer: on the older layers (nothing whole fits), and on a whole-sentence layer
/// of the views itself (a 4-line meaning, a 4-line example, on medium and on small); (6) the centering check fails on a content block placed
/// at the top, and a spec with one group under the meaning is measured centered, (6b) the meaning alone (layer e) stays at the top, (6c) a word
/// without a teaching line on layer a is centered; (7) the exception list's own checks (broken JSON, another device or size, an id that is not in the data) fail.
/// Prints what each proof chose and returns the problems (a proof that did not hold, or proof data that did not hold).
@MainActor
func checkChineseCounterProofs() -> [String] {
    var problems: [String] = []
    let typeSize = DynamicTypeSize.large
    let device = iPhoneSE
    let width = contentSize(device.medium).width, titleWidth = width - WidgetLayout.wordCardButtonReserve
    func report(_ name: String, _ chosen: String, _ detail: String, ok: Bool) {
        print("zh-counterproof \(name): \(chosen)\(detail.isEmpty ? "" : "; " + detail) " + (ok ? "(as intended)" : "(PROOF FAILED)"))
        if !ok { problems.append("zh-counterproof \(name): chose \(chosen) \(detail)") }
    }
    // (1) the title row
    let long = "ʌnɪnˈtɛlɪdʒəbəl ʌnɪnˈtɛlɪdʒəbəl"
    let titles: [(String, String, MediumVariant.WholeSpec.Title)] = [
        ("title 200pt, a long phonetic", zhPhrase("the quick brown fox jumps over a lazy dog ", width: 200, size: .title), .noPhonetic),
        // 7% over the room the title row offers (the reserve is 80pt wide: the speaker takes 52pt of the row beside the corner button's 28), so only the one size down fits
        ("title \(Int((titleWidth * 1.07).rounded()))pt (a bit over the offered width, one size down fits)",
         zhPhrase("the quick brown fox jumps over a lazy dog ", width: (titleWidth * 1.07).rounded(), size: .title), .smaller),
        // 1.5 times the room the title row offers (the same 80pt reserve), at one size down: only 2 lines hold it
        ("title \(Int((titleWidth * 1.5).rounded()))pt at one size down", zhPhrase("the quick brown fox jumps over a lazy dog ", width: (titleWidth * 1.5).rounded(), size: .bodyTitle), .twoLines),
    ]
    for (name, title, expected) in titles {
        let item = zhSyntheticWord(title: title, phonetic: "/" + long + "/", meaning: "短", note: nil, en: "A short one.", zh: "短")
        let variants = MediumView.variants(for: item)
        guard let i = mediumFit(item, size: device.medium, typeSize, variants: variants), let spec = variants[i].whole else {
            report("(1) \(name)", "no whole-sentence variant", "", ok: false); continue
        }
        let cuts = zhMediumCutLines(item, variant: variants[i], device: device, typeSize)
        report("(1) \(name)", variants[i].label, "title \(Int(lineWidth(title, nsFont(.title))))pt of \(Int(titleWidth)) offered, cut lines \(cuts.count)",
               ok: spec.title == expected && cuts.isEmpty)
    }
    // (2) a 3-line meaning
    let meaning = zhSentence(lines: 3, base: "這個詞有非常多不同的意思和用法，", size: .body, width: width)
    let item2 = zhSyntheticWord(title: "make up", meaning: meaning, note: "常見說法", en: "She made up a story.", zh: "她編了個故事。")
    let variants2 = MediumView.variants(for: item2)
    if let i = mediumFit(item2, size: device.medium, typeSize, variants: variants2), let spec = variants2[i].whole {
        let cuts = zhMediumCutLines(item2, variant: variants2[i], device: device, typeSize)
        report("(2) a 3-line meaning", variants2[i].label, "cut lines \(cuts.count)", ok: spec.layer == .e && cuts.isEmpty)
    } else { report("(2) a 3-line meaning", "no whole-sentence variant", "", ok: false) }
    // (3) a long note and example: the layer chosen holds them whole
    let note3 = zhSentence(lines: 2, base: "這個說法在日常對話和寫作裡都很常見，", size: .caption, width: width)
    let en3 = zhSentence(lines: 2, base: "She told me that she had been waiting for the bus since seven ", size: .caption, width: width)
    let zh3 = zhSentence(lines: 2, base: "她告訴我她從七點就一直在等公車，", size: .caption, width: width)
    let item3 = zhSyntheticWord(title: "wait for", meaning: "等待", note: note3, en: en3, zh: zh3)
    let variants3 = MediumView.variants(for: item3)
    if let i = mediumFit(item3, size: device.medium, typeSize, variants: variants3), let spec = variants3[i].whole {
        let cuts = zhMediumCutLines(item3, variant: variants3[i], device: device, typeSize)
        report("(3) a 2-line note and 2-line example", variants3[i].label, "cut lines \(cuts.count)", ok: spec.layer != .a && cuts.isEmpty)
    } else { report("(3) a 2-line note and 2-line example", "no whole-sentence variant", "", ok: false) }
    // (4) the room check on a reduced list: find, on each device, a synthetic item the complete list gives to layer b2, then leave b2 out
    var found: (DeviceSizes, WidgetItem)?
    search: for dev in [iPhone17Pro, iPhoneSE] {
        let w = contentSize(dev.medium).width
        // (b2 shrinks only the note and the example: the ones that need 3 lines at the normal size and 2 one size down land on it)
        for meaningLines in [1, 2] { for noteLines in [1, 2, 3] { for enLines in [1, 2, 3] { for zhLines in [1, 2, 3] {
            let item = zhSyntheticWord(title: "wait for", meaning: zhSentence(lines: meaningLines, base: "這個詞有非常多不同的意思和用法，", size: .body, width: w),
                                       note: zhSentence(lines: noteLines, base: "這個說法在日常對話和寫作裡都很常見，", size: .caption, width: w),
                                       en: zhSentence(lines: enLines, base: "She told me that she had been waiting for the bus since seven ", size: .caption, width: w),
                                       zh: zhSentence(lines: zhLines, base: "她告訴我她從七點就一直在等公車，", size: .caption, width: w))
            let variants = MediumView.variants(for: item)
            if let i = mediumFit(item, size: dev.medium, typeSize, variants: variants), variants[i].whole?.layer == .b2 { found = (dev, item); break search }
        } } } }
    }
    if let (dev, item) = found {
        let reducedList: (WidgetItem) -> [MediumVariant] = { MediumView.variants(for: $0).filter { $0.whole?.layer != .b2 } }
        let reduced = zhMediumChecks([item], device: dev, typeSize, production: reducedList)
        report("(4) medium without layer b2", "the complete list chooses b2 on \(dev.name)", "the reduced list reports \(reduced.problems.count) problem(s)",
               ok: reduced.problems.contains { $0.contains("room left") })
        let whole = zhMediumChecks([item], device: dev, typeSize)
        report("(4) the complete list", "no room-left problem", "\(whole.problems.count) problem(s)", ok: !whole.problems.contains { $0.contains("room left") })
        // The two lists agree when the view's list is whole, and the comparison reports it when a layer is missing
        let reference = zhReferenceMediumVariants(item).compactMap { $0.whole?.signature }
        let fullList = MediumView.variants(for: item).compactMap { $0.whole?.signature }
        let missing = reducedList(item).compactMap { $0.whole?.signature }
        report("(4) the reference and the view's medium list", "\(reference.count) layers each", "with b2 left out: " + (zhListDifference(reference: reference, production: missing) ?? "no difference"),
               ok: zhListDifference(reference: reference, production: fullList) == nil && zhListDifference(reference: reference, production: missing) != nil)
    } else { report("(4) medium without layer b2", "no synthetic item is given layer b2 by the complete list", "", ok: false) }
    // (4b) small word: leave the smaller-size example layout out (a short meaning, a long example: the complete list chooses "小字 例句", the meaning at its own size)
    let item4b = zhSyntheticWord(title: "wait for", meaning: "等待", note: nil, en: "She had been waiting for the bus.", zh: "她一直在等公車。")
    let smallFull = zhSmallChecks([item4b], device: iPhoneSE, typeSize)
    let smallChosen = smallFit(item4b, size: iPhoneSE.small, typeSize).layout.label
    let smallReduced = zhSmallChecks([item4b], device: iPhoneSE, typeSize, production: { SmallLayout.candidates(for: $0).filter { $0.label != smallChosen } })
    report("(4b) small word without \(smallChosen)", "the complete list chooses \(smallChosen)", "the reduced list reports \(smallReduced.problems.count) problem(s)",
           ok: smallChosen == "整句 小字 例句" && smallFull.problems.isEmpty && smallReduced.problems.contains { $0.contains("room left") })
    let smallReference = zhReferenceSmallLayouts(item4b).map(zhSmallKey)
    let smallMissing = SmallLayout.candidates(for: item4b).filter { $0.wholeSentences && $0.label != smallChosen }.map(zhSmallKey)
    report("(4b) the reference and the view's small list", "\(smallReference.count) layouts each",
           "with \(smallChosen) left out: " + (zhListDifference(reference: smallReference, production: smallMissing) ?? "no difference"),
           ok: zhListDifference(reference: smallReference, production: SmallLayout.candidates(for: item4b).filter(\.wholeSentences).map(zhSmallKey)) == nil
               && zhListDifference(reference: smallReference, production: smallMissing) != nil)
    // (5) the cut check on a layer that cuts: a 4-line meaning on the old layouts (what the whole-sentence ladder cannot show)
    let item5 = zhSyntheticWord(title: "make up", meaning: zhSentence(lines: 4, base: "這個詞有非常多不同的意思和用法，", size: .body, width: width),
                                note: nil, en: "She made up a story.", zh: "她編了個故事。")
    let variants5 = MediumView.variants(for: item5)
    if let i = mediumFit(item5, size: device.medium, typeSize, variants: variants5) {
        let cuts = zhMediumCutLines(item5, variant: variants5[i], device: device, typeSize)
        report("(5) a 4-line meaning (nothing whole fits)", variants5[i].label, "the check reports \(cuts.count) cut line(s)", ok: !cuts.isEmpty)
    } else { report("(5) a 4-line meaning (nothing whole fits)", "no variant fits", "", ok: false) }
    // (5b) the line measure itself: the same too-long sentences put straight into a whole-sentence layer of the views (not through ViewThatFits)
    if let first = MediumView.variants(for: item5).first(where: { $0.whole != nil }) {
        let cuts = zhMediumCutLines(item5, variant: first, device: device, typeSize)
        report("(5b) a 4-line meaning in medium \(first.label)", first.label, "cut lines: \(cuts.joined(separator: "、"))", ok: cuts.contains("意思"))
    } else { report("(5b) a 4-line meaning in a medium whole-sentence layer", "no whole-sentence variant", "", ok: false) }
    let item5c = zhSyntheticWord(title: "make up", meaning: "編造", note: nil,
                                 en: zhSentence(lines: 4, base: "She told me that she had been waiting for the bus since seven ", size: .caption, width: width), zh: "她編了個故事。")
    if let first = MediumView.variants(for: item5c).first(where: { $0.whole?.example == .full }) {
        let cuts = zhMediumCutLines(item5c, variant: first, device: device, typeSize)
        report("(5b) a 4-line example in medium \(first.label)", first.label, "cut lines: \(cuts.joined(separator: "、"))", ok: cuts.contains("例句英文"))
    } else { report("(5b) a 4-line example in a medium whole-sentence layer", "no whole-sentence variant", "", ok: false) }
    if let layout = SmallLayout.candidates(for: item5).first(where: \.wholeSentences) {
        let cuts = zhSmallCutLines(item5, fit: SmallFit(index: 0, layout: layout, titleCut: false, fitsSomewhere: true), device: iPhoneSE, typeSize)
        report("(5b) a 4-line meaning in small \(layout.label)", layout.label, "cut lines: \(cuts.joined(separator: "、"))", ok: cuts.contains("意思"))
    } else { report("(5b) a 4-line meaning in a small whole-sentence layer", "no whole-sentence layout", "", ok: false) }
    // (6) the centering check. A spec with one group under the meaning is measured centered: the group sits in the middle of the height left under
    // the title row and the meaning (kept at the top), and never closer to the meaning than the groups' spacing; the same variant drawn with its group
    // at the top is reported. Searched: a synthetic word that the complete list gives to layer c or d.
    let expectedHeight = contentSize(device.medium).height
    var item6: WidgetItem?
    search6: // (a note and an example too long to share the height with the meaning: the complete list keeps only one of them, layer c or d)
        for meaningLines in [1, 2] { for noteLines in [1, 2, 3] { for enLines in [1, 2, 3] { for zhLines in [1, 2, 3] {
        let candidate = zhSyntheticWord(title: "wait for", meaning: zhSentence(lines: meaningLines, base: "這個詞有非常多不同的意思和用法，", size: .body, width: width),
                                        note: zhSentence(lines: noteLines, base: "這個說法在日常對話和寫作裡都很常見，", size: .caption, width: width),
                                        en: zhSentence(lines: enLines + 1, base: "She told me that she had been waiting for the bus since seven ", size: .caption, width: width),
                                        zh: zhSentence(lines: zhLines + 1, base: "她告訴我她從七點就一直在等公車，", size: .caption, width: width))
        let list = MediumView.variants(for: candidate)
        if let k = mediumFit(candidate, size: device.medium, typeSize, variants: list), let spec = list[k].whole, spec.layer == .c || spec.layer == .d { item6 = candidate; break search6 }
    } } } }
    if let item6 {
        let variants6 = MediumView.variants(for: item6)
        let i = mediumFit(item6, size: device.medium, typeSize, variants: variants6)!, spec = variants6[i].whole!
        let measured = zhCenterGaps(MediumView(item: item6, only: variants6[i]), size: device.medium, typeSize)
        let detail = measured.map { String(format: "%.1fpt under the meaning, %.1fpt above the bottom edge", $0.top, $0.bottom) } ?? "not centered"
        report("(6) layer \(spec.layer.rawValue) on \(device.name) medium, centered under the meaning", variants6[i].label, detail,
               ok: measured.map { $0.top > 0 && $0.bottom > 0 } == true && zhCenteringProblem(spec: spec, measured: measured, expectedHeight: expectedHeight) == nil)
        let top = zhCenterGaps(MediumWholeBody(item: item6, spec: spec, centersContent: false).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                                .padding(WidgetLayout.selfPadding), size: device.medium, typeSize)
        let problem = zhCenteringProblem(spec: spec, measured: top, expectedHeight: expectedHeight)
        report("(6) the same variant with its content at the top", variants6[i].label, problem ?? "no problem reported", ok: problem != nil)
        // and a measurement that is off by more than the tolerance is reported
        let off = ZhCentering(top: 9, bottom: 9 + zhCenteringTolerance + 1, boundsHeight: expectedHeight)
        report("(6) gaps differing by more than \(Int(zhCenteringTolerance))pt", "9.0 / \(9 + zhCenteringTolerance + 1)", zhCenteringProblem(spec: spec, measured: off, expectedHeight: expectedHeight) ?? "no problem reported",
               ok: zhCenteringProblem(spec: spec, measured: off, expectedHeight: expectedHeight) != nil)
        // the floor: with no room to spare the group is the groups' spacing under the meaning (layer a's screen); less than that is reported
        let tight = zhCenterGaps(MediumWholeBody(item: item6, spec: spec, centersContent: true).fixedSize(horizontal: false, vertical: true), size: device.medium, typeSize)
        let tightProblem = tight.flatMap { zhCenteringProblem(spec: spec, measured: $0, expectedHeight: $0.boundsHeight) }
        report("(6) content that fills the height, the group's spacing from the meaning", variants6[i].label,
               tight.map { String(format: "%.1fpt under the meaning (layer a: %.0fpt), %.1fpt above the bottom edge", $0.top, WidgetLayout.groupSpacing, $0.bottom) } ?? "not centered",
               ok: tight.map { abs($0.top - WidgetLayout.groupSpacing) <= 0.5 && $0.bottom <= 0.5 } == true && tightProblem == nil)
        let closer = ZhCentering(top: WidgetLayout.groupSpacing - 3, bottom: 0, boundsHeight: expectedHeight)
        report("(6) a group closer to the meaning than the groups' spacing", String(format: "%.1fpt", closer.top),
               zhCenteringProblem(spec: spec, measured: closer, expectedHeight: expectedHeight) ?? "no problem reported",
               ok: zhCenteringProblem(spec: spec, measured: closer, expectedHeight: expectedHeight) != nil)
        let uneven = ZhCentering(top: WidgetLayout.groupSpacing + 8, bottom: 1, boundsHeight: expectedHeight)
        report("(6) more room above than below with the floor not in use", String(format: "%.1fpt / %.1fpt", uneven.top, uneven.bottom),
               zhCenteringProblem(spec: spec, measured: uneven, expectedHeight: expectedHeight) ?? "no problem reported",
               ok: zhCenteringProblem(spec: spec, measured: uneven, expectedHeight: expectedHeight) != nil)
    } else { report("(6) a centered layer", "no synthetic word lands on layer c or d", "", ok: false) }
    // (6b) layer e (the meaning alone) stays at the top: not drawn centered; drawn centered anyway it is reported
    if let i = mediumFit(item2, size: device.medium, typeSize, variants: variants2), let spec = variants2[i].whole, spec.layer == .e {
        let measured = zhCenterGaps(MediumView(item: item2, only: variants2[i]), size: device.medium, typeSize)
        report("(6b) layer e on \(device.name) medium, at the top", variants2[i].label, measured == nil ? "title row, meaning at the top, nothing centered" : "drawn centered",
               ok: measured == nil && zhCenteringProblem(spec: spec, measured: measured, expectedHeight: expectedHeight) == nil)
        let forced = zhCenterGaps(MediumWholeBody(item: item2, spec: spec, centersContent: true).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                                   .padding(WidgetLayout.selfPadding), size: device.medium, typeSize)
        let problem = zhCenteringProblem(spec: spec, measured: forced, expectedHeight: expectedHeight)
        report("(6b) layer e drawn centered", variants2[i].label, problem ?? "no problem reported", ok: problem != nil)
    } else { report("(6b) layer e", "the 3-line meaning does not land on layer e", "", ok: false) }
    // (6c) a word and a pattern with a note / `when` and a short example, layer a: the note and the example follow the meaning at the top;
    // the same without the note / `when` (the layer a spec is the example alone, and the list keeps it as "a"): centered like layer c
    // (a pattern always has a `when`, so only the word has the second case)
    let noteItems: [(String, WidgetItem, WidgetItem?)] = [
        ("word", zhSyntheticWord(title: "wait for", meaning: "等待", note: "常見說法", en: "She waited.", zh: "她等了。"),
                 zhSyntheticWord(title: "wait for", meaning: "等待", note: nil, en: "She waited.", zh: "她等了。")),
        ("pattern", .pattern(PatternEntry(id: "synthetic:zh-pattern", pattern: "wait for", meaning: "等待", when: "說到等人的時候", example: WidgetExample(en: "She waited.", zh: "她等了。"), mistake: nil)),
                    nil),
    ]
    for (kind, withNote, withoutNote) in noteItems {
        for (name, item) in [("with its note / when", withNote)] + (withoutNote.map { [("without a note / when", $0)] } ?? []) {
            let list = MediumView.variants(for: item)
            guard let i = mediumFit(item, size: device.medium, typeSize, variants: list), let spec = list[i].whole else { report("(6c) \(kind) \(name)", "no whole-sentence variant", "", ok: false); continue }
            let measured = zhCenterGaps(MediumView(item: item, only: list[i]), size: device.medium, typeSize)
            let hasTeaching = WidgetText(item, explanation: .chinese).teaching != nil
            let detail = measured.map { String(format: "centered: %.1fpt under the meaning, %.1fpt above the bottom edge", $0.top, $0.bottom) } ?? "at the top"
            report("(6c) \(kind) \(name) on layer \(spec.layer.rawValue)", list[i].label, detail,
                   ok: spec.layer == .a && (measured != nil) == !hasTeaching && zhCenteringProblem(spec: spec, measured: measured, expectedHeight: expectedHeight) == nil)
            if !hasTeaching {
                let top = zhCenterGaps(MediumWholeBody(item: item, spec: spec, centersContent: false).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                                        .padding(WidgetLayout.selfPadding), size: device.medium, typeSize)
                let problem = zhCenteringProblem(spec: spec, measured: top, expectedHeight: expectedHeight)
                report("(6c) \(kind) \(name) drawn at the top", list[i].label, problem ?? "no problem reported", ok: problem != nil)
            }
        }
    }
    // (7) the exception list's own checks
    let goodEntry = "{\"id\": \"x\", \"device\": \"se\", \"size\": \"small\", \"reason\": \"r\"}"
    let cases: [(String, String, Bool)] = [
        ("a good entry", "{\"exceptions\": [\(goodEntry)]}", false),
        ("broken JSON", "{\"exceptions\": [", true),
        ("not the expected shape", "[1, 2]", true),
        ("an unknown device", "{\"exceptions\": [{\"id\": \"x\", \"device\": \"ipad\", \"size\": \"small\"}]}", true),
        ("an unknown size", "{\"exceptions\": [{\"id\": \"x\", \"device\": \"se\", \"size\": \"large\"}]}", true),
        ("a missing field", "{\"exceptions\": [{\"id\": \"x\", \"device\": \"se\"}]}", true),
    ]
    for (name, json, shouldFail) in cases {
        let parsed = parseDefaultSizeExceptions(Data(json.utf8), file: zhExceptionFile)
        report("(7) exception list: \(name)", "\(parsed.problems.count) problem(s)", parsed.problems.first ?? "", ok: shouldFail == !parsed.problems.isEmpty)
    }
    // (7b) an exception whose id is not in the data must be reported; one whose id is must not
    let unknown = exceptionListProblems(zhExceptionFile, [DefaultSizeException(id: "synthetic:no-such-id", device: "se", size: "small")], known: ["a"], hit: [])
    report("(7b) exception list: an id that is not in the data", "1 problem", unknown.problems.first ?? "no problem reported", ok: unknown.problems.count == 1)
    let aSmall = DefaultSizeException(id: "a", device: "se", size: "small")
    let known = exceptionListProblems(zhExceptionFile, [aSmall], known: ["a"], hit: [aSmall])
    report("(7b) exception list: an id that is in the data", "no problem", known.problems.first ?? "no problem reported", ok: known.problems.isEmpty)
    let uncut = exceptionListProblems(zhExceptionFile, [aSmall], known: ["a"], hit: [])
    report("(7b) exception list: an entry that is not cut", "no problem, one note", uncut.problems.first ?? uncut.notes.first ?? "nothing reported", ok: uncut.problems.isEmpty && uncut.notes.count == 1)
    // (8) the title row and the gap to the meaning are the same height as the older layout's (MediumBody's HStack row), in the stages the Chinese
    // ladder uses for a word with a phonetic (one row) and without one: group 1 (title row, meaning) drawn by the older layout and by the
    // whole-sentence layer e, whose meaning is one line in both
    let classic = MediumVariant(teachingLines: 0, example: .none, groupSpacing: WidgetLayout.groupSpacing)
    let group1: [(String, WidgetItem, MediumVariant.WholeSpec.Title)] = [
        ("word with a phonetic, title and phonetic on one row", zhSyntheticWord(title: "wait for", meaning: "等待", note: nil, en: "She waited.", zh: "她等了。"), .sameRow),
        ("word, phonetic dropped", zhSyntheticWord(title: "wait for", meaning: "等待", note: nil, en: "She waited.", zh: "她等了。"), .noPhonetic),
        ("pattern", .pattern(PatternEntry(id: "synthetic:zh-pattern-g1", pattern: "wait for", meaning: "等待", when: "說到等人的時候", example: WidgetExample(en: "She waited.", zh: "她等了。"), mistake: nil)), .noPhonetic),
    ]
    for (name, item, title) in group1 {
        let spec = MediumVariant.WholeSpec(title: title, layer: .e, teaching: false, example: .none, showsZh: false, small: false, meaningLines: 3)
        // the older layout shows the phonetic with the title; for the "phonetic dropped" word it is the same word drawn without one
        let older: WidgetItem
        if title == .noPhonetic, case .word(var w) = item { w = WordEntry(id: w.id, word: w.word, phonetic: "", meaning: w.meaning, example: w.example, note: nil, collocations: nil); older = .word(w) } else { older = item }
        let newer = idealSize(MediumBody(item: older, variant: MediumVariant(teachingLines: 0, example: .none, groupSpacing: WidgetLayout.groupSpacing, whole: spec)), width: width, typeSize)
        let before = idealSize(MediumBody(item: older, variant: classic), width: width, typeSize)
        report("(8) title row and meaning, \(name)", String(format: "older layout %.2fpt", before.height), String(format: "whole-sentence layer %.2fpt", newer.height),
               ok: abs(newer.height - before.height) <= 0.5)
    }
    return problems
}

// MARK: - Example and quiz on the home screen: nothing cut, no room unused (docs/plans/lockscreen-widget.md, "多種樣式")

/// One card as the checks run it: the example kind with Chinese shown and hidden, the quiz's question, its answer, and the iOS 16 face (the
/// question with the answer under it, drawn without buttons).
struct HomeCase {
    let name: String
    let card: HomeCard
    let explanation: WidgetExplanation
    var interactive: Bool { card != .both }
}

/// The five cases by name (the counter-proofs ask for one by what it is, not by its place in the list).
let exampleHomeCase = HomeCase(name: "example", card: .example, explanation: .chinese)
let exampleZhOffHomeCase = HomeCase(name: "example-zhoff", card: .example, explanation: .hidden)
let questionHomeCase = HomeCase(name: "quiz-question", card: .question, explanation: .chinese)
let answerHomeCase = HomeCase(name: "quiz-answer", card: .answer, explanation: .chinese)
let iOS16HomeCase = HomeCase(name: "quiz-ios16", card: .both, explanation: .chinese)
let homeCases: [HomeCase] = [exampleHomeCase, exampleZhOffHomeCase, questionHomeCase, answerHomeCase, iOS16HomeCase]

/// What a layer draws, not its label: two layers with the same key are the same screen.
func homeKey(_ l: HomeLayer) -> String {
    "\(l.source)/small \(l.small)/large \(l.large)/label \(l.showsLabel)/zh \(l.showsZh)/hint \(l.showsHint)/when \(l.showsWhen)/answer \(l.showsAnswer)/phonetic \(l.showsPhonetic)/example \(l.showsExample)/max \(l.maxLines.map(String.init) ?? "-")"
}

func homeContent(_ device: DeviceSizes, _ family: HomeFamily) -> CGSize {
    contentSize(family == .small ? device.small : device.medium)
}

/// The layers of a card, fullest first, written here again from the plan (docs/plans/lockscreen-widget.md "多種樣式") without calling
/// `HomeLayer.layers`: the room check measures these, so a layer the views lose does not take the reference with it. `homeListDifference` checks the
/// two stay the same list. Last resorts (the main text cut) come after the whole layers; any of them used at the default size is a problem.
func homeReferenceLayers(_ item: WidgetItem, card: HomeCard, explanation: WidgetExplanation) -> [HomeLayer] {
    let text = WidgetText(item, explanation: card == .example ? explanation.forExampleWidget : .chinese)
    let own = text.hasOwnLockExample
    func layer(small: Bool = false, large: Bool = false, lock: Bool = false, label: Bool = true, zh: Bool = false, hint: Bool = false, when: Bool = false,
               phonetic: Bool = false, example: Bool = false, answer: Bool = true, max: Int? = nil) -> HomeLayer {
        HomeLayer(label: "參照", source: lock ? .lock : .full, small: small, large: large, showsLabel: label, showsZh: zh, showsHint: hint, showsWhen: when,
                  showsAnswer: answer, showsPhonetic: phonetic, showsExample: example, maxLines: max)
    }
    var out: [HomeLayer] = []
    switch card {
    case .example:
        // Chinese (when shown) first over all four sentences (full, own shorter; normal, one step down), then the same without it
        for zh in text.showChinese ? [true, false] : [false] {
            for small in [false, true] { for lock in own ? [false, true] : [false] { out.append(layer(small: small, lock: lock, zh: zh)) } }
        }
        // then without the label above, Chinese first again
        for zh in text.showChinese ? [true, false] : [false] {
            for small in [false, true] { for lock in own ? [false, true] : [false] { out.append(layer(small: small, lock: lock, label: false, zh: zh)) } }
        }
        for n in [4, 3, 2, 1] { out.append(layer(small: true, lock: own, label: false, max: n)) }
    case .question:
        // the meaning at 17pt with the hint (and the pattern's `when`) first; then the meaning with the pattern's `when` under it (small text, whole),
        // 15pt then one step down; the meaning alone; without the hint
        out.append(layer(large: true, hint: true, when: text.quizWhen != nil))
        if text.quizWhen != nil { out += [layer(hint: true, when: true), layer(small: true, hint: true, when: true)] }
        out += [layer(hint: true), layer(small: true, hint: true), layer(small: true)]
        for n in [6, 5, 4, 3, 2, 1] { out.append(layer(small: true, max: n)) }
    case .answer:
        // title + phonetic (words) + the example, the own shorter example; then without the phonetic; then everything one step down; then no example
        // (a word: first with the phonetic)
        if item.isWord { for lock in own ? [false, true] : [false] { out.append(layer(lock: lock, phonetic: true, example: true)) } }
        for small in [false, true] { for lock in own ? [false, true] : [false] { out.append(layer(small: small, lock: lock, example: true)) } }
        // one step down with the phonetic and no example (words), then the title alone
        if item.isWord { out.append(layer(small: true, phonetic: true)) }
        out.append(layer(small: true))
        for n in [3, 2, 1] { out.append(layer(small: true, max: n)) }
    case .both:
        for small in [false, true] {
            for lock in own ? [false, true] : [false] { out.append(layer(small: small, lock: lock, hint: true, example: true)) }
            out.append(layer(small: small, hint: true))
            out.append(layer(small: small))
        }
        // the question alone (a tap opens the app), then the question alone cut: the last resort never carries the answer's title (the answer is not shown where the buttons do not work)
        out += [layer(small: true, hint: true, answer: false), layer(small: true, answer: false)]
        for n in [6, 5, 4, 3, 2, 1] { out.append(layer(small: true, answer: false, max: n)) }
    }
    return out
}

/// nil when the two lists are the same, else where they differ.
func homeListDifference(reference: [HomeLayer], production: [HomeLayer]) -> String? {
    let r = reference.map(homeKey), p = production.map(homeKey)
    return zhListDifference(reference: r, production: p)
}

/// The first layer of `layers` whose body fits the height of the content area (like ViewThatFits), else the last: its index and whether any fit.
@MainActor
func homeFit(_ item: WidgetItem, _ homeCase: HomeCase, _ family: HomeFamily, _ device: DeviceSizes, _ typeSize: DynamicTypeSize,
             layers: [HomeLayer]) -> (index: Int, fits: Bool) {
    let content = homeContent(device, family)
    let fitting = layers.firstIndex {
        idealSize(HomeBody(item: item, card: homeCase.card, family: family, layer: $0, explanation: homeCase.explanation, interactive: homeCase.interactive),
                  width: content.width, typeSize).height <= content.height + 0.5
    }
    return (fitting ?? layers.count - 1, fitting != nil)
}

/// What a home card check measures against: the card's size, its text (read the way the views read it), the content width, and the width of the row that
/// ends where the corner button's tap area begins (medium, wider for the 看答案 pill; the content width otherwise). `homeCutLines` and `homeTexts` both start here.
func homeMeasure(_ item: WidgetItem, _ homeCase: HomeCase, _ family: HomeFamily, device: DeviceSizes)
    -> (size: WidgetSize, text: WidgetText, width: CGFloat, rowWidth: CGFloat) {
    let width = homeContent(device, family).width
    return (HomeCardView.size(homeCase.card, family), WidgetText(item, explanation: HomeCardView.explanation(for: homeCase.card, homeCase.explanation)),
            width, width - (family == .medium && homeCase.interactive ? WidgetLayout.homeButtonReserve(homeCase.card) : 0))
}

/// The question's hint, as the views write it.
let homeHintText = "英文怎麼說？"

/// The lines the chosen layer cuts, each measured on its own at the size and the line limit the layer draws it with (not through WholeTitleLayout,
/// which is what makes the layer fit only when whole). A text with no line limit (the example, the Chinese, the prompt in a whole layer) cannot be cut:
/// the layer either fits the height with all of it or is not chosen. A layer that may cut is itself reported.
@MainActor
func homeCutLines(_ item: WidgetItem, _ homeCase: HomeCase, _ family: HomeFamily, layer: HomeLayer, device: DeviceSizes, _ typeSize: DynamicTypeSize) -> [String] {
    let (size, text, width, rowWidth) = homeMeasure(item, homeCase, family, device: device)
    var cut: [String] = []
    if layer.allowsCut { cut.append("可截斷的版面") }
    switch homeCase.card {
    case .example:
        if layer.showsLabel, let label = text.value(.lockTitle, in: size),
           isLineCut(label, .accessory, lines: WidgetLayout.homeLabelLines(family: family), chinese: false,
                     minScale: 1, width: rowWidth, typeSize) { cut.append("標籤") }
        if let max = layer.maxLines, let sentence = text.value(layer.exampleEnField, in: size),
           isLineCut(sentence, layer.mainSize, lines: max, chinese: false, minScale: 1, width: width, typeSize) { cut.append("例句") }
    case .question, .both:
        // the hint "英文怎麼說？" is one line: in the top row beside the corner button on a medium question (`rowWidth`), the content width otherwise
        if layer.showsHint, isLineCut(homeHintText, layer.secondarySize, lines: 1, chinese: true, minScale: 1, width: rowWidth, typeSize) { cut.append("提示") }
        if let max = layer.maxLines, let prompt = text.value(.quizPrompt, in: size),
           isLineCut(prompt, layer.mainSize, lines: max, chinese: true, minScale: 1, width: width, typeSize) { cut.append("題目") }
    case .answer:
        guard let title = text.value(.title, in: size) else { break }
        if family == .medium, layer.showsPhonetic, let phonetic = text.value(.phonetic, in: size) {
            let t = lineWidth(title, nsFont(layer.answerTitleSize, typeSize)), p = lineWidth(phonetic, nsFont(layer.secondarySize, typeSize))
            if t > rowWidth + OneRowLayout.tolerance { cut.append("標題") } else if t + WidgetLayout.titleSpacing + p > rowWidth + OneRowLayout.tolerance { cut.append("音標") }
        } else {
            let lines = layer.maxLines ?? WidgetLayout.answerTitleLines(isWord: item.isWord, family: family)
            let scale = item.isWord ? WidgetLayout.wordTitleMinScale : 1
            if isLineCut(title, layer.answerTitleSize, lines: lines, chinese: false, minScale: scale, width: rowWidth, typeSize) { cut.append("標題") }
        }
        if family == .small, layer.showsPhonetic, let phonetic = text.value(.phonetic, in: size),
           isLineCut(phonetic, layer.secondarySize, lines: 1, chinese: false, minScale: 1, width: width, typeSize) { cut.append("音標") }
    }
    return cut
}

/// A reference layer before the chosen one that fits the height: the room check. Measured as the views are (idealSize of the body against the
/// content height).
@MainActor
func homeRoomProblem(_ item: WidgetItem, _ homeCase: HomeCase, _ family: HomeFamily, chosen: HomeLayer, device: DeviceSizes, _ typeSize: DynamicTypeSize) -> String? {
    let reference = homeReferenceLayers(item, card: homeCase.card, explanation: homeCase.explanation), content = homeContent(device, family)
    let at = reference.firstIndex { homeKey($0) == homeKey(chosen) } ?? reference.count
    for layer in reference.prefix(at)
    where idealSize(HomeBody(item: item, card: homeCase.card, family: family, layer: layer, explanation: homeCase.explanation, interactive: homeCase.interactive),
                    width: content.width, typeSize).height <= content.height + 0.5 {
        return "room left: the reference's \(homeKey(layer)) fits but \(chosen.label) was chosen"
    }
    return nil
}

/// The Chinese texts the layer draws at the card's width: the question's meaning (the prompt) and a pattern's `when`, the example's Chinese; each at the layer's size.
func homeChineseTexts(_ item: WidgetItem, _ homeCase: HomeCase, _ family: HomeFamily, layer: HomeLayer) -> [(name: String, text: String, size: WidgetTextSize)] {
    let size = HomeCardView.size(homeCase.card, family)
    let text = WidgetText(item, explanation: HomeCardView.explanation(for: homeCase.card, homeCase.explanation))
    var out: [(name: String, text: String, size: WidgetTextSize)] = []
    switch homeCase.card {
    case .example:
        if layer.showsZh, let zh = text.value(layer.exampleZhField, in: size) { out.append(("中文翻譯", zh, layer.secondarySize)) }
    case .question, .both:
        if let prompt = text.value(.quizPrompt, in: size) { out.append(("題目", prompt, layer.mainSize)) }
        if layer.showsWhen, let when = text.value(.quizWhen, in: size) { out.append(("when", when, layer.secondarySize)) }
    case .answer:
        break
    }
    return out
}

/// What SwiftUI draws for one Text: how many lines it breaks into and how many glyphs it draws (the glyphs with a width: the word joiners have none). A Text cut
/// by a line limit draws fewer lines or glyphs than the whole text.
struct DrawnText: Hashable {
    let lines: Int
    let glyphs: Int
    /// Which text it is: the widths of its glyphs in order, as a hash. SwiftUI's Text.Layout does not give the string back, and the widths of the glyphs
    /// (font, size and characters) tell two texts of the same lines and glyph count apart ("iiii" from "WWWW"), so a card that draws another text
    /// of the same counts than the measure's is not taken for it. Hashed in this process only (both sides of a comparison are made in it).
    let identity: Int
}

final class DrawnTexts { var draws: [DrawnText] = [] }
struct DrawnTextRenderer: TextRenderer {
    let box: DrawnTexts
    func draw(layout: Text.Layout, in ctx: inout GraphicsContext) {
        let glyphs = layout.reduce(0) { $0 + $1.reduce(0) { $0 + $1.filter { $0.typographicBounds.width > 0.01 }.count } }
        var hasher = Hasher()
        for line in layout { for run in line { for glyph in run where glyph.typographicBounds.width > 0.01 { hasher.combine(Int((glyph.typographicBounds.width * 100).rounded())) } } }
        box.draws.append(DrawnText(lines: layout.count, glyphs: glyphs, identity: hasher.finalize()))
        for line in layout { ctx.draw(line) }
    }
}

/// Every Text `view` draws in a canvas of `size`, as SwiftUI breaks and cuts it (the draws carry no identity: a set of what was drawn; hidden views are not drawn).
@MainActor
func drawnTexts<V: View>(_ view: V, size: CGSize, _ typeSize: DynamicTypeSize) -> Set<DrawnText> {
    autoreleasepool {
        let box = DrawnTexts()
        let framed = view.textRenderer(DrawnTextRenderer(box: box)).frame(width: size.width, height: size.height).environment(\.dynamicTypeSize, typeSize)
        _ = ImageRenderer(content: framed).nsImage
        return Set(box.draws)
    }
}

/// A text of a home card as the checks measure it: what it says, how it is set (font, line limit, shrink, typesetting) and the width it gets.
struct HomeText {
    let name: String
    let text: String
    let font: Font
    let lines: Int?
    var scale: CGFloat = 1
    let chinese: Bool
    let width: CGFloat
}

/// The Text drawn with plenty of height and only its width given: how it breaks and is cut at that width (nil when it is not drawn exactly once).
@MainActor
func measuredDraw(_ t: HomeText, _ typeSize: DynamicTypeSize) -> DrawnText? {
    let view = Text(verbatim: t.text).font(t.font).lineLimit(t.lines).minimumScaleFactor(t.scale).chineseTypesetting(t.chinese)
        .frame(width: t.width, alignment: .leading)
    let draws = drawnTexts(view, size: CGSize(width: t.width, height: 600), typeSize)
    return draws.count == 1 ? draws.first : nil
}

/// The texts a layer of a card draws, each with its font, line limit and width, written from what `homeCutLines` measures (a medium top row ends where the corner
/// button's tap area begins; every other text has the content width). A layer that may cut (`maxLines`) has none: its cut is reported by `homeCutLines`.
func homeTexts(_ item: WidgetItem, _ homeCase: HomeCase, _ family: HomeFamily, layer: HomeLayer, device: DeviceSizes, _ typeSize: DynamicTypeSize) -> [HomeText] {
    guard !layer.allowsCut else { return [] }
    let (size, text, width, rowWidth) = homeMeasure(item, homeCase, family, device: device)
    var out: [HomeText] = []
    func add(_ name: String, _ string: String?, _ textSize: WidgetTextSize, lines: Int? = nil, scale: CGFloat = 1, chinese: Bool, width: CGFloat) {
        if let string { out.append(HomeText(name: name, text: string, font: textSize.font(typeSize), lines: lines, scale: scale, chinese: chinese, width: width)) }
    }
    switch homeCase.card {
    case .example:
        if layer.showsLabel {
            add("標籤", text.value(.lockTitle, in: size), .accessory,
                lines: WidgetLayout.homeLabelLines(family: family), chinese: false, width: rowWidth)
        }
        add("例句", text.value(layer.exampleEnField, in: size), layer.mainSize, chinese: false, width: width)
        if layer.showsZh { add("中文翻譯", text.value(layer.exampleZhField, in: size), layer.secondarySize, chinese: true, width: width) }
    case .question:
        if layer.showsHint { add("提示", homeHintText, layer.secondarySize, lines: 1, chinese: true, width: rowWidth) }
        add("題目", text.value(.quizPrompt, in: size), layer.mainSize, chinese: true, width: width)
        if layer.showsWhen { add("when", text.value(.quizWhen, in: size), layer.secondarySize, chinese: true, width: width) }
        // the 看答案 pill's own text
        out.append(HomeText(name: "看答案", text: CornerButtonKind.reveal.label, font: .system(size: WidgetLayout.revealTextSize, weight: .semibold), lines: nil,
                            chinese: false, width: WidgetLayout.revealWidth))
    case .both:
        if layer.showsHint { add("提示", homeHintText, layer.secondarySize, lines: 1, chinese: true, width: width) }
        add("題目", text.value(.quizPrompt, in: size), layer.mainSize, chinese: true, width: width)
        if layer.showsAnswer {
            add("答案標題", text.value(.title, in: size), layer.bothTitleSize, chinese: false, width: width)
            if layer.showsExample { add("答案例句", text.value(layer.exampleEnField, in: size), layer.secondarySize, chinese: false, width: width) }
        }
    case .answer:
        let phonetic = layer.showsPhonetic ? text.value(.phonetic, in: size) : nil
        if family == .medium, let phonetic {
            add("標題", text.value(.title, in: size), layer.answerTitleSize, lines: 1, chinese: false, width: rowWidth)
            add("音標", phonetic, layer.secondarySize, lines: 1, chinese: false, width: rowWidth)
        } else {
            let points = layer.answerTitleSize.points(typeSize)
            add("標題", text.value(.title, in: size), layer.answerTitleSize,
                lines: WidgetLayout.answerTitleLines(isWord: item.isWord, family: family),
                scale: item.isWord ? WidgetLayout.minimumScale(WidgetLayout.wordTitleMinScale, at: points) : 1, chinese: false, width: rowWidth)
            if family == .small { add("音標", phonetic, layer.secondarySize, lines: 1, chinese: false, width: width) }
        }
        if layer.showsExample { add("例句", text.value(layer.exampleEnField, in: size), layer.answerExampleSize, chinese: false, width: width) }
    }
    return out
}

/// The problems where the card, drawn as it is (`view`), breaks or cuts a text differently from how each of `texts` is measured on its own: a text measured
/// whole but drawn cut, or in fewer lines (the measure and the drawing disagree: e.g. a title the layer fitted in two lines drawn in one, with its end cut
/// off), and a text drawn that is not measured at all. Both lists are of the lines every card has: label, sentence, translation, hint, prompt, `when`,
/// answer title, phonetic, example and the 看答案 text. `place` leads each problem.
@MainActor
func homeDrawnLineProblems<V: View>(_ view: V, texts: [HomeText], canvas: CGSize, _ typeSize: DynamicTypeSize, place: String) -> [String] {
    var expected: Set<DrawnText> = []
    var problems: [String] = []
    for t in texts {
        guard let draw = measuredDraw(t, typeSize) else { problems.append("\(place): \(t.name) cannot be measured on its own"); continue }
        expected.insert(draw)
    }
    let drawn = drawnTexts(view, size: canvas, typeSize)
    for t in texts {
        guard let draw = measuredDraw(t, typeSize), !drawn.contains(draw) else { continue }
        problems.append("\(place): \(t.name) is drawn differently from its measure (measured \(draw.lines) line(s), \(draw.glyphs) glyphs; the card draws "
                        + drawn.sorted { ($0.lines, $0.glyphs) < ($1.lines, $1.glyphs) }.map { "\($0.lines)/\($0.glyphs)" }.joined(separator: ", ") + ")")
    }
    for d in drawn where !expected.contains(d) {
        problems.append("\(place): a text of \(d.lines) line(s) and \(d.glyphs) glyphs is drawn that no measure matches")
    }
    return problems
}

/// The widest piece of `text` a line may not break inside, measured here on its own (not through WidgetLayout.unbreakablePieces or the views' probes): U+2060 joins
/// the characters around it, a space or a place between two characters of which one is Chinese (and neither is joined) is a break, a Latin word stays whole.
/// Each piece is measured as one SwiftUI line at `size`.
@MainActor
func homeWidestPiece(_ text: String, size: WidgetTextSize, _ typeSize: DynamicTypeSize) -> CGFloat {
    var widest: CGFloat = 0, piece = ""
    let chars = text.unicodeScalars.map { String($0) }
    for (i, c) in chars.enumerated() {
        if c != " " { piece += c }
        let next = i + 1 < chars.count ? chars[i + 1] : nil
        let breaks = next == nil || c == " " || next == " " || (c != "\u{2060}" && next != "\u{2060}" && (c.containsCJK || next!.containsCJK))
        if breaks {
            // a full-width mark or ellipsis takes a whole character cell in a line: measured as an ideograph
            let cells = String(piece.map { closingMarks.contains($0) || "（「『“‘【《〈〔［｛…".contains($0) ? "好" : $0 })
            let line = Text(verbatim: cells).font(size.font(typeSize)).lineLimit(1).chineseTypesetting().fixedSize()
            widest = max(widest, idealSize(line, width: 10_000, typeSize).width)
            piece = ""
        }
    }
    return widest
}

/// The question's 17pt layer is not chosen when an unbreakable piece of the meaning is wider than the card (it would break inside the piece).
@MainActor
func homeLargeLayerProblems(_ item: WidgetItem, _ homeCase: HomeCase, _ family: HomeFamily, layer: HomeLayer, device: DeviceSizes, _ typeSize: DynamicTypeSize, place: String) -> [String] {
    guard homeCase.card == .question, layer.large else { return [] }
    let (size, text, width, _) = homeMeasure(item, homeCase, family, device: device)
    guard let prompt = text.value(.quizPrompt, in: size) else { return [] }
    let widest = homeWidestPiece(prompt, size: layer.mainSize, typeSize)
    return widest > width + 0.5 ? [String(format: "%@: the 17pt layer is chosen although an unbreakable piece of the meaning is %.1fpt wide in %.1fpt", place, widest, width)] : []
}

struct HomeCheckResult {
    var exceptionsHit: Set<DefaultSizeException> = []
    var problems: [String] = []
    var used: [String: Int] = [:]
}

/// One card, one family, one device, one Dynamic Type size, every item: no layer that may cut is used, no drawn line is cut, no room is left unused
/// (the reference list measured up to the chosen layer), ViewThatFits draws the layer measured here, and the card is drawn with every text in the lines it was
/// measured in (`homeDrawnLineProblems`). `production`: another list than the views' own (the counter-proofs leave a layer out of it). `comparesDrawing`: false
/// leaves out the two comparisons that draw the card (the counter-proofs on items no layer holds).
@MainActor
func homeChecks(_ items: [WidgetItem], _ homeCase: HomeCase, _ family: HomeFamily, device: DeviceSizes, _ typeSize: DynamicTypeSize = .large,
                production: ((WidgetItem) -> [HomeLayer])? = nil, comparesDrawing: Bool = true, exceptions: [DefaultSizeException] = []) -> HomeCheckResult {
    var result = HomeCheckResult()
    let canvas = family == .small ? device.small : device.medium
    for item in items {
        let list = production?(item) ?? HomeCardView.layers(item: item, card: homeCase.card, family: family, explanation: homeCase.explanation)
        let (index, fits) = homeFit(item, homeCase, family, device, typeSize, layers: list)
        let layer = list[index]
        let place = "home \(homeCase.name) \(family) \(device.name) \(item.id)"
        result.used[layer.label, default: 0] += 1
        // the owner's agreed exception (the file allows SE and the example card's small size only): its cut is not a problem, and it is noted as used
        let exception = DefaultSizeException(id: item.id, device: device.name, size: homeExceptionSize(homeCase.card, family))
        let excepted = exceptions.contains(exception)
        if !fits && !excepted { result.problems.append("\(place): no layer fits (the last one, \(layer.label), is drawn)") }
        let cuts = homeCutLines(item, homeCase, family, layer: layer, device: device, typeSize)
        if !cuts.isEmpty || layer.allowsCut {
            if excepted { result.exceptionsHit.insert(exception) } else if !cuts.isEmpty { result.problems.append("\(place): \(cuts.joined(separator: "、")) cut in \(layer.label)") }
        }
        if let room = homeRoomProblem(item, homeCase, family, chosen: layer, device: device, typeSize) { result.problems.append("\(place): \(room)") }
        result.problems += lineStartProblems(homeChineseTexts(item, homeCase, family, layer: layer), width: homeContent(device, family).width, typeSize, place: place)
        result.problems += homeLargeLayerProblems(item, homeCase, family, layer: layer, device: device, typeSize, place: place)
        // the `when` the chosen question layer draws has no Latin letter (the texts as the card draws them, not the data's)
        if homeCase.card == .question {
            result.problems += questionLatinProblems(homeTexts(item, homeCase, family, layer: layer, device: device, typeSize).filter { $0.name == "when" }.map(\.text), place: place)
        }
        if production == nil, comparesDrawing {
            let all = HomeCardView(item: item, card: homeCase.card, family: family, explanation: homeCase.explanation, interactive: homeCase.interactive)
            let one = HomeCardView(item: item, card: homeCase.card, family: family, explanation: homeCase.explanation, interactive: homeCase.interactive, only: layer)
            if !samePicture(all, one, size: canvas, typeSize) { result.problems.append("\(place): ViewThatFits drew a different layer from \(layer.label)") }
            if !excepted {
                result.problems += homeDrawnLineProblems(all, texts: homeTexts(item, homeCase, family, layer: layer, device: device, typeSize), canvas: canvas, typeSize, place: place)
            }
        }
    }
    return result
}

/// The Latin letters in the texts a quiz question draws that must have none: everything on the question but its prompt (the meaning may quote an English word;
/// see the report of `checkHomeCards`), which is the pattern's `when`. The strings are the ones the question face draws (`WidgetText.quizStrings(face: .question)`,
/// not a value that was filtered on the way). The problems, `place` first.
func questionLatinProblems(_ strings: [String], place: String) -> [String] {
    strings.filter(\.containsLatinLetter).map { "\(place): the question shows English letters in \"\($0)\"" }
}

/// What the question face draws apart from the prompt, read the way the views read it. `drawn` is the one place to change to make the check see another
/// source (the counter-proof gives it the `when` as the data has it, before WidgetText leaves a `when` with English letters out).
func questionExtraStrings(_ item: WidgetItem, size: WidgetSize, drawn: (WidgetText, WidgetSize) -> [String] = { $0.quizStrings(face: .question, size: $1) }) -> [String] {
    let text = WidgetText(item)
    let prompt = text.value(.quizPrompt, in: size)
    var strings = drawn(text, size)
    if let prompt, let at = strings.firstIndex(of: prompt) { strings.remove(at: at) }
    return strings
}

/// The quiz's faces: the question has Chinese (the meaning, word and pattern alike; a pattern's `when` may go under it, and has no Latin letter), the answer none,
/// drawn through WidgetText as the views do. Returns the problems of one item. `drawn`: another source for the question's strings (the counter-proof).
func quizFaceProblems(_ item: WidgetItem, drawn: ((WidgetText, WidgetSize) -> [String])? = nil) -> [String] {
    var problems: [String] = []
    for size in [WidgetSize.quizSmall, .quizMedium] {
        let text = WidgetText(item)
        let question = text.quizStrings(face: .question, size: size)
        if question.isEmpty || !question.contains(where: \.containsCJK) { problems.append("quiz \(size) \(item.id): the question has no Chinese") }
        problems += questionLatinProblems(drawn.map { questionExtraStrings(item, size: size, drawn: $0) } ?? questionExtraStrings(item, size: size),
                                          place: "quiz \(size) \(item.id)")
        for string in text.quizStrings(face: .answer, size: size) where string.containsCJK {
            problems.append("quiz \(size) \(item.id): the answer has Chinese: \"\(string)\"")
        }
    }
    return problems
}

// MARK: The 看答案 pill in the tinted look: its text must read (4.5:1)

/// WCAG relative luminance of a color (sRGB).
func relativeLuminance(_ color: NSColor) -> Double {
    guard let c = color.usingColorSpace(.sRGB) else { return 0 }
    func linear(_ v: CGFloat) -> Double { let d = Double(v); return d <= 0.03928 ? d / 12.92 : pow((d + 0.055) / 1.055, 2.4) }
    return 0.2126 * linear(c.redComponent) + 0.7152 * linear(c.greenComponent) + 0.0722 * linear(c.blueComponent)
}

/// WCAG contrast ratio of two colors.
func contrastRatio(_ a: NSColor, _ b: NSColor) -> Double {
    let la = relativeLuminance(a), lb = relativeLuminance(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)
}

/// The contrast of the 看答案 text against the pill's own background in a picture of `card` (a quiz question card, or a stand-in for the old pill) drawn in the
/// tinted home screen look (LookFrame's: accented rendering mode, dark, grey, on the tinted plate) over `wallpaper`: the pixel inside the pill left of the text is the
/// background, the pixel of the text that differs most from it is the text. Where the pill is follows from the card's layout (the corner of the content area:
/// bottom right on small, top right on medium; `revealWidth` by `buttonSize`). nil when nothing could be drawn.
@MainActor
func revealPillContrast<V: View>(_ card: V, family: HomeFamily, device: DeviceSizes, wallpaper: Color) -> Double? {
    let canvas = family == .small ? device.small : device.medium
    var rep: NSBitmapImageRep?
    NSAppearance(named: .darkAqua)!.performAsCurrentDrawingAppearance {
        let look = card.frame(width: canvas.width, height: canvas.height)
            .background(RenderStyle.tintedPlate)
            .grayscale(1)
            .environment(\.widgetRenderingMode, .accented)
            .environment(\.colorScheme, .dark)
            .background(wallpaper)
        let renderer = ImageRenderer(content: look)
        renderer.scale = RenderStyle.scale
        rep = renderer.cgImage.map { NSBitmapImageRep(cgImage: $0) }
    }
    guard let rep else { return nil }
    let scale = RenderStyle.scale, margin = WidgetLayout.selfPadding
    let x0 = canvas.width - margin - WidgetLayout.revealWidth
    let y0 = family == .small ? canvas.height - margin - WidgetLayout.buttonSize : margin
    func color(_ x: CGFloat, _ y: CGFloat) -> NSColor { rep.colorAt(x: Int(x * scale), y: Int(y * scale)) ?? .clear }
    let background = color(x0 + 6, y0 + WidgetLayout.buttonSize / 2)
    var text = background, farthest = 0.0
    for x in stride(from: x0 + 10, through: x0 + WidgetLayout.revealWidth - 10, by: 1 / scale) {
        for y in stride(from: y0 + 4, through: y0 + WidgetLayout.buttonSize - 4, by: 1 / scale) {
            let c = color(x, y)
            let distance = abs(relativeLuminance(c) - relativeLuminance(background))
            if distance > farthest { farthest = distance; text = c }
        }
    }
    return contrastRatio(text, background)
}

/// The pill as it was before the contrast fix: the text on a `.tertiary` fill, the whole accentable. A stand-in in the same corner for the counter-proof.
struct OldRevealCard: View {
    let family: HomeFamily

    var body: some View {
        Text(verbatim: CornerButtonKind.reveal.label).font(.system(size: WidgetLayout.revealTextSize, weight: .semibold)).foregroundStyle(.primary)
            .frame(width: WidgetLayout.revealWidth, height: WidgetLayout.buttonSize)
            .background(Capsule().fill(.tertiary))
            .widgetAccentable()
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: family == .small ? .bottomTrailing : .topTrailing)
            .padding(WidgetLayout.selfPadding)
    }
}

let revealMinimumContrast = 4.5
let revealWallpapers: [(name: String, color: Color)] = [("light wallpaper", RenderStyle.wallpaperLight), ("dark wallpaper", RenderStyle.wallpaperDark)]
let revealSampleItem = zhSyntheticWord(title: "borrow", phonetic: "/ˈbɑːroʊ/", meaning: "借入", note: nil, en: "Can I borrow your umbrella, please?", zh: "我可以借你的傘嗎？")

/// The quiz question card in the tinted look, SE and 17 Pro, small and medium, on a light and a dark wallpaper: the 看答案 text against the pill's background is at
/// least 4.5:1 (the check fails below it). Prints each ratio.
@MainActor
func revealContrastProblems() -> [String] {
    var problems: [String] = []
    var lowest = Double.infinity
    for device in [iPhone17Pro, iPhoneSE] {
        for family in [HomeFamily.small, .medium] {
            for wallpaper in revealWallpapers {
                let card = HomeCardView(item: revealSampleItem, card: .question, family: family, interactive: true)
                guard let ratio = revealPillContrast(card, family: family, device: device, wallpaper: wallpaper.color) else {
                    problems.append("reveal pill \(device.name) \(family) \(wallpaper.name): could not be drawn")
                    continue
                }
                lowest = min(lowest, ratio)
                if ratio < revealMinimumContrast {
                    problems.append(String(format: "reveal pill (tinted) %@ %@ on the %@: text %.2f:1 against the pill, under %.1f:1", device.name, "\(family)", wallpaper.name, ratio, revealMinimumContrast))
                }
            }
        }
    }
    print(String(format: "home reveal pill (tinted look, 2 devices x 2 sizes x 2 wallpapers): lowest text contrast %.2f:1 (need %.1f:1)", lowest, revealMinimumContrast))
    return problems
}

/// The default text size on SE and 17 Pro, example (Chinese shown and hidden) and quiz (question, answer, iOS 16), small and medium, every item:
/// `homeChecks`, the reference lists held to be the views' lists, and the quiz faces. Prints each layer's use per card and size. Returns the problems.
@MainActor
func checkHomeCards(_ items: [WidgetItem], exceptionsURL: URL) -> [String] {
    var problems: [String] = []
    let (exceptions, exceptionProblems) = readExceptions(homeExceptionFile, at: exceptionsURL)
    problems += exceptionProblems
    let known = Set(items.map(\.id))
    var hit: Set<DefaultSizeException> = []
    var listDifferences = 0, lists = 0
    for homeCase in homeCases {
        for item in items {
            lists += 1
            for family in [HomeFamily.small, .medium] {
                let production = HomeCardView.layers(item: item, card: homeCase.card, family: family, explanation: homeCase.explanation)
                let reference = homeReferenceLayers(item, card: homeCase.card, explanation: homeCase.explanation)
                if let difference = homeListDifference(reference: reference, production: production) {
                    listDifferences += 1
                    problems.append("home-reference \(homeCase.name) \(family) \(item.id): \(difference)")
                }
            }
        }
    }
    print("home-reference: the reference lists equal the views' lists in \(lists * 2 - listDifferences) of \(lists * 2)")
    for item in items { problems += quizFaceProblems(item) }
    print("home quiz faces: \(items.count) items: question has Chinese and no English `when`, answer has none, \(problems.filter { $0.hasPrefix("quiz ") }.count) problem(s)")
    problems += revealContrastProblems()
    let promptsWithLatin = items.filter { WidgetText($0).value(.quizPrompt, in: .quizSmall)?.containsLatinLetter ?? false }
    print("home quiz faces: meanings with English letters (not a check, a report): \(promptsWithLatin.count) [\(promptsWithLatin.map(\.id).joined(separator: ", "))]")
    var drawnChecked = 0
    for device in [iPhone17Pro, iPhoneSE] {
        for family in [HomeFamily.small, .medium] {
            for homeCase in homeCases {
                let result = homeChecks(items, homeCase, family, device: device, exceptions: exceptions)
                problems += result.problems
                hit.formUnion(result.exceptionsHit)
                drawnChecked += items.count
                // the layers in the order of the list, with how many items each took
                let order = items.flatMap { HomeCardView.layers(item: $0, card: homeCase.card, family: family, explanation: homeCase.explanation).map(\.label) }
                    .reduce(into: [String]()) { if !$0.contains($1) { $0.append($1) } }
                print("home \(homeCase.name) \(family) \(device.name): " + order.compactMap { label in result.used[label].map { "\(label) \($0)" } }.joined(separator: ", ")
                      + "; problems \(result.problems.count)")
            }
        }
    }
    print("home drawn lines: every text of every card (label, sentence, translation, hint, prompt, when, title, phonetic, example, 看答案) drawn as measured: \(drawnChecked) card drawings (5 cards x 2 families x 2 devices x \(items.count) items)")
    // An id that is not in the data, and an exception that is not cut in this run (in either the Chinese shown or the hidden example), are problems: the list must not keep dead entries
    let listed = exceptionListProblems(homeExceptionFile, exceptions, known: known, hit: hit)
    problems += listed.problems
    listed.notes.forEach { print($0) }
    for e in exceptions { print("\(homeExceptionFile.name): \(e.id) on \(e.device) \(e.size) is skipped") }
    if !problems.isEmpty {
        print("home-cards: \(problems.count) problem(s)")
    }
    return problems
}

// MARK: - Button tap areas

/// The tap areas of a card's buttons (`WidgetLayout.buttonTapRects`, and the views' own, in the box the views put them in: the widget less its system margin) against what
/// the card needs: each at least `buttonTapSize` wide and tall, no two overlapping and no two closer than `buttonGap`, all inside the widget (the areas may reach past the
/// box by the margin, no further), and none on the text. Medium: the title row ends at `reserve` from the box's right edge, so no area starts left of that, and none reaches
/// below where the text under the row starts; small: the text ends above the button row (the row's height and the line spacing), so no area starts above that. Returns the problems.
func buttonTapAreaProblems(_ rects: [CGRect], box: CGSize, family: HomeFamily, reserve: CGFloat, place: String) -> [String] {
    var problems: [String] = []
    let slack: CGFloat = 0.01
    for (i, rect) in rects.enumerated() {
        if rect.width < WidgetLayout.buttonTapSize - slack || rect.height < WidgetLayout.buttonTapSize - slack {
            problems.append("\(place): tap area \(i + 1) is \(rect.width)x\(rect.height)pt, under \(WidgetLayout.buttonTapSize)pt")
        }
        for (j, other) in rects.enumerated() where j > i {
            let both = rect.intersection(other)
            if !both.isNull && both.width > slack && both.height > slack {
                problems.append("\(place): tap areas \(i + 1) and \(j + 1) overlap (\(both.width)x\(both.height)pt)")
            } else {
                // The distance between the two rectangles (0 where they touch)
                let dx = max(rect.minX - other.maxX, other.minX - rect.maxX, 0), dy = max(rect.minY - other.maxY, other.minY - rect.maxY, 0)
                let apart = (dx * dx + dy * dy).squareRoot()
                if apart < WidgetLayout.buttonGap - slack {
                    problems.append("\(place): tap areas \(i + 1) and \(j + 1) are only \(apart)pt apart (under \(WidgetLayout.buttonGap)pt)")
                }
            }
        }
        let margin = WidgetLayout.systemPadding
        if rect.minX < -margin - slack || rect.maxX > box.width + margin + slack || rect.minY < -margin - slack || rect.maxY > box.height + margin + slack {
            problems.append("\(place): tap area \(i + 1) \(rect) leaves the widget")
        }
        switch family {
        case .medium:
            if rect.minX < box.width - reserve - slack { problems.append("\(place): tap area \(i + 1) starts \(box.width - reserve - rect.minX)pt left of where the title row ends: it covers the title") }
            if rect.maxY > WidgetLayout.mediumTitleRowMinHeight + WidgetLayout.spacing + slack {
                problems.append("\(place): tap area \(i + 1) reaches down to \(rect.maxY)pt, into the text under the title row")
            }
        case .small:
            let textBottom = box.height - WidgetLayout.buttonSize - WidgetLayout.spacing
            if rect.minY < textBottom - slack { problems.append("\(place): tap area \(i + 1) starts \(textBottom - rect.minY)pt above where the text ends: it covers it") }
        }
    }
    return problems
}

final class TapFramesBox { var frames: [Int: CGRect] = [:] }

/// Where the views really put the tap areas: `CornerButtons` drawn the way a card overlays them (a card-sized box, the row in its corner), each button's tap area frame read
/// back from the Mac stand-in (`ButtonTapFrames`). `padding` pushes the row in from the corner, as if the view's own padding had been changed.
@MainActor
func measuredButtonTapRects(_ kinds: [CornerButtonKind], corner: ButtonCorner, in box: CGSize, padding: CGFloat = 0) -> [CGRect] {
    let recorded = TapFramesBox()
    let view = Color.clear.frame(width: box.width, height: box.height)
        .overlay(alignment: corner == .bottomTrailing ? .bottomTrailing : .topTrailing) {
            CornerButtons(kinds, corner: corner).padding(.trailing, padding)
        }
        .coordinateSpace(name: ButtonTapSpace.name)
        .onPreferenceChange(ButtonTapFrames.self) { recorded.frames = $0 }
    _ = pixels(view, size: box, .large)
    return kinds.indices.compactMap { recorded.frames[$0] }
}

/// What differs between two lists of rectangles (more than half a point on any side), nil when they are the same.
func tapRectDifference(measured: [CGRect], formula: [CGRect]) -> String? {
    guard measured.count == formula.count else { return "measured \(measured.count) tap areas, the formula has \(formula.count)" }
    for (i, (m, f)) in zip(measured, formula).enumerated()
    where abs(m.minX - f.minX) > 0.5 || abs(m.minY - f.minY) > 0.5 || abs(m.maxX - f.maxX) > 0.5 || abs(m.maxY - f.maxY) > 0.5 {
        return "tap area \(i + 1): the view puts it at \(m), `buttonTapRects` says \(f)"
    }
    return nil
}

/// Every card with buttons (the word card, the example, the quiz question and answer) on SE and 17 Pro, small and medium: the formula's rectangles
/// (`WidgetLayout.buttonTapRects`) and the views' measured ones both pass `buttonTapAreaProblems`, and the two agree; and counter-proofs: each rule of
/// `buttonTapAreaProblems` is broken on purpose and must be reported, and so must a view that is moved without the formula (the measured rectangles then differ).
/// Prints a line per check and returns the problems.
@MainActor
func checkButtonTapAreas() -> [String] {
    var problems: [String] = []
    let cards: [(name: String, kinds: [CornerButtonKind], reserve: CGFloat)] = [
        ("word", WidgetLayout.wordCardButtons(speaking: "x"), WidgetLayout.wordCardButtonReserve),
        ("example", HomeCard.example.cornerButtons(speaking: "x"), WidgetLayout.homeButtonReserve(.example)),
        ("quiz-question", HomeCard.question.cornerButtons(speaking: "x"), WidgetLayout.homeButtonReserve(.question)),
        ("quiz-answer", HomeCard.answer.cornerButtons(speaking: "x"), WidgetLayout.homeButtonReserve(.answer)),
    ]
    var checked = 0
    for device in [iPhone17Pro, iPhoneSE] {
        for family in [HomeFamily.small, .medium] {
            let box = homeContent(device, family)
            let corner: ButtonCorner = family == .small ? .bottomTrailing : .topTrailing
            for card in cards {
                let place = "tap-areas \(card.name) \(family) \(device.name)"
                let rects = WidgetLayout.buttonTapRects(card.kinds, corner: corner, in: box)
                problems += buttonTapAreaProblems(rects, box: box, family: family, reserve: card.reserve, place: place)
                // What the views draw: the same rules, and the same places as the formula
                let measured = measuredButtonTapRects(card.kinds, corner: corner, in: box)
                problems += buttonTapAreaProblems(measured, box: box, family: family, reserve: card.reserve, place: place + " (measured)")
                if let difference = tapRectDifference(measured: measured, formula: rects) { problems.append("\(place): \(difference)") }
                checked += 1
            }
        }
    }
    print("tap-areas: \(checked) cards (word, example, quiz question, quiz answer; small and medium; SE and 17 Pro), the formula's tap areas and the views' measured ones: at least 44pt, none overlapping, at least \(WidgetLayout.buttonGap)pt apart, none on the text, the two the same, \(problems.count) problem(s)")
    // Counter-proofs
    func report(_ name: String, _ found: [String], expecting: String) {
        let ok = found.contains { $0.contains(expecting) }
        print("tap-areas-counterproof \(name): \(found.count) problem(s) " + (ok ? "(as intended)" : "(PROOF FAILED)"))
        if !ok { problems.append("tap-areas-counterproof \(name): not reported (\(found))") }
    }
    let box = homeContent(iPhoneSE, .medium)
    let kinds = WidgetLayout.wordCardButtons(speaking: "x")
    let rects = WidgetLayout.buttonTapRects(kinds, corner: .topTrailing, in: box)
    report("overlapping areas", buttonTapAreaProblems([rects[0], rects[1].offsetBy(dx: 10, dy: 0)], box: box, family: .medium, reserve: WidgetLayout.buttonReserve(kinds), place: "x"), expecting: "overlap")
    report("areas touching", buttonTapAreaProblems([rects[0], rects[1].offsetBy(dx: WidgetLayout.buttonGap, dy: 0)], box: box, family: .medium, reserve: WidgetLayout.buttonReserve(kinds), place: "x"), expecting: "apart")
    report("areas 4pt apart", buttonTapAreaProblems([rects[0], rects[1].offsetBy(dx: WidgetLayout.buttonGap - 4, dy: 0)], box: box, family: .medium, reserve: WidgetLayout.buttonReserve(kinds), place: "x"), expecting: "apart")
    report("area under 44pt", buttonTapAreaProblems([CGRect(x: rects[0].minX, y: rects[0].minY, width: 40, height: 44)], box: box, family: .medium, reserve: 1000, place: "x"), expecting: "under")
    report("title row too long", buttonTapAreaProblems(rects, box: box, family: .medium, reserve: WidgetLayout.buttonReserve(kinds) - 4, place: "x"), expecting: "covers the title")
    report("one button's reserve for two", buttonTapAreaProblems(rects, box: box, family: .medium, reserve: WidgetLayout.buttonReserve([.nextItem]), place: "x"), expecting: "covers the title")
    report("area leaves the widget", buttonTapAreaProblems([rects[0].offsetBy(dx: 30, dy: 0)], box: box, family: .medium, reserve: 1000, place: "x"), expecting: "leaves the widget")
    let small = homeContent(iPhoneSE, .small)
    let smallRects = WidgetLayout.buttonTapRects(kinds, corner: .bottomTrailing, in: small)
    report("small: area over the text", buttonTapAreaProblems([smallRects[0].offsetBy(dx: 0, dy: -6)], box: small, family: .small, reserve: 0, place: "x"), expecting: "covers it")
    report("medium: area into the text under the row", buttonTapAreaProblems([rects[0].offsetBy(dx: 0, dy: 6)], box: box, family: .medium, reserve: 1000, place: "x"), expecting: "text under the title row")
    // The measuring can fail: the views drawn 3pt in from the corner (a padding changed in the view and not in the formula) are not where the formula says
    let moved = measuredButtonTapRects(kinds, corner: .topTrailing, in: box, padding: 3)
    report("a view moved 3pt without the formula", tapRectDifference(measured: moved, formula: rects).map { [$0] } ?? [], expecting: "the view puts it at")
    let movedSmall = measuredButtonTapRects(kinds, corner: .bottomTrailing, in: small, padding: 3)
    report("a small view moved 3pt without the formula", tapRectDifference(measured: movedSmall, formula: smallRects).map { [$0] } ?? [], expecting: "the view puts it at")
    return problems
}

// MARK: - What the speaker says

/// The English a text draws, as the speaker should say it (the data's line-breaking characters put back: U+2011 to "-", U+2060 gone, U+00A0 a space).
func spokenForm(_ drawn: String) -> String {
    drawn.replacingOccurrences(of: "\u{2011}", with: "-").replacingOccurrences(of: "\u{2060}", with: "").replacingOccurrences(of: "\u{00A0}", with: " ")
}

/// What is wrong with what the speaker says for a layer, given the sentence the layer draws (nil: it draws none): never empty, no Chinese, no "..." / "…" (the
/// synthesizer reads them as a gap), and: the sentence the layer draws when there is one and the item has no title that reads as a sentence (a word's title and a
/// pattern's short one are always what the card says: the example next to them is read by the example card).
func speakerProblem(_ item: WidgetItem, spoken: String, drawn: String?, place: String) -> String? {
    if spoken.isEmpty { return "\(place): the speaker has nothing to say" }
    if spoken.containsCJK { return "\(place): the speaker says Chinese: \"\(spoken)\"" }
    if spoken.containsEllipsis { return "\(place): the speaker says an ellipsis: \"\(spoken)\"" }
    let sayableTitle = item.isWord || (item.lockTitle != item.title && !item.lockTitle.containsEllipsis)
    if !sayableTitle, let drawn, spoken != spokenForm(drawn) { return "\(place): the layer draws \"\(drawn)\" and the speaker says \"\(spoken)\"" }
    return nil
}

/// The example's English a medium word-card variant really draws, worked out from the conditions `MediumBody` and `MediumWholeBody` test when they draw it (which
/// spec shows an example, whether ✗ ✓ stand in its place) and the text's own values: NOT from `MediumVariant.drawnExample`, which is what the speaker is given. The two
/// are written apart, so a `drawnExample` that disagrees with the body is a problem `speakerProblem` reports.
func mediumDrawnExampleEn(_ variant: MediumVariant, _ text: WidgetText) -> String? {
    if let whole = variant.whole {
        switch whole.example {
        case .full: return text.value(.exampleEn, in: .medium)
        case .lock: return text.value(.lockExampleEn, in: .medium)
        case .none, .mistake: return nil
        }
    }
    guard variant.example != .none else { return nil }
    if text.value(.mistakeWrong, in: .medium) != nil, text.value(.mistakeRight, in: .medium) != nil {
        // ✗ ✓ take the example's place; without Chinese the full variant has the English under them
        return !text.showChinese && variant.example == .full ? text.value(.exampleEn, in: .medium) : nil
    }
    return text.value(.exampleEn, in: .medium)
}

/// The speaker of every card says what the card draws: for each layer of the example card, the quiz answer and the word card (small and medium, every "解釋" setting) of
/// every item, `speakerProblem`. The sentence a layer draws is never taken from what the speaker is given: the example card and the answer read the layer's own field,
/// small reads `exampleIsLock` as SmallView does (the speaker gets `spokenSource`), medium works it out from the body's conditions (`mediumDrawnExampleEn`; the speaker gets
/// `MediumVariant.drawnExample`). Counter-proofs: a speaker that says the wrong example, Chinese, an ellipsis or nothing is reported. Prints a line and returns the problems.
@MainActor
func checkSpeakerTexts(_ items: [WidgetItem]) -> [String] {
    var problems: [String] = []
    var layers = 0
    for item in items {
        for family in [HomeFamily.small, .medium] {
            for card in [HomeCard.example, .answer] {
                for explanation in card == .example ? [WidgetExplanation.chinese, .hidden] : [.chinese] {
                    let text = WidgetText(item, explanation: HomeCardView.explanation(for: card, explanation))
                    let size = HomeCardView.size(card, family)
                    for layer in HomeCardView.layers(item: item, card: card, family: family, explanation: explanation) {
                        let drawn = card == .example || layer.showsExample ? text.value(layer.exampleEnField, in: size) : nil
                        let spoken = HomeCardView.spokenText(item, card: card, layer: layer)
                        // The example card says the sentence it draws, whatever the item's title is
                        if card == .example, let drawn, spoken != spokenForm(drawn) {
                            problems.append("speaker \(item.id) \(card) \(family) \(layer.label): the layer draws \"\(drawn)\" and the speaker says \"\(spoken)\"")
                        }
                        if let p = speakerProblem(item, spoken: spoken, drawn: drawn, place: "speaker \(item.id) \(card) \(family) \(layer.label)") { problems.append(p) }
                        layers += 1
                    }
                }
            }
        }
        for explanation in [WidgetExplanation.chinese, .english, .hidden] {
            let text = WidgetText(item, explanation: explanation)
            for layout in SmallLayout.candidates(for: item, explanation: explanation) {
                let drawn = layout.exampleLines > 0 ? text.value(layout.exampleIsLock ? .lockExampleEn : .exampleEn, in: .small) : nil
                let spoken = WordCardButtons.spokenText(item, drawnExample: layout.spokenSource)
                if let p = speakerProblem(item, spoken: spoken, drawn: drawn, place: "speaker \(item.id) word-card small \(explanation) \(layout.label)") { problems.append(p) }
                layers += 1
            }
            for variant in MediumView.variants(for: item, explanation: explanation) {
                let drawn = mediumDrawnExampleEn(variant, text)
                let spoken = WordCardButtons.spokenText(item, drawnExample: variant.drawnExample(text))
                if let p = speakerProblem(item, spoken: spoken, drawn: drawn, place: "speaker \(item.id) word-card medium \(explanation) \(variant.label)") { problems.append(p) }
                layers += 1
            }
        }
    }
    print("speaker texts: \(layers) layers of \(items.count) items (example card, quiz answer, word card small and medium): what the speaker says is the title or the sentence the layer draws, no Chinese, no ellipsis, \(problems.count) problem(s)")
    // Counter-proofs
    func report(_ name: String, _ found: String?) {
        print("speaker-counterproof \(name): " + (found == nil ? "(PROOF FAILED)" : "reported (as intended)"))
        if found == nil { problems.append("speaker-counterproof \(name): not reported") }
    }
    // A pattern without a short title whose own shorter example differs from the full one: a layer that draws the full one while the speaker says the other
    if let item = items.first(where: { !$0.isWord && $0.lockTitle == $0.title && $0.lockExample.en != $0.example.en }) {
        let wrong = WidgetText(item).spokenText(for: .title, drawnExample: nil)
        report("the speaker says the shorter example while the full one is drawn", speakerProblem(item, spoken: wrong, drawn: item.example.en, place: "x"))
        let right = WidgetText(item).spokenText(for: .title, drawnExample: .fullExample)
        if speakerProblem(item, spoken: right, drawn: item.example.en, place: "x") != nil { problems.append("speaker-counterproof: the right text is reported") }
    } else {
        problems.append("speaker-counterproof: no pattern without a short title and with its own shorter example in the data")
    }
    if let item = items.first {
        report("Chinese", speakerProblem(item, spoken: "借入", drawn: nil, place: "x"))
        report("an ellipsis", speakerProblem(item, spoken: "Can I ... ?", drawn: nil, place: "x"))
        report("nothing", speakerProblem(item, spoken: "", drawn: nil, place: "x"))
    }
    return problems
}

// MARK: The home card checks can fail (counter-proofs)

/// The medium quiz answer's top row drawn the way it was before it was fixed: the title under a flexible frame (`frame(minHeight:)`) with nothing keeping the
/// height it was measured with, so the stack around it offered the two-line title a one-line height and drew it cut. render.swift draws this and the real card
/// with the same title and shows the drawn-line check fails on the first and passes the second.
struct OldAnswerTopRow: View {
    let title: String
    let example: String
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        let lines = WidgetLayout.answerTitleLines(isWord: false, family: .medium)
        ViewThatFits(in: .vertical) {
            VStack(alignment: .leading, spacing: WidgetLayout.spacing) {
                wholeText(Text(verbatim: title).font(WidgetTextSize.title.font(typeSize)).lineLimit(lines).truncationMode(.tail), text: title,
                          probe: WidgetTextSize.title.font(typeSize), lines: lines, mustBeWhole: true)
                    .padding(.trailing, WidgetLayout.homeButtonReserve(.answer))
                    .frame(maxWidth: .infinity, minHeight: WidgetLayout.mediumTitleRowMinHeight, alignment: .leading)
                Text(verbatim: example).font(WidgetTextSize.body.font(typeSize))
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(WidgetLayout.selfPadding)
    }
}

/// (1) the room check fails on a list with the chosen layer left out (every card and family, on SE), and not on the complete list; (2) the cut check fails on an
/// item no whole layer holds: it lands on a layer that may cut, which is reported, together with the card's main line cut in it (the example, the question's
/// prompt, the answer's title: the line named, not only the layer); (3) the reference list and the views' list are shown to differ when a layer is left out;
/// (4) the label's cut is measured (a label longer than its lines), (4b) the answer's title's; (5) the quiz face check fails on a question without Chinese, on an
/// answer with it and on a `when` with a Latin letter, and a pattern whose `when` has one is shown without it; (6) the exception list: a cut that is not
/// listed still fails, a listed one does not, the exception does not reach medium, the quiz cards or 17 Pro, a size or device the file does not allow is
/// reported, an id that is not in the data and an entry that is not cut are reported and a good list is not; (7) the drawn-line check fails on the medium
/// answer drawn the way it was before the fix (a pattern's title cut at one line under a flexible frame) and on a text measured in more lines than it is drawn
/// in, and passes on the real card (and on every card of the real data in `checkHomeCards`). Prints what each proof found and returns the problems (a proof that
/// did not hold).
@MainActor
func checkHomeCounterProofs() -> [String] {
    var problems: [String] = []
    func report(_ name: String, _ detail: String, ok: Bool) {
        print("home-counterproof \(name): \(detail) " + (ok ? "(as intended)" : "(PROOF FAILED)"))
        if !ok { problems.append("home-counterproof \(name): \(detail)") }
    }
    let device = iPhoneSE
    let typeSize = DynamicTypeSize.large
    let ordinary = zhSyntheticWord(title: "borrow", phonetic: "/ˈbɑːroʊ/", meaning: "借入", note: nil, en: "Can I borrow your umbrella, please?", zh: "我可以借你的傘嗎？",
                                   lock: WidgetExample(en: "Can I borrow it?", zh: "我可以借嗎？"))
    let huge = String(repeating: "The quick brown fox jumps over the lazy dog and keeps on running far away. ", count: 6)
    let giant = PatternEntry(id: "synthetic:home-pattern", pattern: huge, meaning: String(repeating: "這個說法的意思很長很長，", count: 30), when: String(repeating: "想請對方再說明一次的時候，", count: 30),
                             example: WidgetExample(en: huge, zh: String(repeating: "她告訴我她從七點就一直在等公車，", count: 12)), mistake: nil)
    /// The line of each card that the cut proof requires in the reported cuts: the example card's sentence, the question's prompt, the answer's title
    func mainLine(_ card: HomeCard) -> String {
        switch card {
        case .example: return "例句"
        case .question, .both: return "題目"
        case .answer: return "標題"
        }
    }
    for homeCase in homeCases {
        for family in [HomeFamily.small, .medium] {
            let name = "\(homeCase.name) \(family)"
            // (1) the room check on a list without the chosen layer
            let full = HomeCardView.layers(item: ordinary, card: homeCase.card, family: family, explanation: homeCase.explanation)
            let chosen = full[homeFit(ordinary, homeCase, family, device, typeSize, layers: full).index]
            let reduced = homeChecks([ordinary], homeCase, family, device: device, production: { _ in full.filter { homeKey($0) != homeKey(chosen) } })
            let complete = homeChecks([ordinary], homeCase, family, device: device)
            report("(1) \(name) without \(chosen.label)", "the reduced list reports \(reduced.problems.filter { $0.contains("room left") }.count) room problem(s), the complete one \(complete.problems.count) problem(s)",
                   ok: reduced.problems.contains { $0.contains("room left") } && complete.problems.isEmpty)
            // (3) the lists
            let reference = homeReferenceLayers(ordinary, card: homeCase.card, explanation: homeCase.explanation)
            report("(3) \(name) reference and view lists", "\(reference.count) layers each; with \(chosen.label) left out: "
                   + (homeListDifference(reference: reference, production: full.filter { homeKey($0) != homeKey(chosen) }) ?? "no difference"),
                   ok: homeListDifference(reference: reference, production: full) == nil
                       && homeListDifference(reference: reference, production: full.filter { homeKey($0) != homeKey(chosen) }) != nil)
            // (2) an item nothing whole holds: a layer that may cut, and the card's main line reported cut in it
            let long = homeChecks([.pattern(giant)], homeCase, family, device: device, comparesDrawing: false)
            let line = mainLine(homeCase.card)
            report("(2) \(name) with a text no layer holds", "\(long.problems.count) problem(s), e.g. " + (long.problems.first.map { String($0.suffix(60)) } ?? "none"),
                   ok: long.problems.contains { $0.contains("可截斷的版面") } && long.problems.contains { $0.contains("cut in") && $0.contains(line) })
        }
    }
    // (6) the exception list: a cut that is not listed still fails, a listed one does not, a list entry that is not cut or not in the data fails
    let cutItem = WidgetItem.pattern(giant)
    let listed = DefaultSizeException(id: cutItem.id, device: "se", size: homeExceptionSize(.example, .small))
    let unlisted = homeChecks([cutItem], exampleHomeCase, .small, device: device, comparesDrawing: false)
    let withList = homeChecks([cutItem], exampleHomeCase, .small, device: device, comparesDrawing: false, exceptions: [listed])
    report("(6) an unlisted cut", "\(unlisted.problems.count) problem(s); listed: \(withList.problems.count), hit \(withList.exceptionsHit.count)",
           ok: !unlisted.problems.isEmpty && withList.problems.isEmpty && withList.exceptionsHit == [listed])
    let medium = homeChecks([cutItem], exampleHomeCase, .medium, device: device, comparesDrawing: false, exceptions: [listed])
    report("(6) the exception does not reach medium", "\(medium.problems.count) problem(s), exception hit \(medium.exceptionsHit.count)",
           ok: !medium.problems.isEmpty && medium.exceptionsHit.isEmpty)
    let other = homeChecks([cutItem], questionHomeCase, .small, device: device, comparesDrawing: false, exceptions: [listed])
    report("(6) the exception does not reach the quiz", "\(other.problems.count) problem(s)", ok: !other.problems.isEmpty)
    let wrongDevice = homeChecks([cutItem], exampleHomeCase, .small, device: iPhone17Pro, comparesDrawing: false, exceptions: [listed])
    report("(6) the exception is SE only", "\(wrongDevice.problems.count) problem(s)", ok: !wrongDevice.problems.isEmpty)
    let badSize = parseDefaultSizeExceptions(Data(#"{"exceptions":[{"id":"x","device":"se","size":"small"}]}"#.utf8), file: homeExceptionFile)
    report("(6) a size the file does not allow", "\(badSize.problems.count) problem(s): \(badSize.problems.first ?? "none")", ok: badSize.problems.count == 1 && badSize.problems[0].hasPrefix(homeExceptionFile.name))
    let quizSize = parseDefaultSizeExceptions(Data(#"{"exceptions":[{"id":"x","device":"se","size":"question-small"}]}"#.utf8), file: homeExceptionFile)
    report("(6) the quiz's size is not allowed", "\(quizSize.problems.count) problem(s)", ok: quizSize.problems.count == 1)
    let badDevice = parseDefaultSizeExceptions(Data(#"{"exceptions":[{"id":"x","device":"17pro","size":"example-small"}]}"#.utf8), file: homeExceptionFile)
    report("(6) 17 Pro is not allowed in the home file", "\(badDevice.problems.count) problem(s)", ok: badDevice.problems.count == 1 && badDevice.problems[0].hasPrefix(homeExceptionFile.name))
    let goodHome = parseDefaultSizeExceptions(Data(#"{"exceptions":[{"id":"x","device":"se","size":"example-small","reason":"r"}]}"#.utf8), file: homeExceptionFile)
    report("(6) a good home entry", "\(goodHome.problems.count) problem(s), \(goodHome.list.count) entry", ok: goodHome.problems.isEmpty && goodHome.list.count == 1)
    let entry = DefaultSizeException(id: "a", device: "se", size: homeExceptionSize(.example, .small))
    let unknownId = exceptionListProblems(homeExceptionFile, [DefaultSizeException(id: "synthetic:no-such-id", device: "se", size: entry.size)], known: ["a"], hit: [])
    report("(6) the home list: an id that is not in the data", unknownId.problems.first ?? "no problem reported",
           ok: unknownId.problems.count == 1 && unknownId.problems[0].hasPrefix(homeExceptionFile.name) && unknownId.problems[0].contains("not in the data"))
    let uncut = exceptionListProblems(homeExceptionFile, [entry], known: ["a"], hit: [])
    report("(6) the home list: an entry that is not cut", uncut.problems.first ?? "no problem reported",
           ok: uncut.problems.count == 1 && uncut.problems[0].hasPrefix(homeExceptionFile.name) && uncut.problems[0].contains("not cut"))
    let goodList = exceptionListProblems(homeExceptionFile, [entry], known: ["a"], hit: [entry])
    report("(6) the home list: an entry that is known and cut", "\(goodList.problems.count) problem(s)", ok: goodList.problems.isEmpty && goodList.notes.isEmpty)
    // (4) the label's cut: a pattern title of 6 sentences in a layer that shows the label
    let label = HomeLayer(label: "標籤證明", showsZh: false)
    let labelCut = homeCutLines(.pattern(giant), exampleHomeCase, .small, layer: label, device: device, typeSize)
    report("(4) a label longer than its lines", "cut lines \(labelCut)", ok: labelCut == ["標籤"])
    let labelOk = homeCutLines(ordinary, exampleHomeCase, .small, layer: label, device: device, typeSize)
    report("(4) a short label", "cut lines \(labelOk)", ok: labelOk.isEmpty)
    // (4b) the answer's title: a pattern title longer than its lines
    let titleCut = homeCutLines(.pattern(giant), answerHomeCase, .small, layer: HomeLayer(label: "標題證明", showsExample: true), device: device, typeSize)
    report("(4b) an answer title longer than its lines", "cut lines \(titleCut)", ok: titleCut == ["標題"])
    // (5) the quiz faces
    let noChinese = WordEntry(id: "synthetic:no-chinese", word: "borrow", phonetic: "/x/", meaning: "borrow it", example: WidgetExample(en: "Can I?", zh: "可以嗎？"), note: nil, collocations: nil)
    let questionProblems = quizFaceProblems(.word(noChinese))
    let chineseTitle = WordEntry(id: "synthetic:chinese-title", word: "借入", phonetic: "/x/", meaning: "借入", example: WidgetExample(en: "Can I?", zh: "可以嗎？"), note: nil, collocations: nil)
    let answerProblems = quizFaceProblems(.word(chineseTitle))
    report("(5) a question without Chinese, an answer with it", "\(questionProblems.count) and \(answerProblems.count) problem(s)",
           ok: questionProblems.contains { $0.contains("no Chinese") } && answerProblems.contains { $0.contains("answer has Chinese") })
    report("(5) an ordinary item", "\(quizFaceProblems(ordinary).count) problem(s)", ok: quizFaceProblems(ordinary).isEmpty)
    let latin = questionLatinProblems(["我想要……", "比 I want 禮貌"], place: "proof")
    let withLatinWhen = WidgetItem.pattern(PatternEntry(id: "synthetic:latin-when", pattern: "I'd like ...", meaning: "我想要……", when: "點餐時，比 I want 客氣。",
                                                         example: WidgetExample(en: "I'd like tea.", zh: "我想要茶。"), mistake: nil))
    report("(5) a `when` with English letters", "\(latin.count) problem(s) for the strings; the pattern's question has \(WidgetText(withLatinWhen).quizStrings(face: .question, size: .quizSmall))",
           ok: latin.count == 1 && WidgetText(withLatinWhen).value(.quizWhen, in: .quizSmall) == nil && quizFaceProblems(withLatinWhen).isEmpty)
    // The same pattern through the real path with the filter taken away: the question's strings as the data has them (the `when` before WidgetText leaves it out)
    // must be reported (one problem per quiz size), while through the real path nothing is, and the card draws no `when` for it
    let unfiltered = quizFaceProblems(withLatinWhen) { text, size in [text.value(.quizPrompt, in: size), withLatinWhen.quizWhen].compactMap { $0 } }
    let latinLayer = HomeLayer(label: "when證明", showsHint: true, showsWhen: true)
    let drawnWhen = homeTexts(withLatinWhen, questionHomeCase, .small, layer: latinLayer, device: device, typeSize).filter { $0.name == "when" }
    let realCard = homeChecks([withLatinWhen], questionHomeCase, .small, device: device, comparesDrawing: false).problems.filter { $0.contains("English letters") }
    report("(5) the question's `when` with the filter taken away", "\(unfiltered.count) problem(s) from the unfiltered strings (\(unfiltered.first.map { String($0.suffix(40)) } ?? "none")); the real card draws \(drawnWhen.count) `when`, \(realCard.count) problem(s)",
           ok: unfiltered.count == 2 && unfiltered.allSatisfy { $0.contains("English letters") } && drawnWhen.isEmpty && realCard.isEmpty)
    // (7) the drawn-line check. A pattern whose 46-character title wraps in two lines at 17pt on SE medium: the real card draws both lines of it; the top row as it
    // was drawn before the fix cut it at one line, and the check reports that (and passes the real card)
    let wrapping = WidgetItem.pattern(PatternEntry(id: "synthetic:wrapping-title", pattern: "I understand where you're coming from, but ...", meaning: "我懂你的立場，但……",
                                                    when: "不同意時", example: WidgetExample(en: "I understand where you're coming from, but I'd rather not lend money to friends.", zh: "我懂你的立場，但我不想借錢給朋友。"),
                                                    mistake: nil))
    let answerCase = answerHomeCase
    let wrappingLayers = HomeCardView.layers(item: wrapping, card: .answer, family: .medium, explanation: .chinese)
    let wrappingLayer = wrappingLayers[homeFit(wrapping, answerCase, .medium, device, typeSize, layers: wrappingLayers).index]
    let wrappingTexts = homeTexts(wrapping, answerCase, .medium, layer: wrappingLayer, device: device, typeSize)
    let canvas = device.medium
    let real = homeDrawnLineProblems(HomeCardView(item: wrapping, card: .answer, family: .medium, only: wrappingLayer), texts: wrappingTexts, canvas: canvas, typeSize, place: "proof")
    let old = homeDrawnLineProblems(OldAnswerTopRow(title: wrapping.title, example: wrapping.example.en), texts: wrappingTexts, canvas: canvas, typeSize, place: "proof")
    // OldAnswerTopRow draws the title at 17pt; the layer chosen for this item must be the one at that size (not one step down), or the comparison is not like for like
    report("(7) the old top row, a title the layer fitted in two lines", "old drawing \(old.count) problem(s) (\(old.first.map { String($0.dropFirst(7).prefix(90)) } ?? "none")); the real card \(real.count); layer \(wrappingLayer.label)",
           ok: !old.isEmpty && real.isEmpty && old.contains { $0.contains("標題") } && !wrappingLayer.small && wrappingLayer.answerTitleSize == .title)
    let needsTwo = HomeText(name: "標題", text: wrapping.title, font: WidgetTextSize.title.font(typeSize), lines: 1, chinese: false, width: homeContent(device, .medium).width)
    let oneLineView = Text(verbatim: wrapping.title).font(WidgetTextSize.title.font(typeSize)).lineLimit(1).frame(width: homeContent(device, .medium).width, alignment: .leading)
    let twoLineMeasure = HomeText(name: "標題", text: wrapping.title, font: WidgetTextSize.title.font(typeSize), lines: 2, chinese: false, width: homeContent(device, .medium).width)
    let mismatch = homeDrawnLineProblems(oneLineView, texts: [twoLineMeasure], canvas: CGSize(width: homeContent(device, .medium).width, height: 200), typeSize, place: "proof")
    let match = homeDrawnLineProblems(oneLineView, texts: [needsTwo], canvas: CGSize(width: homeContent(device, .medium).width, height: 200), typeSize, place: "proof")
    report("(7) a text drawn in fewer lines than measured, and as measured", "\(mismatch.count) problem(s) and \(match.count)", ok: !mismatch.isEmpty && match.isEmpty)
    // (7b) another text of the same lines and glyph count: "iiiii" is measured, "WWWWW" is drawn; before the texts were told apart by their glyph widths this passed
    let smallWidth = homeContent(device, .small).width
    let measuredText = HomeText(name: "題目", text: "iiiii", font: WidgetTextSize.bodyTitle.font(typeSize), lines: nil, chinese: false, width: smallWidth)
    let drawnOther = Text(verbatim: "WWWWW").font(WidgetTextSize.bodyTitle.font(typeSize)).frame(width: smallWidth, alignment: .leading)
    let drawnSame = Text(verbatim: "iiiii").font(WidgetTextSize.bodyTitle.font(typeSize)).frame(width: smallWidth, alignment: .leading)
    let otherText = homeDrawnLineProblems(drawnOther, texts: [measuredText], canvas: CGSize(width: smallWidth, height: 100), typeSize, place: "proof")
    let sameText = homeDrawnLineProblems(drawnSame, texts: [measuredText], canvas: CGSize(width: smallWidth, height: 100), typeSize, place: "proof")
    let sameCounts = measuredDraw(measuredText, typeSize).map { m in
        measuredDraw(HomeText(name: "題目", text: "WWWWW", font: measuredText.font, lines: nil, chinese: false, width: smallWidth), typeSize).map { $0.lines == m.lines && $0.glyphs == m.glyphs } ?? false
    } ?? false
    report("(7b) another text of the same lines and glyph count", "\(otherText.count) problem(s) for the other text (same line and glyph counts: \(sameCounts)), \(sameText.count) for the same one",
           ok: sameCounts && !otherText.isEmpty && sameText.isEmpty)
    // (8) the 看答案 pill's contrast in the tinted look: the pill as it was (text on a `.tertiary` fill) is under 4.5:1, the real card is not
    var oldRatios: [Double] = []
    for d in [iPhone17Pro, iPhoneSE] {
        for family in [HomeFamily.small, .medium] {
            for wallpaper in revealWallpapers {
                if let ratio = revealPillContrast(OldRevealCard(family: family), family: family, device: d, wallpaper: wallpaper.color) { oldRatios.append(ratio) }
            }
        }
    }
    let realContrast = revealContrastProblems()
    report("(8) the old filled pill in the tinted look", String(format: "%d of 8 measures, lowest %.2f:1, highest %.2f:1, under %.1f:1 in %d; the real card %d problem(s)", oldRatios.count,
                                                              oldRatios.min() ?? 0, oldRatios.max() ?? 0, revealMinimumContrast, oldRatios.filter { $0 < revealMinimumContrast }.count, realContrast.count),
           ok: oldRatios.count == 8 && oldRatios.allSatisfy { $0 < revealMinimumContrast } && realContrast.isEmpty)
    // (9) the question's 17pt first layer: a short meaning uses it; a meaning of more and more characters gives it up for the 15pt layers (the first length that does)
    func questionLayer(_ item: WidgetItem) -> HomeLayer {
        let layers = HomeCardView.layers(item: item, card: .question, family: .small, explanation: .chinese)
        return layers[homeFit(item, questionHomeCase, .small, device, typeSize, layers: layers).index]
    }
    func withMeaning(_ characters: Int) -> WidgetItem {
        zhSyntheticWord(title: "borrow", phonetic: "/x/", meaning: String(repeating: "好", count: characters), note: nil, en: "Can I borrow it?", zh: "我可以借嗎？")
    }
    let shortLayer = questionLayer(ordinary)
    let giveUp = (1...80).first { !questionLayer(withMeaning($0)).large }
    let afterLayer = giveUp.map { questionLayer(withMeaning($0)) }
    report("(9) the question's 17pt layer", "short meaning: \(shortLayer.label) (\(shortLayer.mainSize)); \(giveUp.map(String.init) ?? "no length") characters: \(afterLayer?.label ?? "-") (\(afterLayer.map { "\($0.mainSize)" } ?? "-"))",
           ok: shortLayer.large && shortLayer.mainSize == .title && afterLayer.map { !$0.large && $0.mainSize == .bodyTitle } == true)
    // (10) an unbreakable piece wider than the card: the meaning of `acknowledge-but` (glued 「我懂你的意思，」, 7 characters: 119pt at 17pt, 105pt at 15pt) on SE small. The 17pt
    // layer is not chosen for it; drawn at 17pt anyway, the text breaks inside the piece and the line-start check reports a closing mark; a short meaning still gets 17pt
    let glued = WidgetItem.pattern(PatternEntry(id: "synthetic:glued-piece", pattern: "I understand, but ...", meaning: "我\u{2060}懂\u{2060}你\u{2060}的\u{2060}意\u{2060}思\u{2060}，但\u{2060}是……",
                                                when: "不同意時", example: WidgetExample(en: "I understand, but no.", zh: "我懂，但不行。"), mistake: nil))
    let gluedLayers = HomeCardView.layers(item: glued, card: .question, family: .small, explanation: .chinese)
    let gluedChosen = gluedLayers[homeFit(glued, questionHomeCase, .small, device, typeSize, layers: gluedLayers).index]
    let gluedLarge = gluedLayers[0]
    let gluedWidth = homeContent(device, .small).width
    let gluedPiece17 = homeWidestPiece(glued.meaning, size: .title, typeSize), gluedPiece15 = homeWidestPiece(glued.meaning, size: .bodyTitle, typeSize)
    let forced = homeLargeLayerProblems(glued, questionHomeCase, .small, layer: gluedLarge, device: device, typeSize, place: "proof")
    let brokenInside = lineStartProblems(homeChineseTexts(glued, questionHomeCase, .small, layer: gluedLarge), width: gluedWidth, typeSize, place: "proof")
    report("(10) an unbreakable piece wider than the card", String(format: "piece %.1fpt at 17pt, %.1fpt at 15pt in %.1fpt; chosen: %@; the check on the 17pt layer: %d problem(s); drawn at 17pt: %d line-start problem(s)",
                                                                  gluedPiece17, gluedPiece15, gluedWidth, gluedChosen.label, forced.count, brokenInside.count),
           ok: gluedPiece17 > gluedWidth && gluedPiece15 <= gluedWidth && gluedLarge.large && !gluedChosen.large && forced.count == 1 && !brokenInside.isEmpty
               && homeChecks([glued], questionHomeCase, .small, device: device, comparesDrawing: false).problems.isEmpty)
    return problems
}

// MARK: - Sheet of the example and quiz cards (a look at the real data; not a check)

/// One row of the sheet: a card at one size, drawn for a few items.
struct HomeSheetRow: Identifiable {
    let id = UUID()
    let title: String
    let size: WidgetSize
    let items: [WidgetItem]
    var quizShowsAnswer = false
    var interactive = true
    /// Drawn in the tinted home screen look (the quiz's two faces have a row of it each).
    var tinted = false
}

/// Both devices, default text size, Chinese explanation: per card a row of small ones and a row of medium ones, each with a caption (the id).
/// The tinted rows are drawn like `LookFrame`'s tinted look (accented rendering mode, dark, grey, on the tinted plate).
struct HomeSheet: View {
    let rows: [HomeSheetRow]
    let device: DeviceSizes

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(verbatim: "\(device.name): small \(Int(device.small.width))x\(Int(device.small.height)), medium \(Int(device.medium.width))x\(Int(device.medium.height))")
                .font(.system(size: 13, weight: .bold)).foregroundStyle(.white)
            ForEach(rows) { row in
                VStack(alignment: .leading, spacing: 3) {
                    Text(verbatim: row.title).font(.system(size: 11, weight: .semibold)).foregroundStyle(.white.opacity(0.85))
                    HStack(alignment: .top, spacing: 10) {
                        ForEach(Array(row.items.enumerated()), id: \.offset) { _, item in
                            VStack(alignment: .leading, spacing: 2) {
                                let canvas = size(of: row.size, on: device) ?? .zero
                                let card = WidgetContentView(item: item, size: row.size, quizShowsAnswer: row.quizShowsAnswer, interactive: row.interactive)
                                    .frame(width: canvas.width, height: canvas.height)
                                if row.tinted {
                                    card.background(RenderStyle.tintedPlate)
                                        .clipShape(RoundedRectangle(cornerRadius: RenderStyle.systemCornerRadius, style: .continuous))
                                        .grayscale(1)
                                        .environment(\.widgetRenderingMode, .accented)
                                        .environment(\.colorScheme, .dark)
                                } else {
                                    card.clipShape(RoundedRectangle(cornerRadius: RenderStyle.systemCornerRadius, style: .continuous))
                                }
                                Text(verbatim: item.id.replacingOccurrences(of: "intermediate:", with: "i:").replacingOccurrences(of: "beginner:", with: "b:"))
                                    .font(.system(size: 9)).foregroundStyle(.white.opacity(0.7)).lineLimit(1)
                            }
                        }
                    }
                }
            }
        }
        .padding(14).background(Color(white: 0.12)).environment(\.colorScheme, .light)
    }
}

/// Short, middle and long ones of `items` by `length`, no repeats.
func homeSheetPicks(_ items: [WidgetItem], count: Int, length: (WidgetItem) -> Int) -> [WidgetItem] {
    let sorted = items.sorted { length($0) < length($1) }
    guard sorted.count > count else { return sorted }
    return (0..<count).map { sorted[($0 * (sorted.count - 1)) / (count - 1)] }
}

@MainActor
func renderHomeSheet(_ items: [WidgetItem], to url: URL) throws {
    func rows(_ small: Int, _ medium: Int) -> [HomeSheetRow] {
        let example = { (i: WidgetItem) in i.example.en.count + i.example.zh.count }
        let prompt = { (i: WidgetItem) in WidgetText(i).quizPrompt?.count ?? 0 }
        let answer = { (i: WidgetItem) in i.title.count + i.example.en.count }
        let all = { (i: WidgetItem) in prompt(i) + answer(i) }
        var out: [HomeSheetRow] = []
        for (family, count, sizes) in [("small", small, [WidgetSize.exampleSmall, .quizSmall]), ("medium", medium, [.exampleMedium, .quizMedium])] {
            out.append(HomeSheetRow(title: "例句 \(family)", size: sizes[0], items: homeSheetPicks(items, count: count, length: example)))
            out.append(HomeSheetRow(title: "小測驗 題目面 \(family)", size: sizes[1], items: homeSheetPicks(items, count: count, length: prompt)))
            // Patterns whose question lands on the meaning-with-`when` layer (the `when` has no Latin letter and fits) on SE, shown on both devices
            let homeFamily: HomeFamily = family == "small" ? .small : .medium
            let withWhen = items.filter { item in
                let layers = HomeCardView.layers(item: item, card: .question, family: homeFamily, explanation: .chinese)
                return layers[homeFit(item, questionHomeCase, homeFamily, iPhoneSE, .large, layers: layers).index].showsWhen
            }
            out.append(HomeSheetRow(title: "小測驗 題目面 意思＋when \(family)", size: sizes[1], items: homeSheetPicks(withWhen, count: 2, length: prompt)))
            out.append(HomeSheetRow(title: "小測驗 答案面 \(family)", size: sizes[1], items: homeSheetPicks(items, count: count, length: answer), quizShowsAnswer: true))
            out.append(HomeSheetRow(title: "小測驗 iOS 16 版 \(family)", size: sizes[1], items: homeSheetPicks(items, count: count, length: all), interactive: false))
            out.append(HomeSheetRow(title: "小測驗 題目面 著色 \(family)", size: sizes[1], items: homeSheetPicks(items, count: count, length: prompt), tinted: true))
            out.append(HomeSheetRow(title: "小測驗 答案面 著色 \(family)", size: sizes[1], items: homeSheetPicks(items, count: count, length: answer), quizShowsAnswer: true, tinted: true))
        }
        return out
    }
    let all = rows(3, 2)
    let small = all.filter { $0.title.hasSuffix("small") }, medium = all.filter { $0.title.hasSuffix("medium") }
    let view = HStack(alignment: .top, spacing: 0) {
        ForEach([iPhone17Pro, iPhoneSE], id: \.name) { device in
            HStack(alignment: .top, spacing: 0) {
                HomeSheet(rows: small, device: device)
                HomeSheet(rows: medium, device: device)
            }
        }
    }
    try renderSheet(view, to: url)
}

// MARK: - Settings ("編輯小工具"): no Chinese, and the three contents

/// "中文關" and "英文": every text a size can draw (WidgetText.strings: the views take every text from WidgetText.value(_:in:), which
/// only gives the fields WidgetText.fields(for:) lists for that size) has no CJK character, for every item and size; and the
/// same strings with Chinese shown do have some (so the detector itself is known to work). With the English explanation the
/// rectangular, small and medium strings also hold the item's `definition` (and the other settings never do). Accessibility
/// labels are not drawn text and are not listed. Returns the problems.
func checkNoChinese(_ items: [WidgetItem]) -> [String] {
    var problems: [String] = []
    for explanation in [WidgetExplanation.hidden, .english] {
        // The example widget has no English setting
        let sizes: [WidgetSize] = explanation == .english ? [.inline, .rectangular, .small, .medium]
            : [.inline, .rectangular, .example, .small, .medium, .exampleSmall, .exampleMedium]
        var checked = 0, dropped: [String] = [], kept = 0, withChineseHasCJK = 0, definitions = 0
        for item in items {
            for size in sizes {
                let strings = WidgetText(item, explanation: explanation).strings(for: size)
                for text in strings {
                    checked += 1
                    if text.containsCJK { problems.append("no-chinese(\(explanation.slug)) \(item.id) \(size): \"\(text)\" has a CJK character") }
                }
                let hasDefinition = item.definition.map(strings.contains) ?? false
                let shouldHave = explanation == .english && [.rectangular, .small, .medium].contains(size)
                if hasDefinition != shouldHave {
                    problems.append("no-chinese(\(explanation.slug)) \(item.id) \(size): the English explanation is \(shouldHave ? "missing" : "shown with the wrong setting")")
                }
                if hasDefinition { definitions += 1 }
            }
            if WidgetText(item, explanation: .chinese).strings(for: .rectangular).contains(where: \.containsCJK) { withChineseHasCJK += 1 }
            if item.mistake != nil {
                if WidgetText(item, explanation: explanation).mistake == nil { dropped.append(item.id) } else { kept += 1 }
            }
        }
        print("no-chinese(\(explanation.slug)): \(items.count) items x \(sizes.count) sizes, \(checked) strings, "
              + "\(problems.filter { $0.hasPrefix("no-chinese(\(explanation.slug))") }.count) problems; "
              + "with Chinese shown \(withChineseHasCJK) of \(items.count) rectangular items have CJK (detector sanity), "
              + "the English explanation is among the strings \(definitions) times")
        print("no-chinese(\(explanation.slug)): medium keeps the mistake lines of \(kept) patterns, drops them for \(dropped.count): \(dropped.joined(separator: ", "))")
        if withChineseHasCJK != items.count { problems.append("no-chinese: the CJK detector missed the meaning of \(items.count - withChineseHasCJK) items") }
    }
    return problems
}

/// What the English explanation gets at the default text size on SE and 17 Pro (docs/plans/lockscreen-widget.md, English fallback
/// rules, rule 4; any one missed is a problem): nothing is cut, and no item is on a last-resort layer:
///  - lock screen rectangular, the lock screen pool (`pool`: the items not on the exclusion lists): a layer where neither line may be
///    cut, with an explanation (no cut layer, no title-only layer);
///  - small patterns and words, every item: "title whole + explanation whole" 100% on both;
///  - medium words and patterns, every item: "explanation whole" 100% on both.
/// The share of small items that keep an example is only reported. Returns the problems.
@MainActor
func checkEnglishDefaults(_ items: [WidgetItem], pool: [WidgetItem]) -> [String] {
    var problems: [String] = []
    let typeSize = DynamicTypeSize.large
    for device in [iPhone17Pro, iPhoneSE] {
        var layouts: [String: Int] = [:], notWhole: [String] = []
        for item in pool {
            let fit = rectangularFit(item, size: device.rectangular, typeSize, explanation: .english)
            layouts[fit.layout.label, default: 0] += 1
            if fit.layout.allowsCut || fit.layout.meaningLines == 0 || fit.cut { notWhole.append("\(item.id) (\(fit.layout.label))") }
        }
        let order = pool.flatMap { RectangularLayout.candidates(for: $0, explanation: .english).map(\.label) }
            .reduce(into: [String]()) { if !$0.contains($1) { $0.append($1) } }
        print("en-rect \(device.name) lock screen pool \(pool.count): " + order.map { "\($0) \(layouts[$0] ?? 0)" }.joined(separator: ", ")
              + "; cut layers or title only \(notWhole.count) (need 0)" + (notWhole.isEmpty ? "" : ": " + notWhole.joined(separator: ", ")))
        if !notWhole.isEmpty { problems.append("en-rect \(device.name): \(notWhole.count) lock screen items on a cut or title-only layer at the default size") }

        for (kind, list) in [("patterns", items.filter { !$0.isWord }), ("words", items.filter(\.isWord))] {
            var layouts: [String: Int] = [:], whole = 0, withExample = 0, notWhole: [String] = []
            for item in list {
                let fit = smallFit(item, size: device.small, typeSize, explanation: .english)
                layouts[fit.layout.label, default: 0] += 1
                let ok = fit.layout.meaningLines > 0 && fit.layout.meaningMustBeWhole && !fit.layout.allowsCutTitle && !fit.titleCut && !fit.definitionCut
                if ok { whole += 1 } else { notWhole.append("\(item.id) (\(fit.layout.label))") }
                if fit.layout.exampleLines > 0 { withExample += 1 }
            }
            print("en-small \(device.name) \(kind): " + (list.first.map { SmallLayout.candidates(for: $0, explanation: .english) } ?? [])
                .map { "\($0.label) \(layouts[$0.label] ?? 0)" }.joined(separator: ", ")
                  + String(format: "; title and explanation whole %d of %d (need 100%%), with an example %d (%.0f%%)",
                           whole, list.count, withExample, Double(withExample) / Double(max(list.count, 1)) * 100)
                  + (notWhole.isEmpty ? "" : "; not whole: " + notWhole.joined(separator: ", ")))
            if whole != list.count {
                problems.append("en-small \(device.name) \(kind): title and explanation whole for \(whole) of \(list.count) (need 100%)")
            }
        }
        for (kind, list) in [("patterns", items.filter { !$0.isWord }), ("words", items.filter(\.isWord))] {
            var medium: [String: Int] = [:], whole = 0, notWhole: [String] = []
            for item in list {
                let variants = MediumView.variants(for: item, explanation: .english)
                guard let i = mediumFit(item, size: device.medium, typeSize, explanation: .english) else {
                    problems.append("en-medium \(device.name) \(item.id): not even the last variant fits")
                    continue
                }
                medium[variants[i].label, default: 0] += 1
                if variants[i].definitionLines > 0 && variants[i].definitionMustBeWhole
                    && !mediumDefinitionCut(item, variant: variants[i], size: device.medium, typeSize) { whole += 1 } else { notWhole.append(item.id) }
            }
            print("en-medium \(device.name) \(kind): " + medium.keys.sorted().map { "\($0) \(medium[$0]!)" }.joined(separator: ", ")
                  + "; explanation whole \(whole) of \(list.count)" + (notWhole.isEmpty ? "" : "; not whole: " + notWhole.joined(separator: ", ")))
            if whole != list.count { problems.append("en-medium \(device.name) \(kind): explanation whole for \(whole) of \(list.count) (need 100%)") }
        }
    }
    return problems
}

// MARK: - English: room left unused, whole titles (docs/plans/lockscreen-widget.md, English fallback rules 2 and 5)

/// The candidate lists of the three English layouts a check measures: the views' own, or (the counter-proofs) a list with a layer left out.
struct EnglishLists {
    var rectangular: (WidgetItem) -> [RectangularLayout] = { RectangularLayout.candidates(for: $0, explanation: .english) }
    var small: (WidgetItem) -> [SmallLayout] = { SmallLayout.candidates(for: $0, explanation: .english) }
    var medium: (WidgetItem) -> [MediumVariant] = { MediumView.variants(for: $0, explanation: .english) }
}

/// "Room left unused" (rule 5(b)): the explanation of the chosen rectangular layout is cut or there is none, and the same layer with
/// one more line of explanation (a cut one; at most `rectangularDefinitionLines`, and not 3 title lines + 2) fits as well; or
/// there is no explanation and a later layer that has one fits. Returns the problems (empty when the layout used the room).
@MainActor
func rectangularRoomProblems(_ item: WidgetItem, fit: RectangularFit, candidates: [RectangularLayout], device: DeviceSizes,
                             _ typeSize: DynamicTypeSize, place: String) -> [String] {
    let layout = fit.layout
    guard fit.fitsSomewhere, layout.meaningLines == 0 || fit.meaningCut else { return [] }
    let width = device.rectangular.width - WidgetLayout.accessoryInsetH * 2
    let height = device.rectangular.height - WidgetLayout.accessoryInsetV * 2
    func fits(_ l: RectangularLayout) -> Bool {
        idealSize(RectangularBody(item: item, layout: l, explanation: .english), width: width, typeSize).height <= height + 0.5
    }
    var problems: [String] = []
    let lines = layout.meaningLines + 1
    if lines <= WidgetLayout.rectangularDefinitionLines, !(layout.titleLines == 3 && lines == 2) {
        let more = RectangularLayout(label: layout.label, titleLines: layout.titleLines, meaningLines: lines, short: layout.short,
                                     allowsCutTitle: layout.allowsCutTitle, allowsCutMeaning: true, compact: layout.compact)
        if fits(more) { problems.append("\(place): room left in \(layout.label): the same layer with the explanation on \(lines) line(s) fits too") }
    }
    if layout.meaningLines == 0 {
        for later in candidates[(fit.index + 1)...] where later.meaningLines > 0 && fits(later) {
            problems.append("\(place): \(layout.label) has no explanation although the later \(later.label) fits")
        }
    }
    return problems
}

/// Same for the small layouts (at most `smallDefinitionLines` lines of explanation).
@MainActor
func smallRoomProblems(_ item: WidgetItem, fit: SmallFit, candidates: [SmallLayout], device: DeviceSizes,
                       _ typeSize: DynamicTypeSize, place: String) -> [String] {
    let layout = fit.layout
    guard fit.fitsSomewhere, layout.meaningLines == 0 || fit.definitionCut else { return [] }
    let content = contentSize(device.small)
    func fits(_ l: SmallLayout) -> Bool {
        idealSize(SmallBody(item: item, layout: l, explanation: .english), width: content.width, typeSize).height <= content.height + 0.5
    }
    var problems: [String] = []
    let lines = layout.meaningLines + 1
    if lines <= WidgetLayout.smallDefinitionLines {
        let more = SmallLayout(label: layout.label, title: layout.title, titleLines: layout.titleLines, meaning: layout.meaning,
                               meaningLines: lines, allowsCutTitle: layout.allowsCutTitle)
        if fits(more) { problems.append("\(place): room left in \(layout.label): the same layer with the explanation on \(lines) line(s) fits too") }
    }
    if layout.meaningLines == 0 {
        for later in candidates[(fit.index + 1)...] where later.meaningLines > 0 && fits(later) {
            problems.append("\(place): \(layout.label) has no explanation although the later \(later.label) fits")
        }
    }
    return problems
}

/// Same for the medium variants (at most `mediumDefinitionLines` lines of explanation; the title is 1 line and cut by design, so only
/// the explanation is looked at).
@MainActor
func mediumRoomProblems(_ item: WidgetItem, index: Int, variants: [MediumVariant], device: DeviceSizes,
                        _ typeSize: DynamicTypeSize, place: String) -> [String] {
    let variant = variants[index]
    guard variant.definitionLines == 0 || mediumDefinitionCut(item, variant: variant, size: device.medium, typeSize) else { return [] }
    let content = contentSize(device.medium)
    func fits(_ v: MediumVariant) -> Bool {
        idealSize(MediumBody(item: item, variant: v, explanation: .english), width: content.width, typeSize).height <= content.height + 0.5
    }
    var problems: [String] = []
    let lines = variant.definitionLines + 1
    if lines <= WidgetLayout.mediumDefinitionLines {
        var more = variant
        more.definitionLines = lines
        more.definitionMustBeWhole = false
        if fits(more) { problems.append("\(place): room left in \(variant.label): the same variant with the explanation on \(lines) line(s) fits too") }
    }
    if variant.definitionLines == 0 {
        for later in variants[(index + 1)...] where later.definitionLines > 0 && fits(later) {
            problems.append("\(place): \(variant.label) has no explanation although the later \(later.label) fits")
        }
    }
    return problems
}

/// Rectangular, English, one device and one Dynamic Type size: the (b) room check and the (c) whole-title check for every item (the
/// lock screen pool), and how often each layer is used. `expectsWholeTitle`: which layers must show the title whole (the layouts' own
/// `!allowsCutTitle`; the counter-proof passes another to see that the check can fail).
@MainActor
func englishRectangularChecks(_ items: [WidgetItem], device: DeviceSizes, _ typeSize: DynamicTypeSize, label: String,
                              lists: EnglishLists = EnglishLists(),
                              expectsWholeTitle: (RectangularLayout) -> Bool = { !$0.allowsCutTitle })
    -> (problems: [String], used: [String: Int]) {
    var problems: [String] = [], used: [String: Int] = [:]
    for item in items {
        let candidates = lists.rectangular(item)
        let fit = rectangularFit(item, size: device.rectangular, typeSize, explanation: .english, layouts: candidates)
        used[fit.layout.label, default: 0] += 1
        let place = "en-rect \(device.name) \(label) \(item.id)"
        problems += rectangularCutProblems(fit, where: place, expectsWholeTitle: expectsWholeTitle(fit.layout),
                                           expectsWholeMeaning: !fit.layout.allowsCutMeaning)
        problems += rectangularRoomProblems(item, fit: fit, candidates: candidates, device: device, typeSize, place: place)
    }
    return (problems, used)
}

/// Same for small (every item; (c) also for the explanation, which a layer without the cut flag must show whole).
@MainActor
func englishSmallChecks(_ items: [WidgetItem], device: DeviceSizes, _ typeSize: DynamicTypeSize, label: String,
                        lists: EnglishLists = EnglishLists()) -> (problems: [String], used: [String: Int]) {
    var problems: [String] = [], used: [String: Int] = [:]
    for item in items {
        let candidates = lists.small(item)
        let fit = smallFit(item, size: device.small, typeSize, explanation: .english, layouts: candidates)
        used["\(item.isWord ? "word" : "pattern") \(fit.layout.label)", default: 0] += 1
        let place = "en-small \(device.name) \(label) \(item.id)"
        if fit.titleCut && !fit.layout.allowsCutTitle { problems.append("\(place): title cut in \(fit.layout.label), which needs it whole") }
        if fit.definitionCut && fit.layout.meaningMustBeWhole { problems.append("\(place): explanation cut in \(fit.layout.label), which needs it whole") }
        problems += smallRoomProblems(item, fit: fit, candidates: candidates, device: device, typeSize, place: place)
    }
    return (problems, used)
}

/// Same for medium (every item; only the explanation).
@MainActor
func englishMediumChecks(_ items: [WidgetItem], device: DeviceSizes, _ typeSize: DynamicTypeSize, label: String,
                         lists: EnglishLists = EnglishLists()) -> (problems: [String], used: [String: Int]) {
    var problems: [String] = [], used: [String: Int] = [:]
    for item in items {
        let variants = lists.medium(item)
        let place = "en-medium \(device.name) \(label) \(item.id)"
        guard let i = mediumFit(item, size: device.medium, typeSize, explanation: .english, variants: variants) else { continue }
        used["\(item.isWord ? "word" : "pattern") \(variants[i].label)", default: 0] += 1
        problems += mediumRoomProblems(item, index: i, variants: variants, device: device, typeSize, place: place)
    }
    return (problems, used)
}

/// Rule 5(b) and (c) on the real data, English, both devices, the three checked Dynamic Type sizes (xLarge and xxLarge are not
/// guaranteed): rectangular on the lock screen pool, small and medium on every item. Prints how often each layer is used
/// (`en-use` lines, in list order) and returns the problems.
@MainActor
func checkEnglishFallbacks(_ items: [WidgetItem], pool: [WidgetItem]) -> [String] {
    var problems: [String] = []
    func report(_ kind: String, _ device: DeviceSizes, _ label: String, _ used: [String: Int], order: [String]) {
        print("en-use \(device.name) \(label) \(kind): " + order.map { "\($0) \(used[$0] ?? 0)" }.joined(separator: ", "))
    }
    func unique(_ labels: [String]) -> [String] { labels.reduce(into: [String]()) { if !$0.contains($1) { $0.append($1) } } }
    for device in [iPhone17Pro, iPhoneSE] {
        for (typeSize, label) in checkedTypeSizes {
            let rect = englishRectangularChecks(pool, device: device, typeSize, label: label)
            problems += rect.problems
            report("rectangular (lock screen pool \(pool.count))", device, label, rect.used,
                   order: unique(pool.flatMap { RectangularLayout.candidates(for: $0, explanation: .english).map(\.label) }))
            let small = englishSmallChecks(items, device: device, typeSize, label: label)
            problems += small.problems
            let medium = englishMediumChecks(items, device: device, typeSize, label: label)
            problems += medium.problems
            for kind in ["pattern", "word"] {
                let ofKind = items.filter { $0.isWord == (kind == "word") }
                guard let sample = ofKind.first else { continue }
                report("small \(kind)s", device, label, small.used,
                       order: SmallLayout.candidates(for: sample, explanation: .english).map { "\(kind) \($0.label)" })
                report("medium \(kind)s", device, label, medium.used,
                       order: unique(ofKind.flatMap { MediumView.variants(for: $0, explanation: .english).map { "\(kind) \($0.label)" } }))
            }
        }
    }
    return problems
}

// MARK: - Rule 5(d): the room check and the whole-title check can fail

func syntheticWord(_ word: String, definition: String) -> WidgetItem {
    .word(WordEntry(id: "synthetic:word", word: word, phonetic: "/x/", meaning: "x", example: WidgetExample(en: "An example sentence.", zh: "x"),
                    note: nil, collocations: nil, definition: definition))
}

func syntheticPattern(_ pattern: String, definition: String) -> WidgetItem {
    .pattern(PatternEntry(id: "synthetic:pattern", pattern: pattern, meaning: "x", when: "x",
                          example: WidgetExample(en: "An example sentence.", zh: "x"), mistake: nil, definition: definition))
}

/// Rule 5(d): each check of rule 5(b) and (c) is run on a synthetic item against a candidate list with one layer left out (or, for
/// (c), with a title expectation the layer does not meet), and must report at least one problem, else it is vacuous. The
/// synthetic items (not real ids, so rewriting an explanation never turns this red) are written so that the complete list chooses the layer
/// that is left out; that is checked first and printed ("proof data invalid" when the complete list chooses another layer).
/// Nothing is drawn. Returns the problems (a proof that did not hold, or proof data that did not hold).
@MainActor
func checkEnglishCounterProofs() -> [String] {
    var problems: [String] = []
    func without(_ label: String) -> (WidgetItem) -> [SmallLayout] { { SmallLayout.candidates(for: $0, explanation: .english).filter { $0.label != label } } }

    struct Proof {
        let name: String
        let device: DeviceSizes
        let typeSize: DynamicTypeSize
        let sizeLabel: String
        let item: WidgetItem
        /// The layer the complete list must choose for this item (a prefix of its label)
        let expected: String
        /// Which layer the complete list chose, and the problems of the reduced run
        let run: @MainActor (Proof) -> (chosen: String, reduced: [String])
    }
    @MainActor func rect(_ name: String, device: DeviceSizes, _ typeSize: DynamicTypeSize, _ sizeLabel: String, _ item: WidgetItem,
                         expected: String, left out: String) -> Proof {
        Proof(name: name, device: device, typeSize: typeSize, sizeLabel: sizeLabel, item: item, expected: expected) { p in
            let full = rectangularFit(p.item, size: p.device.rectangular, p.typeSize, explanation: .english)
            let lists = EnglishLists(rectangular: { RectangularLayout.candidates(for: $0, explanation: .english).filter { $0.label != out } })
            return (full.layout.label, englishRectangularChecks([p.item], device: p.device, p.typeSize, label: p.sizeLabel, lists: lists).problems)
        }
    }
    @MainActor func small(_ name: String, device: DeviceSizes, _ typeSize: DynamicTypeSize, _ sizeLabel: String, _ item: WidgetItem,
                          expected: String, lists: EnglishLists) -> Proof {
        Proof(name: name, device: device, typeSize: typeSize, sizeLabel: sizeLabel, item: item, expected: expected) { p in
            let full = smallFit(p.item, size: p.device.small, p.typeSize, explanation: .english)
            return (full.layout.label, englishSmallChecks([p.item], device: p.device, p.typeSize, label: p.sizeLabel, lists: lists).problems)
        }
    }
    @MainActor func medium(_ name: String, device: DeviceSizes, _ typeSize: DynamicTypeSize, _ sizeLabel: String, _ item: WidgetItem,
                           expected: String, left out: String) -> Proof {
        Proof(name: name, device: device, typeSize: typeSize, sizeLabel: sizeLabel, item: item, expected: expected) { p in
            let variants = MediumView.variants(for: p.item, explanation: .english)
            let full = mediumFit(p.item, size: p.device.medium, p.typeSize, explanation: .english).map { variants[$0].label } ?? "(none fits)"
            let lists = EnglishLists(medium: { MediumView.variants(for: $0, explanation: .english).filter { $0.label != out } })
            return (full, englishMediumChecks([p.item], device: p.device, p.typeSize, label: p.sizeLabel, lists: lists).problems)
        }
    }

    // The small pattern list with every "only the title" layer moved before the layers that cut the title but keep an explanation
    let titleOnlyFirst: (WidgetItem) -> [SmallLayout] = { item in
        let all = SmallLayout.candidates(for: item, explanation: .english)
        let titleOnly = all.filter { $0.label.hasSuffix("只有標題") }
        var out: [SmallLayout] = [], inserted = false
        for layout in all where !titleOnly.contains(where: { $0.label == layout.label }) {
            if !inserted && layout.label.hasPrefix("英文 標題 ") { out += titleOnly; inserted = true }
            out.append(layout)
        }
        return out
    }
    // The rectangular list for (c): "英文 退路" is declared to need the title whole
    let titleWholeInLastResort = Proof(name: "(c) whole title in 英文 退路", device: iPhoneSE, typeSize: .xxxLarge, sizeLabel: "xxxLarge",
                                       item: syntheticPattern("I understand where you're coming from, but ...", definition: "to say what you decided to do"),
                                       expected: "英文 退路") { p in
        let full = rectangularFit(p.item, size: p.device.rectangular, p.typeSize, explanation: .english)
        let expectation: (RectangularLayout) -> Bool = { $0.label == "英文 退路" ? true : !$0.allowsCutTitle }
        return (full.layout.label, englishRectangularChecks([p.item], device: p.device, p.typeSize, label: p.sizeLabel, expectsWholeTitle: expectation).problems)
    }
    let proofs: [Proof] = [
        rect("(b) rectangular without 英文 退路 1 可截+2", device: iPhoneSE, .xxxLarge, "xxxLarge",
             syntheticPattern("Based on my experience, ...", definition: "to say what you decided to do and when you will do it"),
             expected: "英文 退路 1 可截+2", left: "英文 退路 1 可截+2"),
        small("(b) small word without 英文 標題可截斷 解釋 1 行可截斷", device: iPhoneSE, .xxxLarge, "xxxLarge",
              syntheticWord("internationalization", definition: "to take something and give it back later"),
              expected: "英文 標題可截斷 解釋 1 行可截斷", lists: EnglishLists(small: without("英文 標題可截斷 解釋 1 行可截斷"))),
        small("(b) small pattern with 只有標題 before the layers that cut the title", device: iPhoneSE, .xxxLarge, "xxxLarge",
              syntheticPattern("I understand where you're coming from, but ...", definition: "to say what you decided to do"),
              expected: "英文 標題 ", lists: EnglishLists(small: titleOnlyFirst)),
        medium("(b) medium without 英文解釋 2 行可截斷", device: iPhoneSE, .xxxLarge, "xxxLarge",
               syntheticWord("borrow", definition: String(repeating: "to take something and give it back later ", count: 2)),
               expected: "英文解釋 2 行可截斷", left: "英文解釋 2 行可截斷／無教學行／none 例句 1 行／間距 4"),
        titleWholeInLastResort,
    ]
    for proof in proofs {
        let result = proof.run(proof)
        let valid = result.chosen.hasPrefix(proof.expected)
        print("en-counterproof \(proof.name): \(proof.device.name) \(proof.sizeLabel), the complete list chooses \"\(result.chosen)\" "
              + (valid ? "(as intended)" : "(PROOF DATA INVALID: expected \"\(proof.expected)\")")
              + "; reduced list reports \(result.reduced.count) problem(s)" + (result.reduced.first.map { ": " + $0 } ?? ""))
        if !valid { problems.append("en-counterproof \(proof.name): proof data invalid, the complete list chooses \"\(result.chosen)\", not \"\(proof.expected)\"") }
        else if result.reduced.isEmpty { problems.append("en-counterproof \(proof.name): the check reported nothing on the reduced list, so it cannot fail") }
    }
    return problems
}

/// One sheet per "內容" x "解釋": four consecutive lock screen positions (the word / pattern widget and the example
/// widget side by side, the same pool so the same item), then small and medium from a seeded home screen batch.
/// The example widget has no English setting: beside 英文 it keeps showing its Chinese (what a user's pair looks like;
/// WidgetExplanation.forExampleWidget).
struct ContentSheet: View {
    let rows: [WidgetItem]
    let home: [WidgetItem]
    let explanation: WidgetExplanation
    let device: DeviceSizes

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 8) {
                ForEach(Array(rows.enumerated()), id: \.offset) { _, item in
                    HStack(spacing: 12) {
                        WidgetContentView(item: item, size: .rectangular, explanation: explanation)
                            .frame(width: device.rectangular.width, height: device.rectangular.height)
                        WidgetContentView(item: item, size: .example, explanation: explanation)
                            .frame(width: device.rectangular.width, height: device.rectangular.height)
                    }
                }
            }
            .padding(12).background(RenderStyle.wallpaperDark).environment(\.colorScheme, .dark)
            HStack(alignment: .top, spacing: 12) {
                ForEach(Array(home.prefix(2).enumerated()), id: \.offset) { i, item in
                    WidgetContentView(item: item, size: i == 0 ? .small : .medium, explanation: explanation)
                        .frame(width: i == 0 ? device.small.width : device.medium.width, height: i == 0 ? device.small.height : device.medium.height)
                        .clipShape(RoundedRectangle(cornerRadius: RenderStyle.systemCornerRadius, style: .continuous))
                }
            }
            .padding(12).background(RenderStyle.backdropLight).environment(\.colorScheme, .light)
        }
        .padding(8).background(Color.black)
    }
}

@MainActor
func renderSheet<V: View>(_ view: V, to url: URL) throws {
    var result: Result<Void, Error> = .success(())
    NSAppearance(named: .aqua)!.performAsCurrentDrawingAppearance {
        result = Result {
            let renderer = ImageRenderer(content: view)
            renderer.scale = RenderStyle.scale
            guard let cgImage = renderer.cgImage,
                  let png = NSBitmapImageRep(cgImage: cgImage).representation(using: .png, properties: [:]) else {
                throw NSError(domain: "render", code: 1, userInfo: [NSLocalizedDescriptionKey: "could not render \(url.lastPathComponent)"])
            }
            try png.write(to: url)
        }
    }
    try result.get()
}

/// The committed exclusion lists (WidgetSnapshots/lock-screen-excluded.json).
func readExcluded(_ path: String) -> (left: Set<String>, right: Set<String>) {
    guard let raw = try? Data(contentsOf: URL(fileURLWithPath: path)),
          let json = try? JSONSerialization.jsonObject(with: raw) as? [String: Any] else { return ([], []) }
    return (Set(json["left"] as? [String] ?? []), Set(json["right"] as? [String] ?? []))
}

@main
struct Render {
    @MainActor static func main() throws {
        let args = CommandLine.arguments
        let defaultData = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .appendingPathComponent("../ChatMateWidget/widget-data.json").standardizedFileURL
        guard args.count >= 3 || (args.count == 2 && #filePath.hasPrefix("/")) else {
            print("usage: render <output folder> <path/to/ChatMateWidget/widget-data.json> [--write-lock-screen-excluded <path>] [--zh-only | --home-only | --home-sheet <png>]")
            exit(2)
        }
        let outDir = URL(fileURLWithPath: args[1], isDirectory: true)
        try FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
        let dataURL = args.count >= 3 && !args[2].hasPrefix("--") ? URL(fileURLWithPath: args[2]) : defaultData
        guard let raw = try? Data(contentsOf: dataURL), let data = WidgetContent.decode(raw) else {
            print("could not read \(dataURL.path)")
            exit(1)
        }

        // --home-sheet <png>: a sheet of the example and quiz cards (short, middle and long items) on both devices, then stop
        if let sheet = args.firstIndex(of: "--home-sheet"), sheet + 1 < args.count {
            let items = data.patterns.map(WidgetItem.pattern) + data.words.map(WidgetItem.word)
            try renderHomeSheet(items, to: URL(fileURLWithPath: args[sheet + 1]))
            print("wrote \(args[sheet + 1])")
            exit(0)
        }

        // --home-only: just the example and quiz home screen checks and their counter-proofs (the same kind of quick loop)
        if args.contains("--home-only") {
            let items = data.patterns.map(WidgetItem.pattern) + data.words.map(WidgetItem.word)
            let started = Date()
            let problems = checkHomeCards(items, exceptionsURL: homeExceptionsURL(dataURL: dataURL)) + checkHomeCounterProofs() + checkButtonTapAreas() + checkSpeakerTexts(items)
                + checkLockLineStarts(items) + checkLineStartCounterProofs()
            print(String(format: "home checks took %.0f s", Date().timeIntervalSince(started)))
            if !problems.isEmpty { problems.forEach { print("  " + $0) } }
            print(problems.isEmpty ? "home-only checks passed" : "home-only checks FAILED (\(problems.count))")
            exit(problems.isEmpty ? 0 : 1)
        }

        // --zh-only: just the Chinese small / medium default-size checks and their counter-proofs (a quick loop while changing the layouts;
        // the full run is the one that counts)
        if args.contains("--zh-only") {
            let items = data.patterns.map(WidgetItem.pattern) + data.words.map(WidgetItem.word)
            let problems = checkChineseDefaults(items, exceptionsURL: zhExceptionsURL(dataURL: dataURL)) + checkChineseCounterProofs()
            print(problems.isEmpty ? "zh-only checks passed" : "zh-only checks FAILED (\(problems.count))")
            exit(problems.isEmpty ? 0 : 1)
        }

        var count = 0
        for device in devices {
            for shot in shots(for: data, device: device) {
                guard let size = size(of: shot, on: device) else { continue }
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
        // Bigger Dynamic Type samples: the ordinary item in each size, plus small's tallest pattern, medium's longest
        // mistake and the example widget's tallest example
        let bigLabels: Set<String> = ["ordinary", "tallest-pattern", "longest-mistake-pattern", "tallest-example"]
        for (typeSize, label) in checkedTypeSizes where typeSize != .large {
            for device in [iPhone17Pro, iPhoneSE] {
                for shot in shots(for: data, device: device) where bigLabels.contains(shot.label) {
                    guard let size = size(of: shot, on: device) else { continue }
                    let name = "\(device.name)-\(label)-\(shot.size)-\(shot.label).png"
                    try render(shot, size: size, colorScheme: .light, typeSize: typeSize, to: outDir.appendingPathComponent(name))
                    print("\(name)\t\(Int(size.width))x\(Int(size.height))\t\(shot.item.id)")
                    count += 1
                }
            }
        }
        // Other looks: tinted home screen (small / medium, and the quiz's question and answer faces) and the lock screen's vibrant mode (both rectangular kinds)
        for shot in shots(for: data, device: iPhone17Pro) where shot.label == "ordinary" || shot.label == "longest-mistake-pattern"
            || shot.label == "question-ordinary" || shot.label == "answer-ordinary" || shot.size == .rectangular || shot.size == .example {
            guard let size = size(of: shot, on: iPhone17Pro) else { continue }
            let isLock = shot.size == .rectangular || shot.size == .example
            let looks: [Look] = isLock ? [.vibrantLightWallpaper, .vibrantDarkWallpaper] : [.tinted]
            for look in looks {
                let name = "17pro-\(look.rawValue)-\(shot.size)-\(shot.label).png"
                try renderLook(shot, size: size, look: look, to: outDir.appendingPathComponent(name))
                print("\(name)\t\(Int(size.width))x\(Int(size.height))\t\(shot.item.id)")
                count += 1
            }
        }
        // "隱藏" (prefix zhoff-) and "英文" (prefix en-) samples, after the device name: every device, the bigger Dynamic Type sizes,
        // the other looks. English has no example widget shots (shots(for:explanation:)).
        let bigLabelsOff = bigLabels.union(["chinese-mistake-pattern", "longest-title"])
        let bigLabelsEn = bigLabelsOff.union(["tallest-definition-word", "tallest-definition-pattern", "longest-definition"])
        for (explanation, bigLabelsOfExplanation) in [(WidgetExplanation.hidden, bigLabelsOff), (.english, bigLabelsEn)] {
            let slug = explanation.slug
            for device in devices {
                for shot in shots(for: data, device: device, explanation: explanation) {
                    guard let size = size(of: shot, on: device) else { continue }
                    let name = "\(device.name)-\(slug)-\(shot.size)-\(shot.label).png"
                    try render(shot, size: size, colorScheme: device.colorScheme, to: outDir.appendingPathComponent(name))
                    print("\(name)\t\(Int(size.width))x\(Int(size.height))\t\(shot.item.id)")
                    count += 1
                }
            }
            for (typeSize, label) in checkedTypeSizes where typeSize != .large {
                for device in [iPhone17Pro, iPhoneSE] {
                    for shot in shots(for: data, device: device, explanation: explanation) where bigLabelsOfExplanation.contains(shot.label) {
                        guard let size = size(of: shot, on: device) else { continue }
                        let name = "\(device.name)-\(label)-\(slug)-\(shot.size)-\(shot.label).png"
                        try render(shot, size: size, colorScheme: .light, typeSize: typeSize, to: outDir.appendingPathComponent(name))
                        print("\(name)\t\(Int(size.width))x\(Int(size.height))\t\(shot.item.id)")
                        count += 1
                    }
                }
            }
            for shot in shots(for: data, device: iPhone17Pro, explanation: explanation)
            where shot.label == "ordinary" || shot.size == .rectangular || shot.size == .example {
                guard let size = size(of: shot, on: iPhone17Pro) else { continue }
                let isLock = shot.size == .rectangular || shot.size == .example
                for look in (isLock ? [Look.vibrantLightWallpaper, .vibrantDarkWallpaper] : [.tinted]) {
                    let name = "17pro-\(slug)-\(look.rawValue)-\(shot.size)-\(shot.label).png"
                    try renderLook(shot, size: size, look: look, to: outDir.appendingPathComponent(name))
                    print("\(name)\t\(Int(size.width))x\(Int(size.height))\t\(shot.item.id)")
                    count += 1
                }
            }
        }
        // The three "內容" settings x the three "解釋" settings: what the lock screen pair and the home screen show
        for content in WidgetContentFilter.allCases {
            let contentName = content.slug
            for explanation in [WidgetExplanation.chinese, .hidden, .english] {
                let lockPool = WidgetSchedule.pool(family: .rectangular, data: data, content: content)
                let rows = (600_000..<600_004).map { WidgetSchedule.lockItem(position: $0, pool: lockPool) }
                var rng = WidgetSeededGenerator(state: 7)
                let home = WidgetSchedule.timeline(for: WidgetSchedule.pool(family: .small, data: data, content: content), start: Date(), using: &rng)
                    .map(\.item)
                let name = "content-\(contentName)-\(explanation.slug).png"
                try renderSheet(ContentSheet(rows: rows, home: home, explanation: explanation, device: iPhone17Pro),
                                to: outDir.appendingPathComponent(name))
                print("\(name)\t" + rows.map(\.id).joined(separator: " | ") + "\t" + home.prefix(2).map(\.id).joined(separator: " | "))
                count += 1
            }
        }
        print("wrote \(count) PNGs to \(outDir.path)")

        // The first ImageRenderer image of a process can differ from later ones (fonts still loading), which
        // would make the first comparison below fail; draw one throwaway image first
        if let first = data.patterns.first {
            _ = sameAsViewThatFits(.pattern(first), layout: WidgetLayout.smallPatternLayouts[0], size: iPhoneSE.small, .large)
        }
        let items = data.patterns.map(WidgetItem.pattern) + data.words.map(WidgetItem.word)
        var problems: [String] = []
        var measuredLeft: Set<String> = [], measuredRight: Set<String> = []
        for (typeSize, label) in checkedTypeSizes {
            problems += try checkSmallAll(items, typeSize, label: label, into: outDir)
            problems += checkMedium(items, typeSize, label: label)
            let rectangular = try checkRectangular(items, typeSize, label: label, into: outDir)
            problems += rectangular.problems
            let example = try checkExample(items, typeSize, label: label, into: outDir)
            problems += example.problems
            if typeSize == .large {
                measuredLeft = rectangular.cut
                measuredRight = example.cutOnSE
            }
        }

        // "隱藏" (PNGs in the -zhoff folders) and "英文" (the -en folders): the same layout checks; no example widget with English
        // (it has no English setting)
        var zhOffCut: [(kind: String, ids: Set<String>)] = []
        var enCut: Set<String> = []
        for explanation in [WidgetExplanation.hidden, .english] {
            for (typeSize, label) in checkedTypeSizes {
                problems += try checkSmallAll(items, typeSize, label: label, into: outDir, explanation: explanation)
                problems += checkMedium(items, typeSize, label: label, explanation: explanation)
                let rectangular = try checkRectangular(items, typeSize, label: label, into: outDir, explanation: explanation)
                problems += rectangular.problems
                if explanation == .english {
                    if typeSize == .large { enCut = rectangular.cut }
                } else {
                    let example = try checkExample(items, typeSize, label: label, into: outDir, explanation: explanation)
                    problems += example.problems
                    if typeSize == .large { zhOffCut = [("rectangular", rectangular.cut), ("example", example.cutOnSE)] }
                }
            }
        }
        problems += checkNoChinese(items)
        problems += checkZhOffSmallMedium(items)
        problems += checkChineseDefaults(items, exceptionsURL: zhExceptionsURL(dataURL: dataURL))
        problems += checkChineseCounterProofs()
        problems += checkHomeCards(items, exceptionsURL: homeExceptionsURL(dataURL: dataURL))
        problems += checkHomeCounterProofs()
        problems += checkButtonTapAreas()
        problems += checkSpeakerTexts(items)
        problems += checkLockLineStarts(items)
        problems += checkLineStartCounterProofs()

        // Lock screen exclusions at the default size. The pool both lock screen kinds draw from leaves out both lists.
        let writeIndex = args.firstIndex(of: "--write-lock-screen-excluded")
        let writePath = writeIndex.flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil }
        let committedPath = writePath ?? URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .appendingPathComponent("lock-screen-excluded.json").path
        let committed = readExcluded(committedPath)
        let flagged = Set(items.filter { !$0.onLockScreen }.map(\.id))
        let excluded = writePath == nil ? flagged : measuredLeft.union(measuredRight)
        for id in measuredLeft.subtracting(excluded).sorted() { problems.append("rectangular \(id): cut at the default size, not excluded") }
        for id in measuredRight.subtracting(excluded).sorted() { problems.append("example \(id): cut at the default size, not excluded") }
        // The exclusion lists are measured with Chinese shown and are not rewritten by the Chinese-hidden screens, which
        // only have to show their text whole: a lock screen item cut there is a problem
        for (kind, ids) in zhOffCut {
            for id in ids.subtracting(excluded).sorted() { problems.append("\(kind) \(id): cut at the default size with Chinese hidden") }
            print("zhoff \(kind) cut at the default size: \(ids.count)" + (ids.isEmpty ? "" : " [\(ids.sorted().joined(separator: ", "))]"))
        }
        // English: the default size uses no cut layer (rule 4), the checked sizes leave no room unused and show the titles whole where
        // required (rule 5(b), (c)), and the checks themselves are shown to be able to fail (rule 5(d))
        let lockPool = items.filter { !excluded.contains($0.id) }
        let englishStart = Date()
        problems += checkEnglishDefaults(items, pool: lockPool)
        problems += checkEnglishFallbacks(items, pool: lockPool)
        problems += checkEnglishCounterProofs()
        print(String(format: "en fallback checks took %.0f s", Date().timeIntervalSince(englishStart)))
        let enNotExcluded = enCut.subtracting(excluded)
        for id in enNotExcluded.sorted() { problems.append("rectangular \(id): cut at the default size with the English explanation") }
        print("en rectangular cut at the default size: \(enCut.count) (lock screen items among them \(enNotExcluded.count))"
              + (enCut.isEmpty ? "" : " [\(enCut.sorted().joined(separator: ", "))]"))
        print("lock screen excluded (measured): left \(measuredLeft.count) [\(measuredLeft.sorted().joined(separator: ", "))], "
              + "right \(measuredRight.count) [\(measuredRight.sorted().joined(separator: ", "))]")
        // The plan's stop condition (plan item 9): the example widget's own exclusions (right, not left) within 10% of
        // the pool the left widget leaves, and each kind keeping at least 80% of its items
        let rightOnly = measuredRight.subtracting(measuredLeft)
        let leftPool = items.filter { !measuredLeft.contains($0.id) }.count
        let pool = items.filter { !measuredLeft.contains($0.id) && !measuredRight.contains($0.id) }
        let wordShare = Double(pool.filter(\.isWord).count) / Double(max(data.words.count, 1))
        let patternShare = Double(pool.filter { !$0.isWord }.count) / Double(max(data.patterns.count, 1))
        let rightShare = Double(rightOnly.count) / Double(max(leftPool, 1))
        let stopConditionExceeded = rightShare > 0.10 || wordShare < 0.8 || patternShare < 0.8
        let poolSummary = String(format: "lock screen pool: %d words (%.0f%%), %d patterns (%.0f%%); right-only exclusions %d of %d (%.1f%%)",
                                 pool.filter(\.isWord).count, wordShare * 100, pool.filter { !$0.isWord }.count, patternShare * 100,
                                 rightOnly.count, leftPool, rightShare * 100)
        print(poolSummary + " — stop condition " + (stopConditionExceeded ? "EXCEEDED" : "met"))
        if stopConditionExceeded {
            problems.append("stop condition EXCEEDED (right-only exclusions over 10%, or a kind under 80%): " + poolSummary)
        }
        if let path = writePath {
            let json = try JSONSerialization.data(withJSONObject: [
                "note": "Written by WidgetSnapshots/render.swift at the default text size. left: cut in the word / pattern lock screen widget (17 Pro or SE) even in the short versions. right: the example widget fits none of its layouts (SE). Both lock screen widgets leave out every id here. Run npm run widget:data after changing it.",
                "left": measuredLeft.sorted(),
                "right": measuredRight.sorted(),
            ], options: [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes])
            try (String(decoding: json, as: UTF8.self) + "\n").write(toFile: path, atomically: true, encoding: .utf8)
            print("wrote \(path). Next: npm run widget:data, then run render again without --write-lock-screen-excluded")
        } else {
            if committed.left != measuredLeft || committed.right != measuredRight {
                problems.append("lock-screen-excluded.json is stale: committed left [\(committed.left.sorted().joined(separator: ", "))] "
                                + "right [\(committed.right.sorted().joined(separator: ", "))], measured left [\(measuredLeft.sorted().joined(separator: ", "))] "
                                + "right [\(measuredRight.sorted().joined(separator: ", "))]. Rerun with --write-lock-screen-excluded "
                                + "WidgetSnapshots/lock-screen-excluded.json, then npm run widget:data")
            }
            if flagged != committed.left.union(committed.right) {
                problems.append("widget-data.json's lockScreen flags differ from lock-screen-excluded.json: run npm run widget:data")
            }
        }
        problems += checkInline(items.filter { !excluded.contains($0.id) })
        printTypesettingWarnings(lockItems: items.filter { !excluded.contains($0.id) })
        if !problems.isEmpty {
            print("FAILED (\(problems.count)):")
            problems.forEach { print("  " + $0) }
            exit(1)
        }
        print("all layout checks passed")
    }
}
