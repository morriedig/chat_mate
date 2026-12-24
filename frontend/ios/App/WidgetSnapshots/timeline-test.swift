// Tests for the shuffle / schedule rules and JSON decoding in ChatMateWidget/WidgetItem.swift.
// Not part of any Xcode target. Run from frontend/ios/App:
//   swiftc -parse-as-library ChatMateWidget/WidgetItem.swift WidgetSnapshots/timeline-test.swift -o <dir>/timeline-test && <dir>/timeline-test
import Foundation

/// Deterministic generator (SplitMix64) so failures can be reproduced.
struct SeededGenerator: RandomNumberGenerator {
    var state: UInt64
    mutating func next() -> UInt64 {
        state &+= 0x9E37_79B9_7F4A_7C15
        var z = state
        z = (z ^ (z >> 30)) &* 0xBF58_476D_1CE4_E5B9
        z = (z ^ (z >> 27)) &* 0x94D0_49BB_1331_11EB
        return z ^ (z >> 31)
    }
}

var failures = 0
func check(_ ok: Bool, _ message: String, line: Int = #line) {
    if !ok { failures += 1; print("FAIL (line \(line)): \(message)") }
}

func word(_ i: Int) -> WordEntry {
    WordEntry(id: "word:beginner:w\(i)", word: "w\(i)", phonetic: "/w/", meaning: "字\(i)",
              example: WidgetExample(en: "e\(i)", zh: "例\(i)"), note: nil, collocations: nil)
}
func pattern(_ i: Int) -> PatternEntry {
    PatternEntry(id: "pattern:beginner:p\(i)", pattern: "p\(i)", meaning: "句\(i)", when: "when",
                 example: WidgetExample(en: "e\(i)", zh: "例\(i)"), rectangularLine: "e\(i)", mistake: nil)
}

