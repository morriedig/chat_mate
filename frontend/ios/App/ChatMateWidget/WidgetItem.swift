import Foundation

// Data model for widget-data.json (written by frontend/scripts/build-widget-data.mjs), the shuffle / schedule rules,
// the "編輯小工具" settings as plain values (WidgetContentFilter, WidgetExplanation, WidgetOptions) and what each size may show
// of an item under them (WidgetSize, WidgetField, WidgetText). Pure Foundation so WidgetSnapshots/timeline-test.swift can run it on a Mac.

struct WidgetExample: Decodable, Equatable {
    let en: String
    let zh: String
}

struct WidgetMistake: Decodable, Equatable {
    let wrong: String
    let right: String
}

struct WordEntry: Decodable, Equatable {
    let id: String
    let word: String
    let phonetic: String
    let meaning: String
    let example: WidgetExample
    let note: String?
    let collocations: [String]?
    /// The English explanation (daily yml `definition`), what the "解釋" setting 英文 shows in place of `meaning`. Optional
    /// so one missing text never makes the whole file unreadable (build-widget-data.mjs requires it in every item).
    var definition: String? = nil
    /// Lock screen: a shorter meaning (its first sense) when the full one may not fit; set by build-widget-data.mjs.
    var lockMeaning: String? = nil
    /// false: left out of the lock screen widgets (WidgetSnapshots/lock-screen-excluded.json).
    var lockScreen: Bool? = nil
    /// The example widget's sentence when the yml has a shorter one for the lock screen (`lockExample`).
    var lockExample: WidgetExample? = nil
}

struct PatternEntry: Decodable, Equatable {
    let id: String
    let pattern: String
    let meaning: String
    let when: String
    let example: WidgetExample
    let mistake: WidgetMistake?
    /// The English explanation (daily yml `definition`): what the pattern is for. See WordEntry.definition.
    var definition: String? = nil
    /// Lock screen: a shorter pattern (no alternatives or notes in brackets) and meaning, set by
    /// build-widget-data.mjs only when they differ from the full ones.
    var lockTitle: String? = nil
    var lockMeaning: String? = nil
    /// false: left out of the lock screen widgets (WidgetSnapshots/lock-screen-excluded.json).
    var lockScreen: Bool? = nil
    /// Inline lock screen widget: the pattern's lead and " ...", used only when the title is too wide (WidgetInline).
    var inlineTitle: String? = nil
    /// The example widget's sentence when the yml has a shorter one for the lock screen (`lockExample`).
    var lockExample: WidgetExample? = nil

    init(id: String, pattern: String, meaning: String, when: String, example: WidgetExample,
         mistake: WidgetMistake?, definition: String? = nil) {
        self.id = id
        self.pattern = pattern
        self.meaning = meaning
        self.when = when
        self.example = example
        self.mistake = mistake
        self.definition = definition
    }

    private enum CodingKeys: String, CodingKey {
        case id, pattern, meaning, when, example, mistake, definition, lockTitle, lockMeaning, lockScreen
        case inlineTitle, lockExample
    }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        id = try c.decode(String.self, forKey: .id)
        pattern = try c.decode(String.self, forKey: .pattern)
        meaning = try c.decode(String.self, forKey: .meaning)
        when = try c.decode(String.self, forKey: .when)
        example = try c.decode(WidgetExample.self, forKey: .example)
        mistake = try c.decodeIfPresent(WidgetMistake.self, forKey: .mistake)
        definition = try c.decodeIfPresent(String.self, forKey: .definition)
        lockTitle = try c.decodeIfPresent(String.self, forKey: .lockTitle)
        lockMeaning = try c.decodeIfPresent(String.self, forKey: .lockMeaning)
        lockScreen = try c.decodeIfPresent(Bool.self, forKey: .lockScreen)
        inlineTitle = try c.decodeIfPresent(String.self, forKey: .inlineTitle)
        lockExample = try c.decodeIfPresent(WidgetExample.self, forKey: .lockExample)
    }
}

struct WidgetData: Decodable, Equatable {
    let words: [WordEntry]
    let patterns: [PatternEntry]

    /// The items the lock screen widgets (both rectangular kinds and inline) draw from: without those cut in the
    /// word / pattern widget even in their short versions, or fitting none of the example widget's layouts.
    /// Falls back to everything if that would leave nothing.
    var forLockScreen: WidgetData {
        let filtered = WidgetData(words: words.filter { $0.lockScreen != false },
                                  patterns: patterns.filter { $0.lockScreen != false })
        return filtered.words.isEmpty && filtered.patterns.isEmpty ? self : filtered
    }

    var isEmpty: Bool { words.isEmpty && patterns.isEmpty }

    /// Only the kind a widget's "內容" setting asks for (mixed keeps both).
    func filtered(_ content: WidgetContentFilter) -> WidgetData {
        switch content {
        case .mixed: return self
        case .wordsOnly: return WidgetData(words: words, patterns: [])
        case .patternsOnly: return WidgetData(words: [], patterns: patterns)
        }
    }
}

// MARK: - Widget settings ("編輯小工具")

/// The "內容" setting of both widget kinds. The raw values are the ones in ChatMateWidget.intentdefinition
/// (mixed 1, wordsOnly 2, patternsOnly 3; 0 is the generated `unknown`): the numbers may only be added to, never changed.
/// Neither may the intent names (WordWidgetConfiguration, ExampleWidgetConfiguration), the parameter names (`content`,
/// `explanation`, `showChinese`) or the enum value names: a later move to AppIntent reconnects the saved settings through them.
/// An option that only one of the widgets needs goes in a new enum, not in this one.
enum WidgetContentFilter: Int, Equatable, CaseIterable {
    case mixed = 1, wordsOnly = 2, patternsOnly = 3

    /// For file names of the snapshots (render.swift, simrender).
    var slug: String {
        switch self {
        case .mixed: return "mixed"
        case .wordsOnly: return "words-only"
        case .patternsOnly: return "patterns-only"
        }
    }

