import Foundation

// Data model for widget-data.json (written by frontend/scripts/build-widget-data.mjs) and the
// shuffle / schedule rules. Pure Foundation so WidgetSnapshots/timeline-test.swift can run it on a Mac.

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
}

struct PatternEntry: Decodable, Equatable {
    let id: String
    let pattern: String
    let meaning: String
    let when: String
    let example: WidgetExample
    /// The example starts with the pattern itself (build-widget-data.mjs), so small leaves it out.
    /// Missing in data written before the field existed: false.
    let exampleRepeatsPattern: Bool
    /// Rectangular lock screen widget's 3rd line, chosen by build-widget-data.mjs: `when` when
    /// exampleRepeatsPattern, else the example.
    let rectangularLine: String
    let mistake: WidgetMistake?

    init(id: String, pattern: String, meaning: String, when: String, example: WidgetExample,
         exampleRepeatsPattern: Bool = false, rectangularLine: String, mistake: WidgetMistake?) {
        self.id = id
        self.pattern = pattern
        self.meaning = meaning
        self.when = when
        self.example = example
        self.exampleRepeatsPattern = exampleRepeatsPattern
        self.rectangularLine = rectangularLine
        self.mistake = mistake
    }

    private enum CodingKeys: String, CodingKey {
        case id, pattern, meaning, when, example, exampleRepeatsPattern, rectangularLine, mistake
    }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        id = try c.decode(String.self, forKey: .id)
        pattern = try c.decode(String.self, forKey: .pattern)
        meaning = try c.decode(String.self, forKey: .meaning)
        when = try c.decode(String.self, forKey: .when)
        example = try c.decode(WidgetExample.self, forKey: .example)
        exampleRepeatsPattern = try c.decodeIfPresent(Bool.self, forKey: .exampleRepeatsPattern) ?? false
        rectangularLine = try c.decode(String.self, forKey: .rectangularLine)
        mistake = try c.decodeIfPresent(WidgetMistake.self, forKey: .mistake)
    }
}

struct WidgetData: Decodable, Equatable {
    let words: [WordEntry]
    let patterns: [PatternEntry]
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

    var example: WidgetExample {
        switch self {
        case .word(let w): return w.example
        case .pattern(let p): return p.example
        }
    }

    var rectangularLine: String {
        switch self {
        case .word(let w): return w.example.en
        case .pattern(let p): return p.rectangularLine
        }
    }

    /// Medium size's teaching line: a word's note, else "常用：" + its first 2 collocations;
    /// a pattern's `when`. nil when a word has neither (then only the example is shown).
    var teaching: String? {
        switch self {
        case .word(let w):
            if let note = w.note, !note.isEmpty { return note }
            if let c = w.collocations, !c.isEmpty { return "常用：" + c.prefix(2).joined(separator: " · ") }
            return nil
        case .pattern(let p):
            return p.when
        }
    }

    /// Small leaves the example out when it only repeats the title (a word's example never does).
    var exampleRepeatsTitle: Bool {
        if case .pattern(let p) = self { return p.exampleRepeatsPattern }
        return false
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
        collocations: nil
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
}

enum WidgetSchedule {
    static let batchSize = 24
    static let interval: TimeInterval = 20 * 60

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

    /// Entries for getTimeline: a fresh batch, one item every 20 minutes starting now.
    static func timeline<G: RandomNumberGenerator>(
        for data: WidgetData, start: Date, using rng: inout G
    ) -> [(date: Date, item: WidgetItem)] {
        var items = batch(words: data.words, patterns: data.patterns, using: &rng)
        if items.isEmpty { items = [.word(WidgetContent.builtIn)] }
        return Array(zip(dates(from: start, count: items.count), items)).map { (date: $0.0, item: $0.1) }
    }
}