@main
struct TimelineTest {
    static func main() {
        let words = (0..<120).map(word)
        let patterns = (0..<50).map(pattern)
        let data = WidgetData(words: words, patterns: patterns)
        let start = Date(timeIntervalSince1970: 1_800_000_000)

        // A batch: 24 entries, no repeats, kinds alternate, 20 minutes apart, both kinds can go first
        var firstKinds = Set<Bool>()
        var firstIds = Set<String>()
        for seed in UInt64(0)..<200 {
            var rng = SeededGenerator(state: seed)
            let entries = WidgetSchedule.timeline(for: data, start: start, using: &rng)
            check(entries.count == 24, "seed \(seed): \(entries.count) entries, expected 24")
            check(Set(entries.map { $0.item.id }).count == entries.count, "seed \(seed): repeated item in one batch")
            for i in 1..<entries.count {
                check(entries[i].item.isWord != entries[i - 1].item.isWord, "seed \(seed): entries \(i - 1) and \(i) are the same kind")
                check(entries[i].date.timeIntervalSince(entries[i - 1].date) == 20 * 60, "seed \(seed): entry \(i) is not 20 minutes after the previous one")
            }
            check(entries[0].date == start, "seed \(seed): first entry does not start now")
            check(entries.filter { $0.item.isWord }.count == 12, "seed \(seed): words do not take half the slots")
            firstKinds.insert(entries[0].item.isWord)
            firstIds.insert(entries[0].item.id)
        }
        check(firstKinds == [true, false], "the first entry is always the same kind")
        check(firstIds.count > 50, "the first entry is not random enough (\(firstIds.count) distinct in 200 batches)")

        // One kind runs out: the other fills the rest, still without repeats
        var rng = SeededGenerator(state: 1)
        let short = WidgetSchedule.batch(words: Array(words.prefix(20)), patterns: Array(patterns.prefix(3)), using: &rng)
        check(short.count == 23, "short batch has \(short.count) items, expected all 23")
        check(Set(short.map { $0.id }).count == short.count, "short batch repeats an item")
        check(short.filter { !$0.isWord }.count == 3, "short batch lost a pattern")

        // No data at all still gives one entry (the built-in item)
        let empty = WidgetSchedule.timeline(for: WidgetData(words: [], patterns: []), start: start, using: &rng)
        check(empty.map { $0.item.id } == [WidgetContent.builtIn.id], "empty data does not fall back to the built-in item")

        // JSON: optional note / collocations / mistake / exampleRepeatsPattern may be missing
        let json = """
        {"words":[
          {"id":"word:beginner:a","word":"a","phonetic":"/a/","meaning":"甲","example":{"en":"A.","zh":"甲。"},"note":"注意"},
          {"id":"word:beginner:b","word":"b","phonetic":"/b/","meaning":"乙","example":{"en":"B.","zh":"乙。"},"collocations":["b one","b two"]},
          {"id":"word:beginner:c","word":"c","phonetic":"/c/","meaning":"丙","example":{"en":"C.","zh":"丙。"}}
        ],"patterns":[
          {"id":"pattern:beginner:x","pattern":"X ...","meaning":"叉","when":"用法","example":{"en":"X.","zh":"叉。"},"exampleRepeatsPattern":true,"rectangularLine":"用法","mistake":{"wrong":"W","right":"R"}},
          {"id":"pattern:beginner:y","pattern":"Y ...","meaning":"歪","when":"用法","example":{"en":"Y.","zh":"歪。"},"rectangularLine":"Y."}
        ]}
        """
        if let decoded = WidgetContent.decode(Data(json.utf8)) {
            check(WidgetItem.word(decoded.words[0]).teaching == "注意", "note is not the teaching line")
            check(WidgetItem.word(decoded.words[1]).teaching == "常用：b one · b two", "collocations are not the teaching line without a note")
            check(WidgetItem.word(decoded.words[2]).teaching == nil, "a word with neither note nor collocations has a teaching line")
            check(WidgetItem.pattern(decoded.patterns[0]).mistake == WidgetMistake(wrong: "W", right: "R"), "mistake not decoded")
            check(WidgetItem.pattern(decoded.patterns[1]).mistake == nil, "missing mistake is not nil")
            check(WidgetItem.pattern(decoded.patterns[1]).teaching == "用法", "a pattern's teaching line is not `when`")
            check(WidgetItem.pattern(decoded.patterns[0]).rectangularLine == "用法", "a pattern's rectangular line is not rectangularLine")
            check(WidgetItem.word(decoded.words[0]).rectangularLine == "A.", "a word's rectangular line is not its example")
            check(WidgetItem.pattern(decoded.patterns[0]).exampleRepeatsTitle, "exampleRepeatsPattern: true not decoded")
            check(!WidgetItem.pattern(decoded.patterns[1]).exampleRepeatsTitle, "missing exampleRepeatsPattern is not false")
            check(!WidgetItem.word(decoded.words[0]).exampleRepeatsTitle, "a word's example repeats its title")
        } else {
            check(false, "valid JSON with missing optional fields did not decode")
        }

        // Broken or missing JSON falls back to the built-in item instead of crashing
        check(WidgetContent.decode(Data("{\"words\":[{\"id\":1}]}".utf8)) == nil, "broken JSON decoded")
        check(WidgetContent.load(from: URL(fileURLWithPath: "/nonexistent/widget-data.json")) == WidgetContent.fallbackData, "missing file does not fall back")
        check(WidgetContent.load(from: nil) == WidgetContent.fallbackData, "nil URL does not fall back")

        // Reload policy: normal data waits for the end of the batch; missing / broken / empty data retries in 20 minutes
        check(WidgetSchedule.retryDate(for: data, start: start) == nil, "usable data does not use .atEnd")
        check(WidgetSchedule.retryDate(for: WidgetContent.load(from: nil), start: start) == start.addingTimeInterval(20 * 60),
              "missing data does not retry after 20 minutes")
        let broken = WidgetContent.decode(Data("{\"words\":[{\"id\":1}]}".utf8)) ?? WidgetContent.fallbackData
        check(WidgetSchedule.retryDate(for: broken, start: start) == start.addingTimeInterval(20 * 60),
              "broken data does not retry after 20 minutes")
        check(WidgetSchedule.retryDate(for: WidgetData(words: [], patterns: []), start: start) == start.addingTimeInterval(20 * 60),
              "empty data does not retry after 20 minutes")

        // Placeholder / snapshot: always `borrow`
        check(WidgetContent.preview(in: data) == .word(WidgetContent.builtIn), "preview without borrow in the data is not the built-in borrow")
        let real = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
            .appendingPathComponent("../ChatMateWidget/widget-data.json").standardizedFileURL
        let realData = WidgetContent.load(from: real)
        // Counts straight from the JSON, so the check does not need updating when the yml grows
        let rawCounts = (try? Data(contentsOf: real))
            .flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: [Any]] }
            .map { ($0["words"]?.count ?? 0, $0["patterns"]?.count ?? 0) } ?? (0, 0)
        check(rawCounts.0 > 0 && rawCounts.1 > 0, "real widget-data.json has no words or no patterns")
        check(realData.words.count == rawCounts.0 && realData.patterns.count == rawCounts.1,
              "real widget-data.json did not decode (\(realData.words.count)/\(rawCounts.0) words, \(realData.patterns.count)/\(rawCounts.1) patterns)")
        let rawRepeats = (try? Data(contentsOf: real))
            .flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: Any] }
            .flatMap { $0["patterns"] as? [[String: Any]] }
            .map { $0.filter { $0["exampleRepeatsPattern"] as? Bool == true }.count } ?? -1
        let decodedRepeats = realData.patterns.filter(\.exampleRepeatsPattern).count
        check(rawRepeats > 0 && decodedRepeats == rawRepeats,
              "real widget-data.json exampleRepeatsPattern not decoded (\(decodedRepeats)/\(rawRepeats))")
        check(WidgetContent.preview(in: realData).id == "word:beginner:borrow", "preview is not borrow")

        if failures == 0 {
            print("timeline-test: all checks passed")
        } else {
            print("timeline-test: \(failures) failure(s)")
            exit(1)
        }
    }
}