    /// 0 (`unknown`: no value given) and any value this version does not know read as mixed.
    init(configurationRawValue raw: Int) {
        self = WidgetContentFilter(rawValue: raw) ?? .mixed
    }
}

/// The "解釋" setting of the word / pattern widget: what stands where the Chinese meaning was. The raw values are the ones in
/// ChatMateWidget.intentdefinition (WidgetExplanationOption: chinese 1, english 2, hidden 3; 0 is the generated
/// `unknown`): they, the enum's name and its value names may only be added to, never changed, like WidgetContentFilter's.
/// The example widget has no English option: its "顯示中文" switch reads as `.chinese` / `.hidden` (`init(showChinese:)`).
enum WidgetExplanation: Int, Equatable, CaseIterable {
    /// The Chinese meaning, example translation, note and `when` (the original screens).
    case chinese = 1
    /// No Chinese anywhere; the English explanation (`definition`) stands where the Chinese meaning was.
    case english = 2
    /// No Chinese and no explanation.
    case hidden = 3

    /// For file names of the snapshots (render.swift, simrender).
    var slug: String {
        switch self {
        case .chinese: return "zh"
        case .english: return "en"
        case .hidden: return "zhoff"
        }
    }

    /// 0 (`unknown`: no value given) and any value this version does not know read as Chinese.
    init(configurationRawValue raw: Int) {
        self = WidgetExplanation(rawValue: raw) ?? .chinese
    }

    /// The example widget's "顯示中文" (nil until the user has set it).
    init(showChinese: Bool?) {
        self = (showChinese ?? true) ? .chinese : .hidden
    }

    var showsChinese: Bool { self == .chinese }

    /// What the example widget draws for this setting. It has no English option (only "顯示中文"), so `.english`, which it is never
    /// given by the app, reads like its default, `.chinese`. The one place that says so: ExampleView / ExampleBody,
    /// ExampleLayout, render.swift and simrender all go through it.
    var forExampleWidget: WidgetExplanation { self == .english ? .chinese : self }
}

/// What the "編輯小工具" intent says, as plain values (ChatMateWidget.swift turns the generated intent into this, so
/// WidgetSnapshots can use it without Intents). No value given reads as the defaults: mixed content, Chinese explanation.
struct WidgetOptions: Equatable {
    var content: WidgetContentFilter = .mixed
    var explanation: WidgetExplanation = .chinese
    /// The word widget's "跟鎖定畫面同一則": small / medium then show the item the lock screen shows (same pool, same schedule).
    var followLock: Bool = false

    init(content: WidgetContentFilter = .mixed, explanation: WidgetExplanation = .chinese, followLock: Bool = false) {
        self.content = content
        self.explanation = explanation
        self.followLock = followLock
    }

    /// The word / pattern widget. `contentRawValue`, `explanationRawValue`: the generated enums' rawValues (nil: not given);
    /// `followLock`: the generated NSNumber? read as Bool? (nil: off).
    init(contentRawValue: Int, explanationRawValue: Int?, followLock: Bool? = nil) {
        self.init(content: WidgetContentFilter(configurationRawValue: contentRawValue),
                  explanation: explanationRawValue.map(WidgetExplanation.init(configurationRawValue:)) ?? .chinese,
                  followLock: followLock ?? false)
    }

    /// The example widget. `showChinese`: the generated NSNumber? read as Bool?.
    init(contentRawValue: Int, showChinese: Bool?) {
        self.init(content: WidgetContentFilter(configurationRawValue: contentRawValue), explanation: WidgetExplanation(showChinese: showChinese))
    }
}

extension String {
    /// Whether the text has a Chinese, Japanese or Korean character, or CJK / full-width punctuation: the "中文關"
    /// screens must show none (docs/plans/lockscreen-widget.md).
    var containsCJK: Bool {
        unicodeScalars.contains { s in
            switch s.value {
            case 0x1100...0x11FF,      // Hangul Jamo
                 0x2E80...0x2FDF,      // CJK and Kangxi radicals
                 0x3000...0x303F,      // CJK symbols and punctuation (「」、。…)
                 0x3040...0x30FF,      // Hiragana, Katakana
                 0x3100...0x312F,      // Bopomofo
                 0x31A0...0x31BF,      // Bopomofo extended
                 0x31C0...0x31EF,      // CJK strokes
                 0x3200...0x33FF,      // Enclosed CJK, CJK compatibility
                 0x3400...0x4DBF,      // CJK extension A
                 0x4E00...0x9FFF,      // CJK unified
                 0xA960...0xA97F,      // Hangul Jamo extended A
                 0xAC00...0xD7FF,      // Hangul syllables, Jamo extended B
                 0xF900...0xFAFF,      // CJK compatibility ideographs
                 0xFE30...0xFE4F,      // CJK compatibility forms
                 0xFF00...0xFFEF,      // Full-width forms
                 0x20000...0x2FA1F:    // CJK extensions B–F, compatibility supplement
                return true
            default:
                return false
            }
        }
    }
}

extension String {
    /// Whether the text has "..." or "…" (a pattern's title says a sentence's gap, which the speech synthesizer cannot read as one).
    var containsEllipsis: Bool { contains("...") || contains("\u{2026}") }
}

extension String {
    /// Whether the text has a Latin letter (A–Z, a–z); the quiz's question face keeps no such text of a `when` (WidgetText.quizWhen).
    var containsLatinLetter: Bool {
        unicodeScalars.contains { ($0.value >= 0x41 && $0.value <= 0x5A) || ($0.value >= 0x61 && $0.value <= 0x7A) }
    }
}

/// Small without Chinese: an example cut short is no use when what stays is only the opening words of the title (a
/// pattern's example usually begins with the pattern itself: "I'm afraid I don't…"), or those words and hardly anything
/// more ("Based on my experience, book…": one new word).
enum WidgetEcho {
    /// A cut example must show at least this many whole words that the title's opening does not already have.
    static let minimumNewWords = 2

    /// Lower-cased words of a text without punctuation, apostrophes and "..." ("Can I ...?" gives can, i).
    static func words(_ text: String) -> [String] {
        text.split(whereSeparator: { $0 == " " || $0 == "\u{00A0}" }).map { token in
            String(token.lowercased().unicodeScalars.filter { CharacterSet.alphanumerics.contains($0) })
        }.filter { !$0.isEmpty }
    }

    /// Whether `shown` (the example's text that stays on its one line, without the cut's "…") only repeats the opening
    /// words of `title` (without its "..."): every word of it is the title's word at the same place. Nothing shown at all
    /// counts as repeating (the line is empty of information).
    static func repeatsTitle(shown: String, title: String) -> Bool {
        let s = words(shown), t = words(title)
        return s.count <= t.count && zip(s, t).allSatisfy { $0 == $1 }
    }

    /// How many words of `shown` come after the leading run that repeats the title's opening words.
    static func newWordCount(shown: String, title: String) -> Int {
        let s = words(shown), t = words(title)
        return s.count - zip(s, t).prefix(while: { $0 == $1 }).count
    }

    /// Whether the example text that stays is no use under `title`. `cut`: the example is cut (the text that stays
    /// ends with a "…"): it must then show `minimumNewWords` or more new words. An example that is whole only must not
    /// repeat the title (`repeatsTitle`).
    static func isEcho(shown: String, title: String, cut: Bool) -> Bool {
        cut ? newWordCount(shown: shown, title: title) < minimumNewWords : repeatsTitle(shown: shown, title: title)
    }
}

/// The widget sizes. `example` is the second lock screen kind (ChatMateExampleWidget, accessoryRectangular): the
/// same item's example sentence and its Chinese. `exampleSmall` / `exampleMedium` are the same kind on the home screen (the
/// item's practice word or pattern as a small label, the example, its Chinese). `quizSmall` / `quizMedium` are the third kind
/// (ChatMateQuizWidget, home screen only): a question face (the Chinese meaning, and a pattern's `when` in small text under it when it fits whole and has no Latin letter)
/// and an answer face (the English). The others are ChatMateWidget's families.
enum WidgetSize {
    case inline, rectangular, example, small, medium, exampleSmall, exampleMedium, quizSmall, quizMedium

    /// The example kind's three sizes (lock screen and home screen): they have no English explanation setting.
    var isExample: Bool { self == .example || self == .exampleSmall || self == .exampleMedium }
    var isQuiz: Bool { self == .quizSmall || self == .quizMedium }
    /// small, medium and the example / quiz kinds' home screen sizes: the system's margin and background (the lock screen sizes have neither).
    var isHomeScreen: Bool { [.small, .medium, .exampleSmall, .exampleMedium, .quizSmall, .quizMedium].contains(self) }
}

/// What the quiz widget shows: the question (the Chinese meaning, and a pattern's `when` under it unless the `when` has Latin letters), the answer
/// (the English: title, phonetic of a word, example), or, on iOS 16 where the buttons do not work, `both`: the meaning and, under it in small text,
/// the answer's title and example (no `when`, no phonetic).
enum QuizFace: Equatable {
    case question, answer, both
}

/// A text an item can show. The one list of fields: what a size may draw (`WidgetText.fields(for:)`) and what a field
/// reads (`WidgetText.value(_:in:)`) are both here.
enum WidgetField: CaseIterable {
    case title, lockTitle, inlineTitle, phonetic
    case meaning, lockMeaning, teaching
    /// The English explanation: only with the "解釋" setting 英文, where it stands in the meaning's place.
    case definition
    case exampleEn, exampleZh, lockExampleEn, lockExampleZh
    case mistakeWrong, mistakeRight
    /// Medium without Chinese: a word's first collocation alone (when both do not fit one line).
    case teachingFirstPhrase
    /// The quiz question: the Chinese meaning (word and pattern).
    case quizPrompt
    /// The quiz question's second line: a pattern's `when` (small text under the meaning; words have none).
    case quizWhen
}

/// What the screens may show of an item under the "解釋" setting (the example widget's "顯示中文" reads as chinese / hidden). The views get their text through `value(_:in:)`
/// (no view reads `item.title`, `item.meaning` ... itself; iosProject.spec.js blocks the common direct reads), and a
/// field that is not in `fields(for:)` of that size comes back nil. While the views keep to that, what they draw and
/// `strings(for:)`, which render.swift and timeline-test check for Chinese, agree: it is a convention, not a type
/// guarantee. The exception is the inline title: `WidgetInline` cuts it from `lockTitle` / `inlineTitle` (a " ..." added,
/// no CJK character). Accessibility labels such as 「換一則」 are not drawn text and are not listed.
struct WidgetText {
    let item: WidgetItem
    let explanation: WidgetExplanation

    init(_ item: WidgetItem, explanation: WidgetExplanation = .chinese) {
        self.item = item
        self.explanation = explanation
    }

    /// Chinese is shown only with the Chinese explanation; English and hidden show none.
    var showChinese: Bool { explanation.showsChinese }

    /// The fields a size can draw, over all its layouts.
    static func fields(for size: WidgetSize) -> [WidgetField] {
        switch size {
        case .inline: return [.lockTitle, .inlineTitle]
        case .rectangular: return [.title, .lockTitle, .meaning, .lockMeaning, .definition]
        case .example: return [.lockExampleEn, .lockExampleZh]
        // The example kind on the home screen: the practice word / pattern (the shorter title when there is one) as a label, the example with its own
        // shorter version as a fallback, and the Chinese
        case .exampleSmall, .exampleMedium: return [.lockTitle, .exampleEn, .exampleZh, .lockExampleEn, .lockExampleZh]
        // The quiz: the question is `quizPrompt`, the answer the title, phonetic (words) and the example (the full one, then the item's own shorter one)
        case .quizSmall, .quizMedium: return [.title, .phonetic, .quizPrompt, .quizWhen, .exampleEn, .lockExampleEn]
        // small / medium also draw the item's own shorter lock screen example when the full one does not fit whole (Chinese mode, docs/plans/lockscreen-widget.md 〈中文模式的文字不截斷〉)
        case .small: return [.title, .meaning, .definition, .teaching, .exampleEn, .lockExampleEn]
        case .medium: return [.phonetic, .title, .meaning, .definition, .teaching, .teachingFirstPhrase, .mistakeWrong, .mistakeRight, .exampleEn, .exampleZh,
                              .lockExampleEn, .lockExampleZh]
        }
    }

    /// The text of a field for a size; nil when the size does not draw that field, the item has none, or the
    /// "解釋" setting hides it (Chinese fields are nil unless the explanation is Chinese, `definition` is nil unless it is English).
    func value(_ field: WidgetField, in size: WidgetSize) -> String? {
        // The example widget has no English option: `.english` reads as `.chinese` here, so what the example views draw (they take their
        // text through this method) and `strings(for: .example)` agree
        if size.isExample, explanation != explanation.forExampleWidget {
            return WidgetText(item, explanation: explanation.forExampleWidget).value(field, in: size)
        }
        guard Self.fields(for: size).contains(field) else { return nil }
        switch field {
        case .title: return item.title
        case .lockTitle: return item.lockTitle
        case .inlineTitle: return item.inlineTitle
        case .phonetic:
            if case .word(let w) = item { return w.phonetic }
            return nil
        case .meaning: return meaning
        case .lockMeaning: return lockMeaning
        case .definition: return definition
        case .teaching: return teaching
        case .teachingFirstPhrase: return teachingFirstPhrase
        case .quizPrompt: return quizPrompt
        case .quizWhen: return quizWhen
        case .exampleEn: return item.example.en
        case .exampleZh: return exampleZh
        case .lockExampleEn: return item.lockExample.en
        case .lockExampleZh: return lockExampleZh
        case .mistakeWrong: return mistake?.wrong
        case .mistakeRight: return mistake?.right
        }
    }

    /// Every text a size can draw for this item (all its layouts together).
    func strings(for size: WidgetSize) -> [String] {
        Self.fields(for: size).compactMap { value($0, in: size) }
    }

    /// What one face of the quiz can draw: the question the prompt and the `when` (Chinese; `quizWhen` is nil when the `when` has Latin letters), the answer
    /// the title, phonetic and example (English only), `both` (iOS 16) the prompt, and the answer's title and example: no `when` and no phonetic.
    static func quizFields(for face: QuizFace) -> [WidgetField] {
        switch face {
        case .question: return [.quizPrompt, .quizWhen]
        case .answer: return [.title, .phonetic, .exampleEn, .lockExampleEn]
        case .both: return [.quizPrompt, .title, .exampleEn, .lockExampleEn]
        }
    }

    /// The texts of one face of the quiz at a quiz size (the quiz has no "解釋" setting: it is always read with Chinese).
    func quizStrings(face: QuizFace, size: WidgetSize) -> [String] {
        Self.quizFields(for: face).compactMap { value($0, in: size) }
    }

    /// Whether the item has a lock screen example of its own (the yml's `lockExample`, a different sentence from the full one). The
    /// Chinese small / medium layouts try it when the full example does not fit whole; the views ask this, never `item.lockExample`.
    var hasOwnLockExample: Bool { item.lockExample != item.example }

    /// What the speaker button says (`spokenText(for:drawnExample:)`).
    enum SpokenSource: Equatable {
        /// The word card and the quiz answer: a word's title; a pattern's shorter lock title when it has one (and it reads as a sentence, no "..."), else an
        /// example (a pattern's title has a "..." that does not read as a sentence): the one the layer draws (`drawnExample`), else the item's own `lockExample`.
        case title
        /// The example the card draws: the full one, or the item's own shorter one (`lockExample`; the full one when it has none).
        case fullExample, ownExample
    }

    /// The text for the speech synthesizer: English only, with what the data puts in for line breaking taken out again (U+2011 non-breaking hyphen back to "-",
    /// U+2060 word joiner removed, U+00A0 no-break space a plain space). `drawnExample`: for `.title` of a pattern that has no title to say, the example the layer
    /// draws (`.fullExample` or `.ownExample`; nil: the layer draws none), so the speaker says what the card shows. Required, so a caller that has a layer in hand cannot forget it; the other sources ignore it.
    func spokenText(for source: SpokenSource, drawnExample: SpokenSource?) -> String {
        let raw: String
        switch source {
        case .title:
            if item.isWord { raw = item.title }
            else if item.lockTitle != item.title, !item.lockTitle.containsEllipsis { raw = item.lockTitle }
            else { raw = drawnExample == .fullExample ? item.example.en : item.lockExample.en }
        case .fullExample: raw = item.example.en
        case .ownExample: raw = item.lockExample.en
        }
        return raw.replacingOccurrences(of: "\u{2011}", with: "-")
            .replacingOccurrences(of: "\u{2060}", with: "")
            .replacingOccurrences(of: "\u{00A0}", with: " ")
    }

    var meaning: String? { showChinese ? item.meaning : nil }
    /// The quiz question: the Chinese meaning, word and pattern alike (nil without Chinese: the quiz is always read with Chinese). A pattern's
    /// `when` goes under it (`quizWhen`).
    var quizPrompt: String? { meaning }
    /// The question's second line: a pattern's `when`, unless it has a Latin letter (A–Z, a–z): such a `when` quotes English ("比 I want 禮貌",
    /// "We're on track ...") that can give the answer away, so the question keeps the meaning alone.
    var quizWhen: String? {
        guard showChinese, let when = item.quizWhen, !when.containsLatinLetter else { return nil }
        return when
    }
    var definition: String? { explanation == .english ? item.definition : nil }
    var lockMeaning: String? { showChinese ? item.lockMeaning : nil }
    var exampleZh: String? { showChinese ? item.example.zh : nil }
    var lockExampleZh: String? { showChinese ? item.lockExample.zh : nil }
    /// A word's note and a pattern's `when` are Chinese, so without Chinese only a word's collocations are left
    /// (English, without the "常用：" in front); a pattern has nothing.
    var teaching: String? {
        guard !showChinese else { return item.teaching }
        let phrases = item.collocationPhrases(skippingCJK: true).prefix(2).map(Self.nonBreaking)
        return phrases.isEmpty ? nil : phrases.joined(separator: " · ")
    }

    /// Without Chinese: a word's first collocation alone (the medium layouts fall back to it when both phrases do not
    /// fit the line); nil with Chinese shown.
    var teachingFirstPhrase: String? {
        showChinese ? nil : item.collocationPhrases(skippingCJK: true).first.map(Self.nonBreaking)
    }

    /// The spaces inside one collocation become no-break spaces (U+00A0), so a line breaks only at the " · " between
    /// phrases and never leaves a phrase's last word (the "V" of "arrange for someone to + V") alone on a line.
    static func nonBreaking(_ phrase: String) -> String {
        phrase.replacingOccurrences(of: " ", with: "\u{00A0}")
    }

    /// Rectangular: whether a shorter text exists for what is shown (the meaning does not count without Chinese; the English
    /// explanation has no shorter text).
    var hasLockShort: Bool { showChinese ? item.hasLockShort : item.lockTitle != item.title }

    /// ✗ / ✓ lines of a pattern. With Chinese hidden only the ones with no CJK character stay (most patterns); the
    /// few that explain in Chinese (how-was-your, what-if-we) lose the whole group.
    var mistake: WidgetMistake? {
        guard let m = item.mistake else { return nil }
        return showChinese || !(m.wrong.containsCJK || m.right.containsCJK) ? m : nil
    }
}

enum WidgetItem: Equatable {
    case word(WordEntry)
    case pattern(PatternEntry)

    var id: String {
        switch self {
        case .word(let w): return w.id
        case .pattern(let p): return p.id
        }
    }

    var isWord: Bool {
        if case .word = self { return true }
        return false
    }

    var title: String {
        switch self {
        case .word(let w): return w.word
        case .pattern(let p): return p.pattern
        }
    }

    var meaning: String {
        switch self {
        case .word(let w): return w.meaning
        case .pattern(let p): return p.meaning
        }
    }

    /// A pattern's `when` (when to use it); nil for a word.
    var quizWhen: String? {
        if case .pattern(let p) = self { return p.when }
        return nil
    }

    /// The English explanation (nil when the data has none).
    var definition: String? {
        switch self {
        case .word(let w): return w.definition
        case .pattern(let p): return p.definition
        }
    }

    var example: WidgetExample {
        switch self {
        case .word(let w): return w.example
        case .pattern(let p): return p.example
        }
    }

    /// Lock screen title: the shorter pattern when there is one (inline always uses it).
    var lockTitle: String {
        if case .pattern(let p) = self, let t = p.lockTitle { return t }
        return title
    }

    var lockMeaning: String {
        switch self {
        case .word(let w): return w.lockMeaning ?? w.meaning
        case .pattern(let p): return p.lockMeaning ?? p.meaning
        }
    }

    var hasLockShort: Bool { lockTitle != title || lockMeaning != meaning }

    /// Inline: the pattern's lead and " ..." from build-widget-data.mjs (nil for words and short patterns).
    var inlineTitle: String? {
        if case .pattern(let p) = self { return p.inlineTitle }
        return nil
    }

    /// The example widget's sentence: the shorter one written for the lock screen, else the example.
    var lockExample: WidgetExample {
        switch self {
        case .word(let w): return w.lockExample ?? w.example
        case .pattern(let p): return p.lockExample ?? p.example
        }
    }

    /// false for the few items the lock screen widgets leave out (WidgetData.forLockScreen).
    var onLockScreen: Bool {
        switch self {
        case .word(let w): return w.lockScreen != false
        case .pattern(let p): return p.lockScreen != false
        }
    }

    /// Medium size's teaching line: a word's note, else "常用：" + its first 2 collocations;
    /// a pattern's `when`. nil when a word has neither (then only the example is shown).
    var teaching: String? {
        switch self {
        case .word(let w):
            if let note = w.note, !note.isEmpty { return note }
            if let line = collocationsLine() { return "常用：" + line }
            return nil
        case .pattern(let p):
            return p.when
        }
    }

    /// A word's first 2 collocations joined with " · " (`skippingCJK`: the ones with a CJK character left out first).
    /// nil for a pattern and for a word without any.
    func collocationsLine(skippingCJK: Bool = false) -> String? {
        let c = collocationPhrases(skippingCJK: skippingCJK)
        return c.isEmpty ? nil : c.prefix(2).joined(separator: " · ")
    }

    /// A word's collocations (the ones with a CJK character left out first with `skippingCJK`); empty for a pattern.
    func collocationPhrases(skippingCJK: Bool = false) -> [String] {
        guard case .word(let w) = self else { return [] }
        return (w.collocations ?? []).filter { !skippingCJK || !$0.containsCJK }
    }

    var mistake: WidgetMistake? {
        if case .pattern(let p) = self { return p.mistake }
        return nil
    }
}

enum WidgetContent {
    /// Shown when widget-data.json is missing or cannot be decoded, and in the widget gallery preview.
    static let builtIn = WordEntry(
        id: "word:beginner:borrow",
        word: "borrow",
        phonetic: "/ˈbɑːroʊ/",
        meaning: "（向別人）借入",
        example: WidgetExample(en: "Can I borrow your umbrella?", zh: "我可以借你的傘嗎？"),
        note: "borrow 是「借入」，lend 是「借出」：Can you lend me your pen?",
        collocations: nil,
        definition: "to take something and give it back later"
    )

    static let fallbackData = WidgetData(words: [builtIn], patterns: [])

    static func decode(_ data: Data) -> WidgetData? {
        guard let decoded = try? JSONDecoder().decode(WidgetData.self, from: data),
              !(decoded.words.isEmpty && decoded.patterns.isEmpty) else { return nil }
        return decoded
    }

    static func load(from url: URL?) -> WidgetData {
        guard let url = url, let raw = try? Data(contentsOf: url), let decoded = decode(raw) else { return fallbackData }
        return decoded
    }

    /// The fixed item for the placeholder and the gallery snapshot: `borrow` from the data, else the built-in copy.
    static func preview(in data: WidgetData) -> WidgetItem {
        .word(data.words.first { $0.id == builtIn.id } ?? builtIn)
    }

    /// The gallery / editing snapshot under the "內容" setting: `borrow`, except "只有句型" shows the first pattern
    /// (a lock screen one when there is one); without patterns, `borrow`.
    static func preview(in data: WidgetData, content: WidgetContentFilter) -> WidgetItem {
        if content == .patternsOnly, let p = data.patterns.first(where: { $0.lockScreen != false }) ?? data.patterns.first {
            return .pattern(p)
        }
        return preview(in: data)
    }
}

/// SplitMix64: a small seeded generator, so the lock screen order depends only on its seed (the same in every
/// widget kind and on every run) and tests can fix the home screen shuffle.
struct WidgetSeededGenerator: RandomNumberGenerator {
    var state: UInt64
    mutating func next() -> UInt64 {
        state &+= 0x9E37_79B9_7F4A_7C15
        var z = state
        z = (z ^ (z >> 30)) &* 0xBF58_476D_1CE4_E5B9
        z = (z ^ (z >> 27)) &* 0x94D0_49BB_1331_11EB
        return z ^ (z >> 31)
    }
}

/// The inline lock screen widget's one line: the lock screen title when it fits, else the pattern's lead and " ..."
/// (build-widget-data.mjs), else its first words and " ...". `fits` measures a candidate (WidgetLayout.inlineFits:
/// 15pt semibold within the SE's 214pt, an estimate; the system picks the real font and width).
enum WidgetInline {
    static let ellipsis = " ..."

    static func title(for item: WidgetItem, fits: (String) -> Bool) -> String {
        let candidates = [item.lockTitle] + (item.inlineTitle.map { [$0] } ?? [])
        if let whole = candidates.first(where: fits) { return whole }
        // Shorter cuts: drop words from the end of the lead (or the title) until it fits
        var base = candidates[candidates.count - 1]
        if base.hasSuffix(ellipsis) { base.removeLast(ellipsis.count) }
        var words = base.split(separator: " ").map(String.init)
        while words.count > 1 {
            words.removeLast()
            let lead = words.joined(separator: " ").trimmingCharacters(in: CharacterSet(charactersIn: ".,;:?!"))
            let cut = lead + ellipsis
            if fits(cut) { return cut }
        }
        return candidates[candidates.count - 1]
    }
}

/// One question of the quiz as the screen shows it: its position in the sequence and the id of the item there. "看答案" carries the slot of the screen it
/// is pressed on (not a position worked out later) and stores it (`stored`, the value of WidgetSchedule.quizRevealedKey); the answer shows only for an
/// equal slot.
struct QuizSlot: Equatable {
    let position: Int
    let itemId: String

    /// "<position>|<item id>" (ids have no "|").
    var stored: String { "\(position)|\(itemId)" }

    init(position: Int, itemId: String) {
        self.position = position
        self.itemId = itemId
    }

    /// Reads `stored`; nil for nothing stored and for anything that is not that string.
    init?(stored: Any?) {
        guard let text = stored as? String, let bar = text.firstIndex(of: "|"), let position = Int(text[..<bar]) else { return nil }
        let id = String(text[text.index(after: bar)...])
        guard !id.isEmpty else { return nil }
        self.init(position: position, itemId: id)
    }
}

enum WidgetSchedule {
    static let batchSize = 24
    static let interval: TimeInterval = 20 * 60
    /// UserDefaults.standard key (the widget extension's own defaults) of the lock screen offset: how many times
    /// "換一則" has been pressed. Missing or unreadable: 0.
    static let offsetKey = "nextOffset"

    /// The items a widget draws from: the lock screen pool (WidgetData.forLockScreen) for the lock screen sizes —
    /// the same for both rectangular kinds and inline, so they always pair up — and everything for the home screen.
    static func pool(isLockScreen: Bool, data: WidgetData) -> WidgetData {
        isLockScreen ? data.forLockScreen : data
    }

    /// The widget families, without WidgetKit so timeline-test can use them (WidgetShared in ChatMateWidget.swift maps WidgetFamily here).
    enum Family {
        case inline, rectangular, small, medium

        var isLockScreen: Bool { self == .inline || self == .rectangular }
    }

    /// The pool for a family: inline and rectangular (in both kinds) get the lock screen pool, small and medium
    /// everything.
    static func pool(family: Family, data: WidgetData) -> WidgetData {
        pool(isLockScreen: family.isLockScreen, data: data)
    }

    /// The pool under the "內容" setting: the family's pool (lock screen pool or everything), then only the chosen kind.
    /// When that leaves nothing on the lock screen (every item of that kind is left out of it), the chosen kind from
    /// all the data; when the data has none of it, an empty pool (lockItem / timeline then show the built-in item).
    /// `.mixed` is the family's pool unchanged.
    static func pool(family: Family, data: WidgetData, content: WidgetContentFilter) -> WidgetData {
        pool(family: family, data: data, content: content, followLock: false)
    }

    /// Whether the family shows the time-based lock screen schedule: the lock screen families always, small / medium when
    /// "跟鎖定畫面同一則" is on.
    static func usesLockSchedule(family: Family, followLock: Bool) -> Bool {
        family.isLockScreen || followLock
    }

    /// With followLock, small / medium take the pool .rectangular takes (so the same offset and time give the same item).
    static func pool(family: Family, data: WidgetData, content: WidgetContentFilter, followLock: Bool) -> WidgetData {
        let lock = usesLockSchedule(family: family, followLock: followLock)
        let chosen = pool(isLockScreen: lock, data: data).filtered(content)
        if !chosen.isEmpty || !lock { return chosen }
        return data.filtered(content)
    }

    // MARK: Lock screen: the item depends only on the time and the offset

    /// The 20-minute slot of `date` counted in local time, so slots start at :00, :20 and :40 on the wall clock
    /// (also in time zones such as +5:45). A daylight saving change shifts slots by an hour: a few items repeat or
    /// are skipped once (accepted). Uses the offset in force at `date` itself.
    static func slot(at date: Date, timeZone: TimeZone) -> Int {
        let local = date.timeIntervalSince1970 + Double(timeZone.secondsFromGMT(for: date))
        return Int((local / interval).rounded(.down))
    }

    /// When `slot` starts (its local wall-clock time in `timeZone`). The offset is looked up at the real instant
    /// (wall time minus the offset, looked up twice), not at the wall time read as UTC. A wall time a daylight saving
    /// change skips has no instant; then the result is an hour off and lies in another slot.
    static func slotStart(_ slot: Int, timeZone: TimeZone) -> Date {
        let local = Double(slot) * interval
        let guess = timeZone.secondsFromGMT(for: Date(timeIntervalSince1970: local))
        let offset = timeZone.secondsFromGMT(for: Date(timeIntervalSince1970: local - Double(guess)))
        return Date(timeIntervalSince1970: local - Double(offset))
    }

    /// The first instant after `date` whose slot differs from `date`'s: the next 20-minute mark under the current
    /// offset, or the daylight saving change if that comes first (the slot jumps there).
    static func nextSlotChange(after date: Date, timeZone: TimeZone) -> Date {
        let offset = Double(timeZone.secondsFromGMT(for: date))
        let mark = Date(timeIntervalSince1970: Double(slot(at: date, timeZone: timeZone) + 1) * interval - offset)
        if let change = timeZone.nextDaylightSavingTimeTransition(after: date), change < mark { return change }
        return mark
    }

    /// The lock screen item at `date` after `offset` presses of "換一則": position `slot + offset`. Words and
    /// patterns take turns (even positions words, odd patterns; all of one kind when the other is empty). Each kind
    /// goes through its own items in rounds, each round in a fresh seeded order, so nothing repeats within a round.
    /// Every widget kind computes the same item for the same time and offset.
    static func lockItem(at date: Date, offset: Int, pool: WidgetData, timeZone: TimeZone) -> WidgetItem {
        lockItem(position: slot(at: date, timeZone: timeZone) &+ offset, pool: pool)
    }

    static func lockItem(position: Int, pool: WidgetData) -> WidgetItem {
        item(position: position, pool: pool, roundOrder: roundOrder)
    }

    /// The item at `position` of a schedule that takes its words and patterns in turns and each kind in rounds; `roundOrder` is the order
    /// of one round of a kind (the lock screen's own seeds, or the quiz's: `quizRoundOrder`).
    private static func item(position: Int, pool: WidgetData, roundOrder: (_ count: Int, _ kind: UInt64, _ round: Int) -> [Int]) -> WidgetItem {
        let words = pool.words.map(WidgetItem.word), patterns = pool.patterns.map(WidgetItem.pattern)
        let k = max(position, 0)
        switch (words.isEmpty, patterns.isEmpty) {
        case (true, true): return .word(WidgetContent.builtIn)
        case (false, true): return pick(words, kind: 0, n: k, roundOrder: roundOrder)
        case (true, false): return pick(patterns, kind: 1, n: k, roundOrder: roundOrder)
        case (false, false):
            return k % 2 == 0 ? pick(words, kind: 0, n: k / 2, roundOrder: roundOrder) : pick(patterns, kind: 1, n: k / 2, roundOrder: roundOrder)
        }
    }

    /// The `n`th item of one kind: round `n / count`, place `n % count` in that round's order. When a round would
    /// start with the item the previous round ended on, its first two swap (not with 1 item; with 2 items the
    /// previous round may itself have been swapped, so a repeat across rounds can still happen there).
    private static func pick(_ items: [WidgetItem], kind: UInt64, n: Int,
                             roundOrder: (_ count: Int, _ kind: UInt64, _ round: Int) -> [Int]) -> WidgetItem {
        let count = items.count
        let round = n / count, place = n % count
        var order = roundOrder(count, kind, round)
        if count >= 2, round > 0, order[0] == roundOrder(count, kind, round - 1)[count - 1] {
            order.swapAt(0, 1)
        }
        return items[order[place]]
    }

    /// Fisher–Yates with WidgetSeededGenerator seeded by the kind and the round (not the system shuffle, whose
    /// algorithm may change between OS versions).
    static func roundOrder(count: Int, kind: UInt64, round: Int) -> [Int] {
        var rng = WidgetSeededGenerator(state: UInt64(bitPattern: Int64(round)) &* 2 &+ kind)
        return fisherYates(count: count, using: &rng)
    }

    private static func fisherYates(count: Int, using rng: inout WidgetSeededGenerator) -> [Int] {
        var order = Array(0..<count)
        var i = count - 1
        while i > 0 {
            let j = Int(rng.next() % UInt64(i + 1))
            order.swapAt(i, j)
            i -= 1
        }
        return order
    }

    // MARK: Quiz (ChatMateQuizWidget): its own sequence over everything, the position moved by the slot, "下一題" and nothing else

    /// widget UserDefaults keys of the quiz (the extension's own defaults, shared by every quiz widget placed): how many times "下一題" has been
    /// pressed (an Int), and the question whose answer "看答案" turned over (a String, `QuizSlot.stored`: "<position>|<item id>"). Missing or unreadable:
    /// 0 and none (anything that is not that string reads as none; no released build stored another type).
    static let quizOffsetKey = "quizOffset"
    static let quizRevealedKey = "quizRevealedPosition"
    /// Mixed into the quiz's seeds after the SplitMix64 step, so the quiz's rounds do not follow the word card's (the lock screen's seed is
    /// `round * 2 + kind`; the quiz's is that run through SplitMix64 once, then this mixed in).
    static let quizSeedMix: UInt64 = 0x5155_495A_5345_4544

    /// The quiz's pool: everything (not the lock screen pool), under the "內容" setting.
    static func quizPool(data: WidgetData, content: WidgetContentFilter) -> WidgetData {
        data.filtered(content)
    }

    /// The quiz's position at `date` after `offset` presses of "下一題": the 20-minute slot plus the offset.
    static func quizPosition(at date: Date, offset: Int, timeZone: TimeZone) -> Int {
        slot(at: date, timeZone: timeZone) &+ offset
    }

    /// One round of one kind in the quiz's own order: the lock screen's seed through SplitMix64 once, then mixed with `quizSeedMix`.
    static func quizRoundOrder(count: Int, kind: UInt64, round: Int) -> [Int] {
        var first = WidgetSeededGenerator(state: UInt64(bitPattern: Int64(round)) &* 2 &+ kind)
        var rng = WidgetSeededGenerator(state: first.next() ^ quizSeedMix)
        return fisherYates(count: count, using: &rng)
    }

    /// The quiz item at `position`: the lock screen's way of taking turns and rounds (words and patterns alternate, each kind in rounds without
    /// repeats), in the quiz's own order.
    static func quizItem(position: Int, pool: WidgetData) -> WidgetItem {
        item(position: position, pool: pool, roundOrder: quizRoundOrder)
    }

    /// Whether the answer shows: only for the very question "看答案" turned over (the same position and the same item), so the next slot and "下一題"
    /// both go back to the question, and so does a question that is not the item it was when the pool changed (an app update with other items).
    /// Daylight saving: when the clock goes back, the same slot position can come round a second time, and a question turned over before then shows its
    /// answer again. That is accepted (it is the same kind of repeat the lock screen has at a daylight saving change); the logic is not changed for it.
    static func quizShowsAnswer(slot: QuizSlot, revealed: QuizSlot?) -> Bool {
        revealed == slot
    }

    /// Entries for the quiz's getTimeline: now, then each slot change; every entry is the item of its own position (`position`: what the screen's
    /// "看答案" button carries), and its face follows `revealed` (the answer only for that position and item).
    static func quizTimeline(pool: WidgetData, start: Date, offset: Int, revealed: QuizSlot?,
                             timeZone: TimeZone) -> [(date: Date, item: WidgetItem, position: Int, showsAnswer: Bool)] {
        var date = start
        var entries: [(date: Date, item: WidgetItem, position: Int, showsAnswer: Bool)] = []
        for _ in 0..<batchSize {
            let position = quizPosition(at: date, offset: offset, timeZone: timeZone)
            let item = quizItem(position: position, pool: pool)
            entries.append((date: date, item: item, position: position,
                            showsAnswer: quizShowsAnswer(slot: QuizSlot(position: position, itemId: item.id), revealed: revealed)))
            date = nextSlotChange(after: date, timeZone: timeZone)
        }
        return entries
    }

    /// Entries for a lock screen getTimeline: now (the current slot's item), then each time the slot changes;
    /// batchSize entries, then `.atEnd`. Every entry is `lockItem(at:)` of its own date, so timelines made at
    /// different times (before and after a daylight saving change, by either kind) show the same item at any moment.
    static func lockTimeline(pool: WidgetData, start: Date, offset: Int, timeZone: TimeZone) -> [(date: Date, item: WidgetItem)] {
        var date = start
        var entries: [(date: Date, item: WidgetItem)] = []
        for _ in 0..<batchSize {
            entries.append((date: date, item: lockItem(at: date, offset: offset, pool: pool, timeZone: timeZone)))
            date = nextSlotChange(after: date, timeZone: timeZone)
        }
        return entries
    }

    // MARK: Home screen: a fresh random batch each time

    /// One timeline batch: words and patterns shuffled separately, then taken in turns
    /// (which kind goes first is random), so both kinds get half the slots. No repeats within a batch;
    /// when one kind runs out the other fills the rest.
    static func batch<G: RandomNumberGenerator>(
        words: [WordEntry], patterns: [PatternEntry], count: Int = batchSize, using rng: inout G
    ) -> [WidgetItem] {
        var w = words.shuffled(using: &rng).map(WidgetItem.word)[...]
        var p = patterns.shuffled(using: &rng).map(WidgetItem.pattern)[...]
        var wordTurn = Bool.random(using: &rng)
        var result: [WidgetItem] = []
        while result.count < count, !(w.isEmpty && p.isEmpty) {
            if (wordTurn && !w.isEmpty) || p.isEmpty {
                result.append(w.removeFirst())
            } else {
                result.append(p.removeFirst())
            }
            wordTurn.toggle()
        }
        return result
    }

    /// When the bundled data is missing, broken or empty (the built-in item is all there is), ask again
    /// after one interval instead of `.atEnd`, which would come right back for a single entry.
    /// nil means the normal `.atEnd`.
    static func retryDate(for data: WidgetData, start: Date) -> Date? {
        let unusable = data == WidgetContent.fallbackData || (data.words.isEmpty && data.patterns.isEmpty)
        return unusable ? start.addingTimeInterval(interval) : nil
    }

    static func dates(from start: Date, count: Int, interval: TimeInterval = interval) -> [Date] {
        (0..<count).map { start.addingTimeInterval(Double($0) * interval) }
    }

    /// Entries for a home screen getTimeline: a fresh batch, one item every 20 minutes starting now.
    static func timeline<G: RandomNumberGenerator>(
        for data: WidgetData, start: Date, using rng: inout G
    ) -> [(date: Date, item: WidgetItem)] {
        var items = batch(words: data.words, patterns: data.patterns, using: &rng)
        if items.isEmpty { items = [.word(WidgetContent.builtIn)] }
        return Array(zip(dates(from: start, count: items.count), items)).map { (date: $0.0, item: $0.1) }
    }
}
